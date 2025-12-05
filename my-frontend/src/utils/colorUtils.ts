import chroma from 'chroma-js';
import type { Color, Palette } from '../types/color';

// Validates hex color input
export const isValidHex = (hex: string): boolean => {
  try {
    chroma(hex);
    return /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
  } catch {
    return false;
  }
};

// Validates RGB values are in range
export const isValidRgb = (r: number, g: number, b: number): boolean => {
  return [r, g, b].every(v => Number.isInteger(v) && v >= 0 && v <= 255);
};

// Validates HSL values are in range
export const isValidHsl = (h: number, s: number, l: number): boolean => {
  return h >= 0 && h <= 360 && s >= 0 && s <= 100 && l >= 0 && l <= 100;
};

// Safe color conversion with error handling
export const hexToColor = (hex: string): Color | null => {
  try {
    const color = chroma(hex);
    const [r, g, b] = color.rgb();
    const [h, s, l] = color.hsl();

    return {
      hex: color.hex(),
      rgb: { r, g, b },
      hsl: {
        h: isNaN(h) ? 0 : Math.round(h),
        s: Math.round((isNaN(s) ? 0 : s) * 100),
        l: Math.round(l * 100)
      }
    };
  } catch {
    return null;
  }
};

// Generate random color
export const generateRandomColor = (): Color => {
  const hex = chroma.random().hex();
  return hexToColor(hex)!;
};

// Generate palette with different harmony modes
export const generatePalette = (
    baseColor: string,
    count: number = 5,
    mode: 'analogous' | 'complementary' | 'triadic' | 'random' = 'analogous'
): Color[] => {
    try {
        const base = chroma(baseColor);
        const colors: Color[] = [];
        // Add small random variation to ensure different results each time
        const variation = () => (Math.random() - 0.5) * 10;

        switch (mode) {
            case 'analogous':
                for (let i = 0; i < count; i++) {
                    const hue = (base.get('hsl.h') + (i - Math.floor(count / 2)) * 30 + variation()) % 360;
                    const saturation = Math.min(1, Math.max(0, base.get('hsl.s') + (Math.random() - 0.5) * 0.1));
                    const lightness = Math.min(0.9, Math.max(0.1, base.get('hsl.l') + (Math.random() - 0.5) * 0.1));
                    const color = chroma.hsl(hue < 0 ? hue + 360 : hue, saturation, lightness);
                    colors.push(hexToColor(color.hex())!);
                }
                break;
            case 'complementary':
                colors.push(hexToColor(base.hex())!);
                for (let i = 1; i < count; i++) {
                    const lightness = 0.3 + (i / count) * 0.4 + (Math.random() - 0.5) * 0.1;
                    const hue = (base.get('hsl.h') + 180 + variation()) % 360;
                    const complementary = chroma.hsl(hue, base.get('hsl.s'), lightness);
                    colors.push(hexToColor(complementary.hex())!);
                }
                break;
            case 'triadic':
                for (let i = 0; i < count; i++) {
                    const hue = (base.get('hsl.h') + i * 120 + variation()) % 360;
                    const lightness = 0.3 + (i / count) * 0.4 + (Math.random() - 0.5) * 0.1;
                    const color = chroma.hsl(hue, base.get('hsl.s'), lightness);
                    colors.push(hexToColor(color.hex())!);
                }
                break;
            case 'random':
            default:
                for (let i = 0; i < count; i++) {
                    colors.push(generateRandomColor());
                }
        }

        return colors;
    } catch {
        return Array.from({ length: count }, () => generateRandomColor());
    }
};


// Get contrasting text color (black or white)
export const getContrastColor = (hex: string): string => {
  try {
    return chroma(hex).luminance() > 0.5 ? '#000000' : '#ffffff';
  } catch {
    return '#000000';
  }
};

// Create unique ID for palettes
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Create new palette object
export const createPalette = (colors: Color[], name?: string): Palette => {
  return {
    id: generateId(),
    name: name || `Palette ${new Date().toLocaleTimeString()}`,
    colors,
    createdAt: Date.now()
  };
};