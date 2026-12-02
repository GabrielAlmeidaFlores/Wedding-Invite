import { DEFAULT_WEDDING_ID } from '@/lib/backoffice/seed';
import { recordPublicRsvp } from '@/lib/backoffice/store';

export type Presence = 'yes' | 'no';

export type RsvpDraft = {
  firstName: string;
  lastName: string;
  presence: Presence | '';
  notes: string;
};

export type RsvpPayload = {
  firstName: string;
  lastName: string;
  presence: Presence;
  notes: string;
};

export type RsvpErrors = Partial<Record<'firstName' | 'lastName' | 'presence', true>>;

export function validateRsvp(draft: RsvpDraft): RsvpErrors {
  const errors: RsvpErrors = {};
  if (!draft.firstName.trim()) errors.firstName = true;
  if (!draft.lastName.trim()) errors.lastName = true;
  if (draft.presence !== 'yes' && draft.presence !== 'no') errors.presence = true;
  return errors;
}

export function hasRsvpErrors(errors: RsvpErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toRsvpPayload(draft: RsvpDraft): RsvpPayload | null {
  if (hasRsvpErrors(validateRsvp(draft))) return null;
  if (draft.presence !== 'yes' && draft.presence !== 'no') return null;
  return {
    firstName: draft.firstName.trim().replace(/\s+/g, ' '),
    lastName: draft.lastName.trim().replace(/\s+/g, ' '),
    presence: draft.presence,
    notes: draft.notes.trim(),
  };
}

export async function submitRsvp(payload: RsvpPayload): Promise<boolean> {
  const saved = recordPublicRsvp(DEFAULT_WEDDING_ID, payload);
  await Promise.resolve();
  return saved;
}
