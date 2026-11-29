import {
  buildFallbackExplanation,
  isSafeExplanation,
  sanitizeFacts,
} from '../src/utils/geminiSafety';
import { getSearchExplanation } from '../src/services/ai/geminiService';

const facts = { donorCount: 2, radiusKm: 10, city: 'Multan', bloodGroup: 'O+' };

describe('Gemini safety and fallback', () => {
  it('strips personal data and unsupported values before any request', () => {
    const safe = sanitizeFacts({
      donorCount: 999,
      radiusKm: 500,
      city: 'Multan@example.com 30.2034',
      bloodGroup: 'INVALID',
    });
    expect(safe.radiusKm).toBe(50);
    expect(safe.donorCount).toBe(100);
    expect(safe.city).not.toContain('@');
    expect(safe.bloodGroup).toBe('not specified');
  });

  it('rejects model answers with percentages or medical claims', () => {
    expect(isSafeExplanation('97% compatible donor found.')).toBe(false);
    expect(isSafeExplanation('Donor is medically fit to donate.')).toBe(false);
    expect(isSafeExplanation('Call +923001234567 now.')).toBe(false);
    expect(isSafeExplanation('Two donors were found within 10 km.')).toBe(true);
  });

  it('keeps deterministic facts when Gemini is unavailable', async () => {
    const explanation = await getSearchExplanation(facts);
    expect(explanation).toBe(buildFallbackExplanation(facts));
    expect(explanation).toContain('Hospital staff must confirm compatibility');
  });
});
