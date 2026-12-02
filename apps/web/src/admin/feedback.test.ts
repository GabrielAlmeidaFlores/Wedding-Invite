import { describe, expect, it } from 'vitest';
import { isHttpUrl, missingFieldsMessage, parseMoney, saveFailureMessage } from '@/admin/feedback';

describe('missingFieldsMessage', () => {
  it('should name the single field the user still needs to fill', () => {
    expect(missingFieldsMessage(['o nome do presente'])).toBe('Preencha o nome do presente.');
  });

  it('should list every missing field', () => {
    expect(missingFieldsMessage(['o nome', 'o sobrenome'])).toBe('Preencha: o nome, o sobrenome.');
  });
});

describe('parseMoney', () => {
  it('should read a Brazilian price in cents', () => {
    expect(parseMoney('189,00')).toBe(18900);
    expect(parseMoney('1.189,50')).toBe(118950);
  });

  it('should reject a price that is not a number', () => {
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('abc')).toBe('invalid');
    expect(parseMoney('-10')).toBe('invalid');
  });
});

describe('isHttpUrl', () => {
  it('should accept only web addresses', () => {
    expect(isHttpUrl('https://maps.google.com/place')).toBe(true);
    expect(isHttpUrl('nota-fiscal')).toBe(false);
  });
});

describe('saveFailureMessage', () => {
  it('should tell the user when the browser storage is full', () => {
    const error = new DOMException('quota', 'QuotaExceededError');
    expect(saveFailureMessage(error)).toContain('imagem menor');
  });

  it('should tell the user to try again after an unexpected save error', () => {
    expect(saveFailureMessage(new Error('offline'))).toBe('Não foi possível salvar. Tente de novo em instantes.');
  });
});
