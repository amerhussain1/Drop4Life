import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

// Best-effort, per-isolate limit. A shared distributed limiter can be added later.
const hits = new Map<string, number[]>();
function allow(userId: string, max = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter(time => now - time < windowMs);
  if (recent.length >= max) {
    hits.set(userId, recent);
    return false;
  }
  recent.push(now);
  hits.set(userId, recent);
  return true;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return json({ error: 'Authentication required' }, 401);
    }
    const client = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) {
      return json({ error: 'Invalid session' }, 401);
    }
    if (!allow(data.user.id)) {
      return json({ error: 'Too many location searches. Try again shortly.' }, 429);
    }

    const body = (await req.json()) as { query?: unknown };
    const query = typeof body.query === 'string' ? body.query.trim() : '';
    if (query.length < 2 || query.length > 120) {
      return json({ error: 'Enter 2–120 characters of place text.' }, 400);
    }

    const apiKey = Deno.env.get('OPENCAGE_API_KEY');
    if (!apiKey) {
      return json({ error: 'Geocoding is not configured on the server.' }, 503);
    }

    const url = new URL('https://api.opencagedata.com/geocode/v1/json');
    url.searchParams.set('q', query);
    url.searchParams.set('key', apiKey);
    url.searchParams.set('limit', '5');
    url.searchParams.set('no_annotations', '1');
    const countryCode = Deno.env.get('OPENCAGE_COUNTRY_CODE');
    if (countryCode) {
      url.searchParams.set('countrycode', countryCode);
    }

    const upstream = await fetch(url);
    if (!upstream.ok) {
      return json({ error: 'Location search is temporarily unavailable.' }, 502);
    }
    const payload = (await upstream.json()) as {
      results?: Array<{
        place_id?: string;
        formatted?: string;
        city?: string;
        country?: string;
        components?: {
          city?: string;
          town?: string;
          village?: string;
          county?: string;
          country?: string;
        };
        geometry?: { lat?: number; lng?: number };
      }>;
    };
    const results = (payload.results ?? [])
      .filter(item => item.geometry?.lat !== undefined && item.geometry?.lng !== undefined)
      .map(item => ({
        place_id: item.place_id ?? '',
        formatted: item.formatted ?? '',
        // OpenCage puts locality under components, not at the top level.
        city:
          item.city ??
          item.components?.city ??
          item.components?.town ??
          item.components?.village ??
          item.components?.county ??
          null,
        country: item.country ?? item.components?.country ?? null,
        geometry: { lat: item.geometry!.lat!, lng: item.geometry!.lng! },
      }));
    return json({ results });
  } catch {
    return json({ error: 'Location search failed.' }, 500);
  }
});
