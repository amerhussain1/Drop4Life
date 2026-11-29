import { BLOOD_GROUPS, MAX_SAFE_RADIUS_KM } from './aiConstants';
import { clampRadius } from './radius';

export interface SearchFacts {
  donorCount: number;
  radiusKm: number;
  city: string;
  bloodGroup: string;
}

/** Only minimum, non-identifying facts are passed to Gemini. */
export function sanitizeFacts(input: SearchFacts): SearchFacts {
  const count = Number.isFinite(input.donorCount)
    ? Math.max(0, Math.min(100, Math.round(input.donorCount)))
    : 0;
  return {
    donorCount: count,
    radiusKm: Math.min(clampRadius(input.radiusKm), MAX_SAFE_RADIUS_KM),
    city: String(input.city ?? '').replace(/[^\p{L}\p{N} -]/gu, '').slice(0, 40) || 'the selected city',
    bloodGroup: BLOOD_GROUPS.includes(input.bloodGroup as (typeof BLOOD_GROUPS)[number])
      ? input.bloodGroup
      : 'not specified',
  };
}

export function buildPrompt(facts: SearchFacts): string {
  const safe = sanitizeFacts(facts);
  return [
    'You are a non-medical app assistant. Return one short plain-English sentence (max 25 words).',
    'Explain only why these results were shown, using these verified facts:',
    `- Result count: ${safe.donorCount}`,
    `- Search radius: ${safe.radiusKm} km`,
    `- City: ${safe.city}`,
    `- Requested blood group: ${safe.bloodGroup}`,
    'Do not give medical advice, compatibility judgements, eligibility decisions, percentages, names, or locations.',
  ].join('\n');
}

/** Deterministic explanation used when Gemini is unavailable or unsafe. */
export function buildFallbackExplanation(facts: SearchFacts): string {
  const safe = sanitizeFacts(facts);
  if (safe.donorCount === 0) {
    return `No donors were found within ${safe.radiusKm} km in ${safe.city} for ${safe.bloodGroup}. You can expand the search or change filters. Hospital staff must confirm compatibility.`;
  }
  return `${safe.donorCount} available donor${safe.donorCount === 1 ? '' : 's'} ${safe.donorCount === 1 ? 'was' : 'were'} found within ${safe.radiusKm} km in ${safe.city} for ${safe.bloodGroup}. Hospital staff must confirm compatibility.`;
}

const UNSAFE_PATTERNS = [
  /\d{1,3}\s*%/,
  /\b(compatible|safe to transfuse|medically fit)\b/i,
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  /\+?\d[\d\s-]{8,}/,
  /-?\d{1,3}\.\d{4,}/,
];

/** A model response can never override database-verified facts. */
export function isSafeExplanation(text: string): boolean {
  const trimmed = text.trim();
  return trimmed.length > 0 && trimmed.length <= 300 && !UNSAFE_PATTERNS.some(pattern => pattern.test(trimmed));
}
