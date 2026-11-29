import type { ExclusionReason, RequestStatus, Urgency } from './app';

export type { ExclusionReason, RequestStatus, Urgency } from './app';

export interface BloodRequest {
  id: string;
  recipientId: string;
  bloodGroup: string;
  urgency: Urgency;
  destinationArea: string;
  note: string | null;
  status: RequestStatus;
  createdAt: string;
}

export interface ContactRequest {
  id: string;
  requestId: string;
  recipientId: string;
  donorId: string;
  status: RequestStatus;
  phoneShared: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DonationReview {
  id: string;
  requestId: string;
  donorId: string;
  reviewerId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface DailyExclusion {
  id: string;
  recipientId: string;
  donorId: string;
  excludedOn: string;
  reason: ExclusionReason;
  createdAt: string;
}

export interface CreateRequestInput {
  bloodGroup: string;
  urgency: Urgency;
  destinationArea: string;
  note?: string;
}
