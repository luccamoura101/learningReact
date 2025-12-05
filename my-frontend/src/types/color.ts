export interface Color {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
}

export interface Palette {
  id: string;
  name: string;
  colors: Color[];
  createdAt: number;
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl';