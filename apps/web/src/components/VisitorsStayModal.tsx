import { useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import type { HotelStay } from '@/data/wedding';
import { mapsLink } from '@/lib/maps';
import { Button } from '@/components/Button';

type VisitorsStayModalProps = {
  title: string;
  lede: string;
  mapsLabel: string;
  closeLabel: string;
  hotels: readonly HotelStay[];
  onClose: () => void;
};

export function VisitorsStayModal({
  title,
  lede,
  mapsLabel,
  closeLabel,
  hotels,
  onClose,
}: VisitorsStayModalProps) {
  const titleId = useId();
  const closeId = useId();

  useEffect(() => {
    document.getElementById(closeId)?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [closeId, onClose]);

  return createPortal(
    <div className="visitors-overlay" role="presentation" onClick={onClose}>
      <div
        className="visitors-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="visitors-modal-body">
          <h3 id={titleId}>{title}</h3>
          <p className="visitors-lede">{lede}</p>
          <ul className="visitors-hotels">
            {hotels.map((hotel) => (
              <li key={hotel.id} className="visitors-hotel">
                <p className="visitors-hotel-name">{hotel.name}</p>
                {hotel.address ? <p className="visitors-hotel-address">{hotel.address}</p> : null}
                {hotel.note ? <p className="visitors-hotel-note">{hotel.note}</p> : null}
                {hotel.address || hotel.mapUrl ? (
                  <Button
                    href={mapsLink(`${hotel.name}, ${hotel.address}`, hotel.mapUrl)}
                    target="_blank"
                    rel="noreferrer"
                    variant="ghost"
                  >
                    {mapsLabel}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
        <button id={closeId} className="btn btn-solid btn-block" type="button" onClick={onClose}>
          {closeLabel}
        </button>
      </div>
    </div>,
    document.body,
  );
}
