import { useEffect, useState, type FormEvent } from 'react';
import {
  combineDateTime,
  formatClockLabel,
  parseClockLabel,
  splitDateTime,
} from '@/lib/backoffice/dates';
import { getWedding } from '@/lib/backoffice/state';
import { isHttpUrl, missingFieldsMessage, notifySaved } from '@/admin/feedback';
import type { Notify } from '@/admin/toast';
import { patchWedding } from '@/lib/backoffice/store';
import type { SessionUser, WeddingPlaceConfig } from '@/lib/backoffice/types';
import { useBackofficeStore } from '@/hooks/use-backoffice-store';
import { Button } from '@/components/Button';

type PlacePageProps = {
  kind: 'ceremony' | 'reception';
  user: SessionUser;
  notify: Notify;
};

const EMPTY_PLACE: WeddingPlaceConfig = { name: '', address: '', timeLabel: '', mapUrl: '' };

export function PlacePage({ kind, user, notify }: PlacePageProps) {
  const snapshot = useBackofficeStore();
  const wedding = getWedding(snapshot, user.weddingId);
  const current = kind === 'ceremony' ? wedding?.ceremony : wedding?.reception;
  const [place, setPlace] = useState<WeddingPlaceConfig>(current ?? EMPTY_PLACE);
  const [time, setTime] = useState(() => {
    if (!wedding) return '';
    if (kind === 'ceremony') return splitDateTime(wedding.dateTimeIso).time;
    return parseClockLabel(wedding.reception.timeLabel);
  });

  useEffect(() => {
    if (!wedding) return;
    setPlace(kind === 'ceremony' ? wedding.ceremony : wedding.reception);
    setTime(
      kind === 'ceremony'
        ? splitDateTime(wedding.dateTimeIso).time
        : parseClockLabel(wedding.reception.timeLabel),
    );
  }, [kind, wedding?.ceremony, wedding?.reception, wedding?.dateTimeIso]);

  if (!wedding) return <p className="admin-empty">Casamento não encontrado.</p>;

  const title = kind === 'ceremony' ? 'Cerimônia' : 'Festa';

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missing = [
      !place.name.trim() ? 'o nome do local' : '',
      !place.address.trim() ? 'o endereço' : '',
      !time ? 'o horário' : '',
    ].filter((label) => label.length > 0);
    if (missing.length > 0) {
      notify(missingFieldsMessage(missing), 'warning');
      return;
    }
    const mapUrl = place.mapUrl.trim();
    if (mapUrl && !isHttpUrl(mapUrl)) {
      notify('O link do mapa precisa começar com http:// ou https://.', 'error');
      return;
    }
    const nextPlace: WeddingPlaceConfig = {
      name: place.name.trim(),
      address: place.address.trim(),
      timeLabel: formatClockLabel(time),
      mapUrl,
    };
    notifySaved(
      notify,
      () => {
        if (kind === 'ceremony') {
          patchWedding(user.weddingId, {
            dateTimeIso: combineDateTime(splitDateTime(wedding.dateTimeIso).date, time),
            ceremony: nextPlace,
          });
          return;
        }
        patchWedding(user.weddingId, { reception: nextPlace });
      },
      `${title} atualizada.`,
    );
  };

  return (
    <section>
      <h1 className="admin-page-title">{title}</h1>
      <p className="admin-lede">O endereço e o horário passam a aparecer no site público.</p>
      <form className="admin-panel admin-form" noValidate onSubmit={onSubmit}>
        <div className="admin-field">
          <label htmlFor={`${kind}-name`}>Nome do local</label>
          <input
            id={`${kind}-name`}
            value={place.name}
            onChange={(event) => setPlace({ ...place, name: event.target.value })}
            required
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`${kind}-address`}>Endereço</label>
          <input
            id={`${kind}-address`}
            value={place.address}
            onChange={(event) => setPlace({ ...place, address: event.target.value })}
            required
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`${kind}-time`}>Horário</label>
          <input
            id={`${kind}-time`}
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            required
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`${kind}-map`}>Link do mapa</label>
          <input
            id={`${kind}-map`}
            value={place.mapUrl}
            onChange={(event) => setPlace({ ...place, mapUrl: event.target.value })}
            placeholder="https://maps.google.com/..."
          />
        </div>
        <Button type="submit">Salvar {title.toLowerCase()}</Button>
      </form>
    </section>
  );
}
