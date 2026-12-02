import { describe, expect, it } from 'vitest';
import { accentTheme, normalizeHex } from '@/lib/accent-color';

describe('normalizeHex', () => {
  it('should accept a six-digit color and a short one', () => {
    expect(normalizeHex('#02345B')).toBe('#02345b');
    expect(normalizeHex('#abc')).toBe('#aabbcc');
  });

  it('should reject a color that is not hexadecimal', () => {
    expect(normalizeHex('azul')).toBeNull();
    expect(normalizeHex('#12')).toBeNull();
  });
});

describe('accentTheme', () => {
  it('should keep the original navy and its darker hover', () => {
    expect(accentTheme('#02345b')).toEqual({
      color: '#02345b',
      hover: '#012743',
      soft: 'rgba(2, 52, 91, 0.06)',
    });
  });

  it('should darken a custom color for the hover state', () => {
    const theme = accentTheme('#c45c26');
    expect(theme.color).toBe('#c45c26');
    expect(theme.hover).not.toBe('#c45c26');
    expect(theme.soft).toBe('rgba(196, 92, 38, 0.06)');
  });
});
