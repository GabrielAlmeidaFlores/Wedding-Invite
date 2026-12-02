import { useState, type FormEvent } from 'react';
import { useWeddingSite } from '@/hooks/use-wedding-site';
import { claimPublicGift } from '@/lib/backoffice/store';
import { formatGiftPrice } from '@/lib/gift-price';
import type { GiftItem } from '@/data/wedding';
import { Button } from '@/components/Button';

export function GiftCatalog() {
  const { gifts, giftsFlowerUrl } = useWeddingSite();
  const [claiming, setClaiming] = useState<GiftItem | null>(null);

  if (gifts.items.length === 0) {
    return <p className="gift-catalog-empty">Nenhum presente disponível no momento.</p>;
  }

  return (
    <>
      <ul className="gift-catalog">
        {gifts.items.map((item) => (
          <li key={item.id}>
            <article className="gift-card">
              <div className="gift-card-media">
                {item.image ? (
                  <img src={item.image.src} alt={item.image.alt} decoding="async" loading="lazy" />
                ) : (
                  <img
                    className="gift-card-mark"
                    src={giftsFlowerUrl}
                    alt=""
                    decoding="async"
                    loading="lazy"
                  />
                )}
              </div>
              <div className="gift-card-body">
                <h4>{item.name}</h4>
                {item.description ? <p className="gift-card-description">{item.description}</p> : null}
                {item.priceCents === undefined ? null : (
                  <p className="gift-card-price">{formatGiftPrice(item.priceCents)}</p>
                )}
                <Button className="gift-card-give" type="button" fullWidth onClick={() => setClaiming(item)}>
                  {gifts.giveLabel}
                </Button>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {claiming ? (
        <GiftClaimModal
          gift={claiming}
          copy={gifts}
          onClose={() => setClaiming(null)}
        />
      ) : null}
    </>
  );
}

type GiftClaimCopy = {
  claimTitle: string;
  claimLede: string;
  claimFirstName: string;
  claimLastName: string;
  claimConfirm: string;
  claimCancel: string;
  claimMissing: string;
  claimTaken: string;
  claimError: string;
};

type GiftClaimModalProps = {
  gift: GiftItem;
  copy: GiftClaimCopy;
  onClose: () => void;
};

function GiftClaimModal({ gift, copy, onClose }: GiftClaimModalProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const first = firstName.trim().replace(/\s+/g, ' ');
    const last = lastName.trim().replace(/\s+/g, ' ');
    if (!first || !last) {
      setError(copy.claimMissing);
      return;
    }
    setSaving(true);
    try {
      const claimed = claimPublicGift(gift.id, `${first} ${last}`);
      if (!claimed) {
        setError(copy.claimTaken);
        setSaving(false);
        return;
      }
      if (gift.link) {
        window.open(gift.link, '_blank', 'noopener,noreferrer');
      }
      onClose();
    } catch {
      setError(copy.claimError);
      setSaving(false);
    }
  };

  return (
    <div className="gift-claim-overlay" role="presentation" onClick={onClose}>
      <form
        className="gift-claim-modal"
        noValidate
        onClick={(event) => event.stopPropagation()}
        onSubmit={onSubmit}
      >
        <h3>{copy.claimTitle}</h3>
        <p className="gift-claim-lede">
          {copy.claimLede} <strong>{gift.name}</strong>
        </p>
        <div className="gift-claim-fields">
          <div className="field">
            <label htmlFor="gift-claim-first">{copy.claimFirstName}</label>
            <input
              id="gift-claim-first"
              value={firstName}
              autoComplete="given-name"
              maxLength={60}
              onChange={(event) => {
                setFirstName(event.target.value);
                setError('');
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="gift-claim-last">{copy.claimLastName}</label>
            <input
              id="gift-claim-last"
              value={lastName}
              autoComplete="family-name"
              maxLength={80}
              onChange={(event) => {
                setLastName(event.target.value);
                setError('');
              }}
            />
          </div>
        </div>
        {error ? (
          <p className="field-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="gift-claim-actions">
          <Button type="submit" fullWidth disabled={saving}>
            {copy.claimConfirm}
          </Button>
          <Button type="button" variant="ghost" fullWidth onClick={onClose} disabled={saving}>
            {copy.claimCancel}
          </Button>
        </div>
      </form>
    </div>
  );
}
