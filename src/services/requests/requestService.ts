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
    phoneShared: boolean,
  ): Promise<ContactRequest | null> {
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
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      }));
      return true;
    }
    const { error } = await supabase
      .from('donor_contact_requests')
      .update({ status: response })
      .eq('id', contactId)
      .eq('donor_id', donorId)
      .eq('status', 'pending');
    return !error;
  },

  async cancelContactRequest(contactId: string, userId: string): Promise<boolean> {
    if (!supabase) {
      await writeDemoState(current => ({
        ...current,
        contactRequests: current.contactRequests.filter(
          item => !(item.id === contactId && item.recipientId === userId),
        ),
      }));
      return true;
    }
    const { error } = await supabase
      .from('donor_contact_requests')
      .update({ status: 'cancelled' })
      .eq('id', contactId)
      .eq('recipient_id', userId);
    return !error;
  },

  /**
   * Permanently deletes a request the signed-in user issued. Completed requests are
   * kept so donor ratings stay tied to a real, finished donation.
   */
  async deleteRequest(
    requestId: string,
    recipientId: string,
  ): Promise<{ ok: boolean; message: string }> {
    if (!supabase) {
      let deleted = false;
      await writeDemoState(current => {
        const owned = current.requests.find(
          item =>
            item.id === requestId &&
            item.recipientId === recipientId &&
            item.status !== 'completed',
        );
        if (!owned) {
          return current;
        }
        deleted = true;
        return {
          ...current,
          requests: current.requests.filter(item => item.id !== requestId),
          contactRequests: current.contactRequests.filter(
            item => item.requestId !== requestId,
          ),
          reviews: current.reviews.filter(item => item.requestId !== requestId),
        };
      });
      return deleted
        ? { ok: true, message: 'Request deleted.' }
        : { ok: false, message: 'This request cannot be deleted.' };
    }

    const { data, error } = await supabase
      .from('blood_requests')
      .delete()
      .eq('id', requestId)
      .eq('recipient_id', recipientId)
      .neq('status', 'completed')
      .select('id');
    if (error) {
      return {
        ok: false,
        message:
          error.code === '42501'
            ? 'Deleting requests needs the latest database update. Apply migration 0007, then try again.'
            : 'The request could not be deleted. Please try again.',
      };
    }
    if (!data || data.length === 0) {
      return { ok: false, message: 'This request cannot be deleted.' };
    }
    return { ok: true, message: 'Request deleted.' };
  },

  async markCompleted(requestId: string, recipientId: string): Promise<boolean> {
    if (!supabase) {
      await writeDemoState(current => ({
        ...current,
        requests: current.requests.map(item =>
          item.id === requestId && item.recipientId === recipientId
            ? { ...item, status: 'completed' }
            : item,
        ),
      }));
      return true;
    }
    const { error } = await supabase
      .from('blood_requests')
      .update({ status: 'completed' })
      .eq('id', requestId)
      .eq('recipient_id', recipientId);
    return !error;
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

  async getRequests(userId: string): Promise<BloodRequest[]> {
    if (!supabase) {
      return (await readDemoState()).requests.filter(
        item => item.recipientId === userId,
      );
    }
    const { data, error } = await supabase
      .from('blood_requests')
      .select('*')
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false });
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
