const DEFAULT_COLOR = '#02345b';
const DEFAULT_HOVER = '#012743';
const DEFAULT_SOFT = 'rgba(2, 52, 91, 0.06)';

export type AccentTheme = {
  color: string;
  hover: string;
  soft: string;
};

export function normalizeHex(value: string): string | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  const hex = match?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? hex.split('').map((digit) => `${digit}${digit}`).join('') : hex;
  return `#${full.toLowerCase()}`;
}

export function accentTheme(value: string): AccentTheme {
  const color = normalizeHex(value) ?? DEFAULT_COLOR;
  if (color === DEFAULT_COLOR) {
    return { color, hover: DEFAULT_HOVER, soft: DEFAULT_SOFT };
  }
  return { color, hover: shade(color, 0.78), soft: hexToRgba(color, 0.06) };
}

function shade(hex: string, factor: number): string {
  const channels = channelsOf(hex).map((channel) => Math.round(channel * factor));
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const [red, green, blue] = channelsOf(hex);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function channelsOf(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}
