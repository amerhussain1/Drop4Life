import { supabase } from '../supabase/client';
import { readDemoState, writeDemoState } from '../storage/demoStorage';
import { canSubmitReview } from '../../utils/requestFlow';
import type { DonationReview } from '../../types/request';

export interface ReviewSummary {
  count: number;
  average: number | null;
}

export const reviewService = {
  async submitReview(
    requestId: string,
    donorId: string,
    reviewerId: string,
    rating: number,
    comment?: string,
  ): Promise<{ ok: boolean; message: string }> {
    if (rating < 1 || rating > 5 || !Number.isInteger(rating)) {
      return { ok: false, message: 'Rating must be between 1 and 5.' };
    }
    if (!supabase) {
      const state = await readDemoState();
      const request = state.requests.find(item => item.id === requestId) ?? null;
      const eligible = canSubmitReview({
        request: request ? { ...request, recipientId: request.recipientId } : null,
        reviewerId,
        existingReviewerIds: state.reviews
          .filter(review => review.requestId === requestId)
          .map(review => review.reviewerId),
      });
      if (!eligible) {
        return { ok: false, message: 'Only the recipient of a completed request can review.' };
      }
      const review: DonationReview = {
        id: `demo-review-${Date.now()}`,
        requestId,
        donorId,
        reviewerId,
        rating,
        comment: comment ?? null,
        createdAt: new Date().toISOString(),
      };
      await writeDemoState(current => ({ ...current, reviews: [...current.reviews, review] }));
      return { ok: true, message: 'Thank you for your feedback.' };
    }
    const { error } = await supabase.rpc('submit_donation_review', {
      p_request_id: requestId,
      p_rating: rating,
      p_comment: comment ?? null,
    });
    return error
      ? { ok: false, message: error.message }
      : { ok: true, message: 'Thank you for your feedback.' };
  },

  async hasReviewed(requestId: string, reviewerId: string): Promise<boolean> {
    if (!supabase) {
      return (await readDemoState()).reviews.some(
        review => review.requestId === requestId && review.reviewerId === reviewerId,
      );
    }
    const { data, error } = await supabase
      .from('donation_reviews')
      .select('id')
      .eq('request_id', requestId)
      .eq('reviewer_id', reviewerId)
      .limit(1);
    return !error && Array.isArray(data) && data.length > 0;
  },

  async getSummary(donorId: string): Promise<ReviewSummary> {
    if (!supabase) {
      const ratings = (await readDemoState()).reviews
        .filter(review => review.donorId === donorId)
        .map(review => review.rating);
      return summarize(ratings);
    }
    const { data, error } = await supabase
      .from('donation_reviews')
      .select('rating')
      .eq('donor_id', donorId);
    if (error || !data) {
      return { count: 0, average: null };
    }
    return summarize(data.map(row => row.rating));
  },

  async reportReview(reviewId: string, reason: string): Promise<boolean> {
    if (!reason.trim()) {
      return false;
    }
    if (!supabase) {
      return true;
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      return false;
    }
    const { error } = await supabase.from('user_reports').insert({
      reporter_id: data.user.id,
      review_id: reviewId,
      reason: reason.trim().slice(0, 280),
    });
    return !error;
  },
};

function summarize(ratings: number[]): ReviewSummary {
  if (ratings.length === 0) {
    return { count: 0, average: null };
  }
  const average = ratings.reduce((total, value) => total + value, 0) / ratings.length;
  return { count: ratings.length, average: Math.round(average * 10) / 10 };
}
