import {
  canRevealPhone,
  canSubmitReview,
  isNonRatingOutcome,
  statusAfterDonorResponse,
} from '../src/utils/requestFlow';
import { formatLocationFreshness } from '../src/utils/dateTime';

describe('request and contact flow', () => {
  it('only allows a completed request recipient to review', () => {
    const request = { id: 'r1', recipientId: 'u1', status: 'completed' };
    expect(canSubmitReview({ request, reviewerId: 'u1', existingReviewerIds: [] })).toBe(true);
    expect(canSubmitReview({ request, reviewerId: 'u2', existingReviewerIds: [] })).toBe(false);
    expect(
      canSubmitReview({ request, reviewerId: 'u1', existingReviewerIds: ['u1'] }),
    ).toBe(false);
    expect(
      canSubmitReview({
        request: { ...request, status: 'pending' },
        reviewerId: 'u1',
        existingReviewerIds: [],
      }),
    ).toBe(false);
  });

  it('reveals a phone only after acceptance with consent', () => {
    expect(canRevealPhone({ status: 'accepted', phoneShared: true })).toBe(true);
    expect(canRevealPhone({ status: 'accepted', phoneShared: false })).toBe(false);
    expect(canRevealPhone({ status: 'pending', phoneShared: true })).toBe(false);
  });

  it('does not turn a decline into a rating', () => {
    expect(statusAfterDonorResponse('pending', 'declined')).toBe('declined');
    expect(statusAfterDonorResponse('accepted', 'declined')).toBe('accepted');
    expect(isNonRatingOutcome('declined')).toBe(true);
  });

  it('labels old locations as last shared, never live', () => {
    const now = Date.parse('2026-01-05T12:00:00Z');
    expect(formatLocationFreshness('2026-01-05T11:59:30Z', now)).toContain('Recently shared');
    expect(formatLocationFreshness('2026-01-05T09:00:00Z', now)).toContain('Last shared');
  });
});
