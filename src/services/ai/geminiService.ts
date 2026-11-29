import { supabase } from '../supabase/client';
import { env } from '../../utils/config';
import {
  buildFallbackExplanation,
  isSafeExplanation,
  sanitizeFacts,
  type SearchFacts,
} from '../../utils/geminiSafety';

/**
 * Non-medical explanation only. Gemini key lives in the Edge Function.
 * Any failure or unsafe answer falls back to deterministic facts from the database.
 */
export async function getSearchExplanation(facts: SearchFacts): Promise<string> {
  const fallback = buildFallbackExplanation(facts);
  if (!env.enableGeminiAssistant || !supabase) {
    return fallback;
  }
  try {
    const { data, error } = await supabase.functions.invoke<{ explanation?: string }>(
      'gemini-assistant',
      { body: { facts: sanitizeFacts(facts) } },
    );
    if (error || !data?.explanation || !isSafeExplanation(data.explanation)) {
      return fallback;
    }
    return data.explanation.trim();
  } catch {
    return fallback;
  }
}
