import { useState } from 'react';
import { useWeddingSite } from '@/hooks/use-wedding-site';
import { padUnit } from '@/lib/countdown';
import { mapsLink } from '@/lib/maps';
import { useCountdown } from '@/hooks/use-countdown';
import { useReveal } from '@/hooks/use-reveal';
import { Button } from '@/components/Button';
import { PlaceDivider } from '@/components/PlaceArt';
import { SectionHeading } from '@/components/SectionHeading';
import { VisitorsStayModal } from '@/components/VisitorsStayModal';

const COUNTDOWN_UNITS = [
  { key: 'days', label: 'Dias' },
  { key: 'hours', label: 'Horas' },
  { key: 'minutes', label: 'Minutos' },
  { key: 'seconds', label: 'Segundos' },
] as const;

function WeddingCountdown() {
  const wedding = useWeddingSite();
  const remaining = useCountdown(wedding.dateTimeIso);

  if (remaining.isPast) {
    return <p className="countdown-done">{wedding.hero.countdownFinished}</p>;
  }

  const spoken = `${remaining.days} dias, ${remaining.hours} horas, ${remaining.minutes} minutos e ${remaining.seconds} segundos`;

  return (
    <div className="countdown" role="timer" aria-label={spoken}>
      {COUNTDOWN_UNITS.map((unit) => (
        <div className="countdown-item" key={unit.key}>
          <strong>{padUnit(remaining[unit.key])}</strong>
          <span>{unit.label}</span>
        </div>
      ))}
    </div>
  );
}

export function WeddingSection() {
  const wedding = useWeddingSite();
  const ref = useReveal<HTMLElement>();
  const [visitorsOpen, setVisitorsOpen] = useState(false);
  const hotels = wedding.wedding.hotels;

  return (
    <section className="section section-wedding" id="casamento" aria-labelledby="casamento-title" ref={ref}>
      <div className="container">
        <blockquote className="wedding-quote">
          <p>“{wedding.wedding.quote}”</p>
        </blockquote>
        <SectionHeading
          titleId="casamento-title"
          eyebrow={wedding.wedding.eyebrow}
          title={wedding.wedding.title}
          lede={wedding.wedding.lede}
          ornament="none"
        />
        <div className="celebration">
          <WeddingCountdown />
          <div className="place-row">
            {wedding.places.map((place) => (
              <div className="place-block" key={place.id}>
                <PlaceDivider />
                <div className="place-card">
                  <h3 className="place-label">{place.label}</h3>
                  <p className="place-when">{place.when}</p>
                  <p className="place-name">{place.name}</p>
                  <p className="place-address">{place.address}</p>
                  <div className="place-actions">
                    <Button
                      href={mapsLink(`${place.name}, ${place.address}`, place.mapUrl ?? '')}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {wedding.wedding.mapsLabel}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="visitors-cta">
            <Button type="button" className="visitors-cta-btn" onClick={() => setVisitorsOpen(true)}>
              {wedding.wedding.visitorsButton}
            </Button>
          </div>
        </div>
      </div>
      {visitorsOpen ? (
        <VisitorsStayModal
          title={wedding.wedding.visitorsTitle}
          lede={wedding.wedding.visitorsLede}
          mapsLabel={wedding.wedding.visitorsMapsLabel}
          closeLabel={wedding.wedding.visitorsClose}
          hotels={hotels}
          onClose={() => setVisitorsOpen(false)}
        />
      ) : null}
    </section>
  );
}
