import { useState, type FormEvent } from 'react';
import {
  hasRsvpErrors,
  submitRsvp,
  toRsvpPayload,
  validateRsvp,
  type Presence,
  type RsvpErrors,
} from '@/lib/rsvp';
import { DEFAULT_WEDDING_ID } from '@/lib/backoffice/seed';
import { isDeadlinePassed } from '@/lib/backoffice/dates';
import { getWedding } from '@/lib/backoffice/state';
import { useBackofficeStore } from '@/hooks/use-backoffice-store';
import { useReveal } from '@/hooks/use-reveal';
import { useWeddingSite } from '@/hooks/use-wedding-site';
import { Button } from '@/components/Button';
import { SectionHeading } from '@/components/SectionHeading';

export function RsvpSection() {
  const ref = useReveal<HTMLElement>();
  const wedding = useWeddingSite();
  const snapshot = useBackofficeStore();
  const copy = wedding.rsvp;
  const record = getWedding(snapshot, DEFAULT_WEDDING_ID);
  const closed = isDeadlinePassed(record?.rsvpDeadline ?? null, new Date());
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [presence, setPresence] = useState<Presence | ''>('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<RsvpErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error' | 'unknown'>('idle');
  const [confirmedPresence, setConfirmedPresence] = useState<Presence>('yes');
  const [confirmedName, setConfirmedName] = useState('');

  const showErrors = submitted ? errors : {};

  const focusField = (field: 'firstName' | 'lastName' | 'presence-yes') => {
    document.getElementById(field)?.focus();
  };

  const clearError = (field: 'firstName' | 'lastName' | 'presence') => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPresence('');
    setNotes('');
    setErrors({});
    setSubmitted(false);
  };

  const prepareAnother = () => {
    resetForm();
    setStatus('idle');
    requestAnimationFrame(() => focusField('firstName'));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const draft = { firstName, lastName, presence, notes };
    const nextErrors = validateRsvp(draft);
    setErrors(nextErrors);
    setSubmitted(true);
    if (hasRsvpErrors(nextErrors)) {
      if (nextErrors.firstName) focusField('firstName');
      else if (nextErrors.lastName) focusField('lastName');
      else focusField('presence-yes');
      return;
    }

    const payload = toRsvpPayload(draft);
    if (!payload) return;

    setStatus('submitting');
    try {
      const saved = await submitRsvp(payload);
      if (!saved) {
        setStatus('unknown');
        focusField('firstName');
        return;
      }
      setConfirmedPresence(payload.presence);
      setConfirmedName(`${payload.firstName} ${payload.lastName}`.trim());
      resetForm();
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section className="section section-rsvp" id="rsvp" aria-labelledby="rsvp-title" ref={ref}>
      <div className="container container-form">
        <SectionHeading
          titleId="rsvp-title"
          eyebrow={copy.eyebrow}
          title={copy.title}
          lede={copy.lede}
          ornament="none"
        />
        {closed ? (
          <div className="rsvp-success" role="status">
            <p>O prazo para confirmar presença já encerrou. Qualquer dúvida, fale com os noivos.</p>
          </div>
        ) : (
          <>
            {status === 'success' ? (
              <div className="rsvp-success rsvp-success-followup" role="status">
                <p>
                  {confirmedName ? `${confirmedName}: ` : ''}
                  {confirmedPresence === 'yes' ? copy.successYes : copy.successNo}
                </p>
                <Button type="button" variant="ghost" onClick={prepareAnother}>
                  {copy.another}
                </Button>
              </div>
            ) : null}
            {status !== 'success' ? (
              <form className="rsvp-card" noValidate onSubmit={(event) => void onSubmit(event)}>
                <div className="rsvp-name">
                  <div className={showErrors.firstName || status === 'unknown' ? 'field has-error' : 'field'}>
                    <label htmlFor="firstName">{copy.nameLabel}</label>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      autoComplete="given-name"
                      placeholder={copy.namePlaceholder}
                      value={firstName}
                      maxLength={60}
                      aria-invalid={showErrors.firstName || status === 'unknown' ? true : undefined}
                      aria-describedby={
                        showErrors.firstName
                          ? 'firstName-error'
                          : status === 'unknown'
                            ? 'rsvp-not-found'
                            : undefined
                      }
                      onChange={(event) => {
                        setFirstName(event.target.value);
                        clearError('firstName');
                        setStatus((current) => (current === 'unknown' ? 'idle' : current));
                      }}
                    />
                    {showErrors.firstName ? (
                      <p id="firstName-error" className="field-error" role="alert">
                        {copy.errors.name}
                      </p>
                    ) : null}
                  </div>
                  <div className={showErrors.lastName || status === 'unknown' ? 'field has-error' : 'field'}>
                    <label htmlFor="lastName">{copy.lastNameLabel}</label>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      autoComplete="family-name"
                      placeholder={copy.lastNamePlaceholder}
                      value={lastName}
                      maxLength={80}
                      aria-invalid={showErrors.lastName || status === 'unknown' ? true : undefined}
                      aria-describedby={
                        showErrors.lastName
                          ? 'lastName-error'
                          : status === 'unknown'
                            ? 'rsvp-not-found'
                            : undefined
                      }
                      onChange={(event) => {
                        setLastName(event.target.value);
                        clearError('lastName');
                        setStatus((current) => (current === 'unknown' ? 'idle' : current));
                      }}
                    />
                    {showErrors.lastName ? (
                      <p id="lastName-error" className="field-error" role="alert">
                        {copy.errors.lastName}
                      </p>
                    ) : null}
                  </div>
                </div>
                {status === 'unknown' ? (
                  <p id="rsvp-not-found" className="field-error" role="alert">
                    {copy.errors.notFound}
                  </p>
                ) : null}

                <fieldset className={showErrors.presence ? 'has-error' : undefined}>
                  <legend>{copy.presenceLabel}</legend>
                  <div className="choices">
                    <label className="choice">
                      <input
                        id="presence-yes"
                        type="radio"
                        name="presence"
                        value="yes"
                        checked={presence === 'yes'}
                        onChange={() => {
                          setPresence('yes');
                          clearError('presence');
                        }}
                      />
                      <span>{copy.presenceYes}</span>
                    </label>
                    <label className="choice">
                      <input
                        type="radio"
                        name="presence"
                        value="no"
                        checked={presence === 'no'}
                        onChange={() => {
                          setPresence('no');
                          clearError('presence');
                        }}
                      />
                      <span>{copy.presenceNo}</span>
                    </label>
                  </div>
                  {showErrors.presence ? (
                    <p className="field-error" role="alert">
                      {copy.errors.presence}
                    </p>
                  ) : null}
                </fieldset>

                <div className="field">
                  <label htmlFor="notes">
                    {copy.notesLabel} <span className="optional">opcional</span>
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={4}
                    maxLength={500}
                    placeholder={copy.notesPlaceholder}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                </div>

                {status === 'error' ? (
                  <p className="field-error" role="alert">
                    {copy.errors.submit}
                  </p>
                ) : null}

                <Button type="submit" fullWidth disabled={status === 'submitting'}>
                  {status === 'submitting' ? copy.submitting : copy.submit}
                </Button>
              </form>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
