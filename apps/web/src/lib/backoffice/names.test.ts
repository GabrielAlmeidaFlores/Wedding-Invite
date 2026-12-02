import { describe, expect, it } from 'vitest';
import { findGuestByName, findPreRegisteredGuest, normalizePersonName, splitFullName } from '@/lib/backoffice/names';
import { seedGuests } from '@/lib/backoffice/seed';

describe('normalizePersonName', () => {
  it('should ignore accents, case and extra spaces', () => {
    expect(normalizePersonName('  Ana   Souza ')).toBe('ana souza');
    expect(normalizePersonName('Geísa Vitória')).toBe('geisa vitoria');
  });
});

describe('splitFullName', () => {
  it('should keep the remainder as last name', () => {
    expect(splitFullName('Ana Souza Silva')).toEqual({ firstName: 'Ana', lastName: 'Souza Silva' });
  });
});

describe('findGuestByName', () => {
  it('should match a seeded guest ignoring accents', () => {
    expect(findGuestByName(seedGuests, 'ana souza')?.id).toBe('guest-ana');
  });

  it('should require both the first name and the last name', () => {
    expect(findPreRegisteredGuest(seedGuests, 'Ana', 'Souza')?.id).toBe('guest-ana');
    expect(findPreRegisteredGuest(seedGuests, 'Ana', 'Mendes')).toBeUndefined();
    expect(findPreRegisteredGuest(seedGuests, 'Bruno', 'Souza')?.id).toBe('guest-bruno');
    expect(findGuestByName(seedGuests, 'Ana')).toBeUndefined();
  });

  it('should ignore accents when comparing each part', () => {
    const sample = seedGuests[0];
    if (!sample) throw new Error('missing guest');
    const guests = [{ ...sample, id: 'guest-geisa', firstName: 'Geísa', lastName: 'Vitória' }];
    expect(findPreRegisteredGuest(guests, 'geisa', 'vitoria')?.id).toBe('guest-geisa');
  });
});
