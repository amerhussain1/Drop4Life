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

const hits = new Map<string, number[]>();
function allow(userId: string, max = 20, windowMs = 60_000): boolean {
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

type Facts = { donorCount: number; radiusKm: number; city: string; bloodGroup: string };
const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function sanitize(input: unknown): Facts {
  const raw = (input ?? {}) as Partial<Facts>;
  const count = Number(raw.donorCount);
  const radius = Number(raw.radiusKm);
  return {
    donorCount: Number.isFinite(count) ? Math.max(0, Math.min(100, Math.round(count))) : 0,
    radiusKm: Number.isFinite(radius) ? Math.max(5, Math.min(50, Math.round(radius))) : 5,
    city: String(raw.city ?? '').replace(/[^A-Za-z0-9 -]/g, '').slice(0, 40) || 'the selected city',
    bloodGroup: GROUPS.includes(String(raw.bloodGroup)) ? String(raw.bloodGroup) : 'not specified',
  };
}

function fallback(facts: Facts): string {
  if (facts.donorCount === 0) {
    return `No donors were found within ${facts.radiusKm} km in ${facts.city} for ${facts.bloodGroup}. You can expand the search or change filters. Hospital staff must confirm compatibility.`;
  }
  return `${facts.donorCount} available donor${facts.donorCount === 1 ? '' : 's'} ${facts.donorCount === 1 ? 'was' : 'were'} found within ${facts.radiusKm} km in ${facts.city} for ${facts.bloodGroup}. Hospital staff must confirm compatibility.`;
}

function safeAnswer(text: string): boolean {
  return (
    text.trim().length > 0 &&
    text.trim().length <= 300 &&
    !/\d{1,3}\s*%/.test(text) &&
    !/\b(compatible|safe to transfuse|medically fit)\b/i.test(text) &&
    !/[^\s@]+@[^\s@]+/.test(text) &&
    !/-?\d{1,3}\.\d{4,}/.test(text)
  );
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
      return json({ error: 'Assistant is busy. Try again shortly.' }, 429);
    }

    const body = (await req.json()) as { facts?: unknown };
    const facts = sanitize(body.facts);
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return json({ explanation: fallback(facts) });
    }

    const prompt = [
      'You are a non-medical app assistant. Return one short plain-English sentence, maximum 25 words.',
      `Verified facts: ${facts.donorCount} results, radius ${facts.radiusKm} km, city ${facts.city}, blood group ${facts.bloodGroup}.`,
      'Explain only these facts. No medical advice, compatibility, eligibility, percentages, names or locations.',
    ].join('\n');

    const model = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash';
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 80 },
        }),
      },
    );
    if (!response.ok) {
      return json({ explanation: fallback(facts) });
    }
    const result = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
    return json({ explanation: safeAnswer(text) ? text : fallback(facts) });
  } catch {
    return json({ explanation: '' }, 500);
  }
});
