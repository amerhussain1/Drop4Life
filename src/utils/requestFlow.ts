import type { RequestStatus } from '../types/app';

export interface ReviewEligibilityInput {
  request: { id: string; recipientId: string; status: string } | null;
  reviewerId: string;
  existingReviewerIds: string[];
}

/** Reviews require one valid completed request where the reviewer was the recipient. */
export function canSubmitReview(input: ReviewEligibilityInput): boolean {
  const { request, reviewerId, existingReviewerIds } = input;
  if (!request || request.status !== 'completed') {
    return false;
  }
  if (request.recipientId !== reviewerId) {
    return false;
  }
  return !existingReviewerIds.includes(reviewerId);
}

export function canRevealPhone(contact: {
  status: RequestStatus;
  phoneShared: boolean;
} | null): boolean {
  return contact?.status === 'accepted' && contact.phoneShared;
}

export function statusAfterDonorResponse(
  current: RequestStatus,
  response: 'accepted' | 'declined',
): RequestStatus {
  if (current !== 'pending') {
    return current;
  }
  return response === 'accepted' ? 'accepted' : 'declined';
}

/** Declining or being unavailable is never treated as a negative rating. */
export function isNonRatingOutcome(reason: string): boolean {
  return ['declined', 'unavailable', 'out_of_city', 'no_response'].includes(reason);
}
