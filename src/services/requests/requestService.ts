import { supabase } from '../supabase/client';
import { mapBloodRequest, mapContactRequest } from '../supabase/mappers';
import { readDemoState, writeDemoState } from '../storage/demoStorage';
import { statusAfterDonorResponse } from '../../utils/requestFlow';
import { getLocalDateKey } from '../../utils/dateTime';
import type {
  BloodRequest,
  ContactRequest,
  CreateRequestInput,
  DailyExclusion,
  ExclusionReason,
} from '../../types/request';

export const requestService = {
  async createRequest(input: CreateRequestInput, recipientId: string): Promise<BloodRequest | null> {
    const now = new Date().toISOString();
    if (!supabase) {
      const request: BloodRequest = {
        id: `demo-req-${Date.now()}`,
        recipientId,
        bloodGroup: input.bloodGroup,
        urgency: input.urgency,
        destinationArea: input.destinationArea,
        note: input.note ?? null,
        status: 'pending',
        createdAt: now,
      };
      await writeDemoState(current => ({
        ...current,
        requests: [request, ...current.requests],
      }));
      return request;
    }
    const { data, error } = await supabase
      .from('blood_requests')
      .insert({
        recipient_id: recipientId,
        blood_group: input.bloodGroup,
        urgency: input.urgency,
        destination_area: input.destinationArea,
        note: input.note ?? null,
      })
      .select('*')
      .single();
    return error || !data ? null : mapBloodRequest(data);
  },

  async sendContactRequest(
    requestId: string,
    recipientId: string,
    donorId: string,
    _phoneShared?: boolean,
  ): Promise<ContactRequest | null> {
    // Phone consent is the donor's decision on acceptance, never the
    // recipient's at creation time.
    const phoneShared = false;
    if (!supabase) {
      const contact: ContactRequest = {
        id: `demo-contact-${Date.now()}`,
        requestId,
        recipientId,
        donorId,
        status: 'pending',
        phoneShared,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await writeDemoState(current => ({
        ...current,
        contactRequests: [contact, ...current.contactRequests],
      }));
      return contact;
    }
    const { data, error } = await supabase
      .from('donor_contact_requests')
      .insert({
        request_id: requestId,
        recipient_id: recipientId,
        donor_id: donorId,
        phone_shared: phoneShared,
      })
      .select('*')
      .single();
    return error || !data ? null : mapContactRequest(data);
  },

  async respondToRequest(
    contactId: string,
    donorId: string,
    response: 'accepted' | 'declined',
    sharePhone = false,
  ): Promise<boolean> {
    if (!supabase) {
      const state = await readDemoState();
      const contact = state.contactRequests.find(item => item.id === contactId);
      if (!contact || contact.donorId !== donorId) {
        return false;
      }
      await writeDemoState(current => ({
        ...current,
        contactRequests: current.contactRequests.map(item =>
          item.id === contactId
            ? {
                ...item,
                status: statusAfterDonorResponse(item.status, response),
                // Phone consent is the donor's decision, made on acceptance.
                phoneShared: response === 'accepted' ? sharePhone : false,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
        requests: current.requests.map(item =>
          item.id === contact.requestId && item.status === 'pending'
            ? { ...item, status: response }
            : item,
        ),
      }));
      return true;
    }
    const { data, error } = await supabase
      .from('donor_contact_requests')
      .update({
        status: response,
        phone_shared: response === 'accepted' ? sharePhone : false,
      })
      .eq('id', contactId)
      .eq('donor_id', donorId)
      .eq('status', 'pending')
      .select('id');
    // Blood-request status is synced by the 0007 trigger. No row updated
    // means the request was already answered/cancelled — not a success.
    return !error && Boolean(data && data.length > 0);
  },

  async revokePhoneSharing(contactId: string, donorId: string): Promise<boolean> {
    if (!supabase) {
      await writeDemoState(current => ({
        ...current,
        contactRequests: current.contactRequests.map(item =>
          item.id === contactId && item.donorId === donorId
            ? { ...item, phoneShared: false }
            : item,
        ),
      }));
      return true;
    }
    const { data, error } = await supabase
      .from('donor_contact_requests')
      .update({ phone_shared: false })
      .eq('id', contactId)
      .eq('donor_id', donorId)
      .eq('status', 'accepted')
      .select('id');
    return !error && Boolean(data && data.length > 0);
  },

  async cancelContactRequest(contactId: string, userId: string): Promise<boolean> {
    if (!supabase) {
      const contact = (await readDemoState()).contactRequests.find(
        item => item.id === contactId && item.recipientId === userId,
      );
      await writeDemoState(current => ({
        ...current,
        contactRequests: current.contactRequests.map(item =>
          item.id === contactId && item.recipientId === userId
            ? { ...item, status: 'cancelled' as const }
            : item,
        ),
        requests: current.requests.map(item =>
          contact && item.id === contact.requestId && item.status === 'pending'
            ? { ...item, status: 'cancelled' as const }
            : item,
        ),
      }));
      return Boolean(contact);
    }
    const { data, error } = await supabase
      .from('donor_contact_requests')
      .update({ status: 'cancelled', phone_shared: false })
      .eq('id', contactId)
      .eq('recipient_id', userId)
      .eq('status', 'pending')
      .select('id');
    return !error && Boolean(data && data.length > 0);
  },

  async markCompleted(requestId: string, recipientId: string): Promise<boolean> {
    if (!supabase) {
      await writeDemoState(current => ({
        ...current,
        requests: current.requests.map(item =>
          item.id === requestId && item.recipientId === recipientId
            ? { ...item, status: item.status === 'accepted' ? 'completed' : item.status }
            : item,
        ),
      }));
      return true;
    }
    const { data, error } = await supabase
      .from('blood_requests')
      .update({ status: 'completed' })
      .eq('id', requestId)
      .eq('recipient_id', recipientId)
      .eq('status', 'accepted')
      .select('id');
    return !error && Boolean(data && data.length > 0);
  },

  /** Persisted daily exclusion — survives app restart and is filtered server-side. */
  async markDonorUnavailable(
    recipientId: string,
    donorId: string,
    reason: ExclusionReason,
  ): Promise<boolean> {
    const excludedOn = getLocalDateKey();
    if (!supabase) {
      const exists = (await readDemoState()).exclusions.some(
        item =>
          item.recipientId === recipientId &&
          item.donorId === donorId &&
          item.excludedOn === excludedOn,
      );
      if (exists) {
        return true;
      }
      const exclusion: DailyExclusion = {
        id: `demo-exclusion-${Date.now()}`,
        recipientId,
        donorId,
        excludedOn,
        reason,
        createdAt: new Date().toISOString(),
      };
      await writeDemoState(current => ({
        ...current,
        exclusions: [...current.exclusions, exclusion],
      }));
      return true;
    }
    const { error } = await supabase.from('recipient_donor_exclusions').upsert(
      { recipient_id: recipientId, donor_id: donorId, excluded_on: excludedOn, reason },
      { onConflict: 'recipient_id,donor_id,excluded_on', ignoreDuplicates: true },
    );
    return !error;
  },

  async getExclusions(recipientId: string): Promise<DailyExclusion[]> {
    if (!supabase) {
      return (await readDemoState()).exclusions.filter(
        item => item.recipientId === recipientId,
      );
    }
    const { data, error } = await supabase
      .from('recipient_donor_exclusions')
      .select('*')
      .eq('recipient_id', recipientId);
    if (error || !data) {
      return [];
    }
    return data.map(row => ({
      id: row.id,
      recipientId: row.recipient_id,
      donorId: row.donor_id,
      excludedOn: row.excluded_on,
      reason: row.reason as ExclusionReason,
      createdAt: row.created_at,
    }));
  },

  /**
   * Requests this user is part of: their own requests AND incoming requests
   * where they are the donor. (Previously donor-linked requests were never
   * returned, so a donor could never see or accept a request.)
   * RLS already allows participants to select these rows.
   */
  async getRequests(userId: string): Promise<BloodRequest[]> {
    if (!supabase) {
      const state = await readDemoState();
      const donorRequestIds = new Set(
        state.contactRequests
          .filter(item => item.donorId === userId)
          .map(item => item.requestId),
      );
      return state.requests.filter(
        item => item.recipientId === userId || donorRequestIds.has(item.id),
      );
    }
    const contacts = await requestService.getContactRequests(userId);
    const donorRequestIds = contacts
      .filter(item => item.donorId === userId)
      .map(item => item.requestId);
    let query = supabase.from('blood_requests').select('*');
    query =
      donorRequestIds.length > 0
        ? query.or(
            `recipient_id.eq.${userId},id.in.(${donorRequestIds.join(',')})`,
          )
        : query.eq('recipient_id', userId);
    const { data, error } = await query.order('created_at', {
      ascending: false,
    });
    return error || !data ? [] : data.map(mapBloodRequest);
  },

  async getContactRequests(userId: string): Promise<ContactRequest[]> {
    if (!supabase) {
      return (await readDemoState()).contactRequests.filter(
        item => item.recipientId === userId || item.donorId === userId,
      );
    }
    const { data, error } = await supabase
      .from('donor_contact_requests')
      .select('*')
      .or(`recipient_id.eq.${userId},donor_id.eq.${userId}`)
      .order('created_at', { ascending: false });
    return error || !data ? [] : data.map(mapContactRequest);
  },

  /** Revealed only after acceptance with explicit donor consent. */
  async getDonorPhone(contactId: string, _recipientId: string): Promise<string | null> {
    if (!supabase) {
      // Demo mode has no real donor phone numbers to reveal.
      return null;
    }
    const { data, error } = await supabase
      .rpc('reveal_donor_phone', { p_contact_id: contactId });
    if (error || !data || data.length === 0) {
      return null;
    }
    return (data[0] as { phone_number?: string | null } | undefined)?.phone_number ?? null;
  },
};
