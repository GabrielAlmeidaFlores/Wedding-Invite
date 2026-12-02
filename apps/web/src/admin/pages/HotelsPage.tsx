import { useState, type FormEvent } from 'react';
import { isHttpUrl, missingFieldsMessage, notifySaved } from '@/admin/feedback';
import type { Notify } from '@/admin/toast';
import { createBlankHotel, getWedding, MAX_HOTELS } from '@/lib/backoffice/state';
import { patchWedding } from '@/lib/backoffice/store';
import type { HotelSuggestion, SessionUser } from '@/lib/backoffice/types';
import { useBackofficeStore } from '@/hooks/use-backoffice-store';
import { Button } from '@/components/Button';

type HotelsPageProps = {
  user: SessionUser;
  notify: Notify;
};

export function HotelsPage({ user, notify }: HotelsPageProps) {
  const snapshot = useBackofficeStore();
  const wedding = getWedding(snapshot, user.weddingId);
  const [intro, setIntro] = useState(wedding?.visitorsIntro ?? '');
  const [hotels, setHotels] = useState<HotelSuggestion[]>(wedding?.hotels ?? []);

  if (!wedding) return <p className="admin-empty">Casamento não encontrado.</p>;

  const updateHotel = (id: string, patch: Partial<HotelSuggestion>) => {
    setHotels((current) => current.map((hotel) => (hotel.id === id ? { ...hotel, ...patch } : hotel)));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const named = hotels.filter((hotel) => hotel.name.trim() || hotel.address.trim() || hotel.note.trim() || hotel.mapUrl.trim());
    for (const hotel of named) {
      if (!hotel.name.trim()) {
        notify(missingFieldsMessage(['o nome do hotel']), 'warning');
        return;
      }
      if (!hotel.address.trim()) {
        notify(`Informe o endereço de ${hotel.name.trim()}.`, 'warning');
        return;
      }
      const mapUrl = hotel.mapUrl.trim();
      if (mapUrl && !isHttpUrl(mapUrl)) {
        notify(`O link do mapa de ${hotel.name.trim()} precisa começar com http:// ou https://.`, 'error');
        return;
      }
    }
    const nextHotels = named.map((hotel) => ({
      ...hotel,
      name: hotel.name.trim(),
      address: hotel.address.trim(),
      mapUrl: hotel.mapUrl.trim(),
      note: hotel.note.trim(),
    }));
    notifySaved(
      notify,
      () =>
        patchWedding(user.weddingId, {
          visitorsIntro: intro.trim(),
          hotels: nextHotels,
        }),
      'Hospedagem atualizada.',
    );
    setHotels(nextHotels);
  };

  return (
    <section>
      <h1 className="admin-page-title">Hospedagem</h1>
      <p className="admin-lede">
        Aparece no site no botão “Para quem vem de fora”, dentro da seção O casamento.
      </p>
      <form className="admin-panel admin-form" noValidate onSubmit={onSubmit}>
        <div className="admin-field">
          <label htmlFor="visitors-intro">Texto de apresentação</label>
          <textarea
            id="visitors-intro"
            rows={3}
            value={intro}
            onChange={(event) => setIntro(event.target.value)}
            placeholder="Se você vem de outra cidade..."
          />
        </div>

        {hotels.map((hotel, index) => (
          <fieldset key={hotel.id} className="admin-note-art">
            <legend>Hotel {index + 1}</legend>
            <div className="admin-field">
              <label htmlFor={`${hotel.id}-name`}>Nome</label>
              <input
                id={`${hotel.id}-name`}
                value={hotel.name}
                onChange={(event) => updateHotel(hotel.id, { name: event.target.value })}
              />
            </div>
            <div className="admin-field">
              <label htmlFor={`${hotel.id}-address`}>Endereço</label>
              <input
                id={`${hotel.id}-address`}
                value={hotel.address}
                onChange={(event) => updateHotel(hotel.id, { address: event.target.value })}
              />
            </div>
            <div className="admin-field">
              <label htmlFor={`${hotel.id}-map`}>Link do mapa</label>
              <input
                id={`${hotel.id}-map`}
                value={hotel.mapUrl}
                onChange={(event) => updateHotel(hotel.id, { mapUrl: event.target.value })}
                placeholder="https://maps.google.com/..."
              />
            </div>
            <div className="admin-field">
              <label htmlFor={`${hotel.id}-note`}>Observação</label>
              <input
                id={`${hotel.id}-note`}
                value={hotel.note}
                onChange={(event) => updateHotel(hotel.id, { note: event.target.value })}
                placeholder="Opcional — ex.: a 10 minutos da festa"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setHotels((current) => current.filter((item) => item.id !== hotel.id))}
            >
              Remover hotel
            </Button>
          </fieldset>
        ))}

        {hotels.length < MAX_HOTELS ? (
          <Button type="button" variant="ghost" onClick={() => setHotels((current) => [...current, createBlankHotel()])}>
            Adicionar hotel
          </Button>
        ) : null}

        <Button type="submit">Salvar hospedagem</Button>
      </form>
    </section>
  );
}
