import type { ThemePresetId } from '../types/commute';

export interface ThemePreset {
  id: ThemePresetId;
  label: string;
  shortLabel: string;
  swatch: string;
  isDark: boolean;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'pune-saffron',
    label: 'Pune Saffron & Obsidian',
    shortLabel: 'Saffron',
    swatch: '#FF6B00',
    isDark: true,
  },
  {
    id: 'metro-aqua',
    label: 'Pune Metro Aqua & Midnight',
    shortLabel: 'Aqua',
    swatch: '#06B6D4',
    isDark: true,
  },
  {
    id: 'daylight-crisp',
    label: 'Daylight Crisp',
    shortLabel: 'Daylight',
    swatch: '#EA580C',
    isDark: false,
  },
];

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function getContrastText(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return '#FFFFFF';
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.62 ? '#0B0D10' : '#FFFFFF';
}

export function applyThemeToDocument(presetId: ThemePresetId, customHex: string) {
  const root = document.documentElement;
  const effectiveDark = presetId !== 'daylight-crisp';

  if (effectiveDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  if (presetId === 'custom') {
    root.setAttribute('data-theme', 'pune-saffron');
    const rgb = hexToRgb(customHex) ?? { r: 255, g: 107, b: 0 };
    root.style.setProperty('--cf-accent', customHex);
    root.style.setProperty('--cf-accent-hover', customHex);
    root.style.setProperty('--cf-accent-contrast', getContrastText(customHex));
    root.style.setProperty('--cf-accent-soft', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15)`);
    root.style.setProperty('--cf-border-glow', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.36)`);
  } else {
    root.setAttribute('data-theme', presetId);
    root.style.removeProperty('--cf-accent');
    root.style.removeProperty('--cf-accent-hover');
    root.style.removeProperty('--cf-accent-contrast');
    root.style.removeProperty('--cf-accent-soft');
    root.style.removeProperty('--cf-border-glow');
  }
}
