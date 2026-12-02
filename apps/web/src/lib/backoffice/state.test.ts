import { describe, expect, it } from 'vitest';
import { wedding } from '@/data/wedding';
import { createSeedState, DEFAULT_WEDDING_ID } from '@/lib/backoffice/seed';
import {
  alignSiteContent,
  applyPublicRsvp,
  claimGift,
  restoreContent,
  filterGuests,
  listClaimedGifts,
  listGifts,
  moveGift,
  releaseGift,
  removeGuest,
  saveGuest,
} from '@/lib/backoffice/state';
import { buildWeddingAlerts, computeGuestStats } from '@/lib/backoffice/stats';
import { canManageEvent, canManageGuests, canViewGuests } from '@/lib/backoffice/permissions';

describe('applyPublicRsvp', () => {
  it('should update an existing guest when the name matches', () => {
    const next = applyPublicRsvp(createSeedState(), DEFAULT_WEDDING_ID, {
      firstName: 'Carla',
      lastName: 'Mendes',
      presence: 'yes',
      notes: '  chego um pouco atrasada  ',
    }, '2026-09-23T15:00:00');
    const guest = next.guests.find((item) => item.id === 'guest-carla');
    expect(next.guests.filter((item) => item.lastName === 'Mendes' && item.firstName === 'Carla')).toHaveLength(1);
    expect(guest?.status).toBe('confirmed');
    expect(guest?.family).toBe('Amigos da faculdade');
    expect(guest?.notes).toBe('chego um pouco atrasada');
    expect(guest?.confirmedAt).toBe('2026-09-23T15:00:00');
  });

  it('should associate a pre-registered guest when only the spelling differs', () => {
    const seeded = createSeedState();
    const next = applyPublicRsvp(seeded, DEFAULT_WEDDING_ID, {
      firstName: '  carla ',
      lastName: 'mendes',
      presence: 'no',
      notes: '',
    }, '2026-09-23T15:00:00');
    expect(next.guests).toHaveLength(seeded.guests.length);
    expect(next.guests.find((item) => item.id === 'guest-carla')?.status).toBe('declined');
    expect(next.guests.find((item) => item.id === 'guest-diego')?.status).toBe('pending');
  });

  it('should leave the list unchanged when the name is not registered', () => {
    const seeded = createSeedState();
    const next = applyPublicRsvp(seeded, DEFAULT_WEDDING_ID, {
      firstName: 'Marina',
      lastName: 'Lopes',
      presence: 'no',
      notes: '',
    }, '2026-09-23T15:00:00');
    expect(next).toBe(seeded);
    expect(next.guests.some((item) => item.firstName === 'Marina')).toBe(false);
  });

  it('should keep another wedding isolated', () => {
    const seeded = createSeedState();
    const withOther = saveGuest(seeded, {
      id: 'guest-other',
      weddingId: 'wedding-other',
      firstName: 'Outro',
      lastName: 'Casal',
      family: '',
      status: 'pending',
      confirmedAt: null,
      notes: '',
    });
    const next = applyPublicRsvp(withOther, DEFAULT_WEDDING_ID, {
      firstName: 'Outro',
      lastName: 'Casal',
      presence: 'yes',
      notes: '',
    }, '2026-09-23T15:00:00');
    expect(next.guests.find((item) => item.id === 'guest-other')?.status).toBe('pending');
  });
});

describe('filterGuests', () => {
  it('should filter by status and name', () => {
    const guests = createSeedState().guests;
    expect(filterGuests(guests, 'souza', 'confirmed')).toHaveLength(2);
    expect(filterGuests(guests, 'mendes', 'pending')).toHaveLength(2);
  });
});

describe('claimGift', () => {
  it('should reserve an available gift for the guest who claimed it', () => {
    const seeded = createSeedState();
    const gift = listGifts(seeded, DEFAULT_WEDDING_ID)[0];
    if (!gift) throw new Error('missing gift');
    const next = claimGift(seeded, gift.id, '  Ana Souza ', '2026-09-23T15:00:00');
    expect(next).not.toBeNull();
    expect(next?.gifts.find((item) => item.id === gift.id)).toMatchObject({
      claimedBy: 'Ana Souza',
      claimedAt: '2026-09-23T15:00:00',
    });
    expect(listClaimedGifts(next!, DEFAULT_WEDDING_ID)).toHaveLength(1);
  });

  it('should refuse a gift that was already claimed', () => {
    const seeded = createSeedState();
    const gift = listGifts(seeded, DEFAULT_WEDDING_ID)[0];
    if (!gift) throw new Error('missing gift');
    const claimed = claimGift(seeded, gift.id, 'Ana Souza', '2026-09-23T15:00:00');
    expect(claimed).not.toBeNull();
    expect(claimGift(claimed!, gift.id, 'Bruno Souza', '2026-09-23T16:00:00')).toBeNull();
  });

  it('should put a released gift back on the public list', () => {
    const seeded = createSeedState();
    const gift = listGifts(seeded, DEFAULT_WEDDING_ID)[0];
    if (!gift) throw new Error('missing gift');
    const claimed = claimGift(seeded, gift.id, 'Ana Souza', '2026-09-23T15:00:00');
    if (!claimed) throw new Error('claim failed');
    const released = releaseGift(claimed, gift.id);
    expect(released.gifts.find((item) => item.id === gift.id)?.claimedBy).toBeNull();
    expect(listClaimedGifts(released, DEFAULT_WEDDING_ID)).toHaveLength(0);
  });
});

describe('gift order', () => {
  it('should swap sort order with the neighbor', () => {
    const seeded = createSeedState();
    const first = listGifts(seeded, DEFAULT_WEDDING_ID)[0];
    const second = listGifts(seeded, DEFAULT_WEDDING_ID)[1];
    if (!first || !second) throw new Error('seed gifts');
    const next = moveGift(seeded, DEFAULT_WEDDING_ID, first.id, 1);
    const ordered = listGifts(next, DEFAULT_WEDDING_ID);
    expect(ordered[0]?.id).toBe(second.id);
    expect(ordered[1]?.id).toBe(first.id);
  });
});

describe('removeGuest', () => {
  it('should delete only the selected guest', () => {
    const next = removeGuest(createSeedState(), 'guest-ana');
    expect(next.guests.some((item) => item.id === 'guest-ana')).toBe(false);
    expect(next.guests.some((item) => item.id === 'guest-bruno')).toBe(true);
  });
});

describe('alignSiteContent', () => {
  it('should use the cover photo and the quote already shown on the site', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const stored = {
      ...seeded,
      weddings: [
        {
          ...current,
          message: wedding.phrase,
          photoUrl: '/images/fotos/capa/bg-foto-principal.webp',
        },
      ],
    };
    const next = alignSiteContent(stored);
    expect(next.weddings[0]?.message).toBe(wedding.wedding.quote);
    expect(next.weddings[0]?.photoUrl).toBe('/images/fotos/capa/bg-foto-principal.png');
    expect(alignSiteContent(next)).toBe(next);
    const saved = next.weddings[0];
    if (!saved) throw new Error('missing wedding');
    const withoutArt = {
      ...next,
      weddings: [{ ...saved, closingArtUrl: '', closingArtDesktopUrl: '', siteTitle: '' }],
    };
    const aligned = alignSiteContent(withoutArt);
    expect(aligned.weddings[0]?.closingArtUrl).toBe('/images/elementos/recado.svg');
    expect(aligned.weddings[0]?.closingArtDesktopUrl).toBe('/images/elementos/recado-web.svg');
    expect(aligned.weddings[0]?.siteTitle).toBe('Geísa & João Gabriel');
    const tested = restoreContent(
      {
        ...aligned,
        weddings: [{ ...saved, message: 'Texto de teste', photoUrl: 'data:image/png;base64,abc' }],
        gifts: [],
      },
      createSeedState(),
    );
    expect(tested.weddings[0]?.message).toBe(wedding.wedding.quote);
    expect(tested.weddings[0]?.photoUrl).toBe('/images/fotos/capa/bg-foto-principal.png');
    expect(tested.weddings[0]?.quoteAuthor).toBe('Santo Agostinho');
    expect(tested.gifts).toHaveLength(createSeedState().gifts.length);
    expect(tested.guests).toBe(aligned.guests);
  });

  it('should drop a guest phone and email already stored', () => {
    const seeded = createSeedState();
    const guest = seeded.guests[0];
    if (!guest) throw new Error('missing guest');
    const legacy = {
      ...guest,
      phone: '15998881111',
      email: 'ana.souza@email.com',
      companionsAllowed: 2,
      companionsCount: 1,
    };
    const next = alignSiteContent({ ...seeded, guests: [legacy, ...seeded.guests.slice(1)] });
    expect(next.guests[0]).not.toHaveProperty('phone');
    expect(next.guests[0]).not.toHaveProperty('email');
    expect(next.guests[0]).not.toHaveProperty('companionsAllowed');
    expect(next.guests[0]).not.toHaveProperty('companionsCount');
    expect(next.guests[0]?.firstName).toBe(guest.firstName);
  });

  it('should fill the dress code when it was never saved', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const {
      dressName: _dressName,
      dressText: _dressText,
      dressArtUrl: _dressArtUrl,
      dressArtAlign: _dressArtAlign,
      ...legacy
    } = current;
    const next = alignSiteContent({ ...seeded, weddings: [legacy as typeof current] });
    expect(next.weddings[0]?.dressName).toBe('Confortável e bonito');
    expect(next.weddings[0]?.dressText).toContain('Não teremos traje obrigatório');
    expect(next.weddings[0]?.dressArtUrl).toBe('/images/elementos/simba3.png');
    expect(next.weddings[0]?.dressArtAlign).toBe('right');
  });

  it('should fill visitors stay fields when they were never saved', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const { visitorsIntro: _visitorsIntro, hotels: _hotels, ...legacy } = current;
    const next = alignSiteContent({ ...seeded, weddings: [legacy as typeof current] });
    expect(next.weddings[0]?.visitorsIntro).toContain('Itaberá');
    expect(next.weddings[0]?.hotels).toEqual([...wedding.wedding.hotels]);
  });

  it('should replace the previous dress illustration with the current default', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const next = alignSiteContent({
      ...seeded,
      weddings: [{ ...current, dressArtUrl: '/images/elementos/simba1.webp' }],
    });
    expect(next.weddings[0]?.dressArtUrl).toBe('/images/elementos/simba3.png');
  });

  it('should keep a known dress art side and correct an unknown one', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const kept = alignSiteContent({
      ...seeded,
      weddings: [{ ...current, dressArtAlign: 'left' }],
    });
    expect(kept.weddings[0]?.dressArtAlign).toBe('left');
    const corrected = alignSiteContent({
      ...seeded,
      weddings: [{ ...current, dressArtAlign: 'top' as 'left' }],
    });
    expect(corrected.weddings[0]?.dressArtAlign).toBe('right');
  });

  it('should fill the album illustration when it was never saved', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const { albumArtUrl: _albumArtUrl, ...legacy } = current;
    const next = alignSiteContent({ ...seeded, weddings: [legacy as typeof current] });
    expect(next.weddings[0]?.albumArtUrl).toBe('/images/elementos/simba2.webp');
  });

  it('should fill the navbar logo when it was never saved', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const { logoUrl: _logoUrl, ...legacy } = current;
    const next = alignSiteContent({ ...seeded, weddings: [legacy as typeof current] });
    expect(next.weddings[0]?.logoUrl).toBe('/images/elementos/logo-principal.svg');
  });

  it('should fill the primary color when it was never saved', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const { primaryColor: _primaryColor, ...legacy } = current;
    const next = alignSiteContent({ ...seeded, weddings: [legacy as typeof current] });
    expect(next.weddings[0]?.primaryColor).toBe('#02345b');
    const kept = alignSiteContent({
      ...seeded,
      weddings: [{ ...current, primaryColor: '#C45C26' }],
    });
    expect(kept.weddings[0]?.primaryColor).toBe('#c45c26');
  });

  it('should fill the envelope art when it was never saved', () => {
    const seeded = createSeedState();
    const current = seeded.weddings[0];
    if (!current) throw new Error('missing wedding');
    const { envelopeUrl: _envelopeUrl, envelopeMobileUrl: _envelopeMobileUrl, ...legacy } = current;
    const next = alignSiteContent({ ...seeded, weddings: [legacy as typeof current] });
    expect(next.weddings[0]?.envelopeUrl).toBe('/images/elementos/convite.svg');
    expect(next.weddings[0]?.envelopeMobileUrl).toBe('/images/elementos/convite-mobile.webp');
  });
});

describe('computeGuestStats', () => {
  it('should count each registered guest once', () => {
    const stats = computeGuestStats(createSeedState().guests);
    expect(stats.total).toBe(8);
    expect(stats.confirmed).toBe(4);
    expect(stats.pending).toBe(3);
    expect(stats.declined).toBe(1);
    expect(stats.percent).toBe(50);
  });
});

describe('buildWeddingAlerts', () => {
  it('should name the wedding fields that still need attention', () => {
    const wedding = createSeedState().weddings[0];
    if (!wedding) throw new Error('missing wedding');
    const alerts = buildWeddingAlerts(
      { ...wedding, message: '   ', closingLine: '', dressText: '' },
      { total: 0, confirmed: 0, pending: 0, declined: 0, percent: 0 },
      new Date('2026-01-01T12:00:00'),
    );
    expect(alerts[0]?.detail).toContain('mensagem do casal');
    expect(alerts[0]?.detail).toContain('frase do rodapé');
    expect(alerts[0]?.detail).toContain('traje');
  });
});

describe('permissions', () => {
  it('should keep ceremonialists read-only on event data', () => {
    expect(canManageEvent('admin')).toBe(true);
    expect(canManageEvent('ceremonialist')).toBe(false);
    expect(canManageGuests('ceremonialist')).toBe(false);
    expect(canViewGuests('ceremonialist')).toBe(true);
  });
});
