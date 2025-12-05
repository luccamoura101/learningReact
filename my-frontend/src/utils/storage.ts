import type { Palette } from '../types/color';

const STORAGE_KEY = 'color-palettes';

export const savePalettes = (palettes: Palette[]): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(palettes));
    return true;
  } catch (error) {
    console.error('Failed to save palettes:', error);
    return false;
  }
};

export const loadPalettes = (): Palette[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const palettes = JSON.parse(stored);
    return Array.isArray(palettes) ? palettes : [];
  } catch (error) {
    console.error('Failed to load palettes:', error);
    return [];
  }
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback for older browsers or non-HTTPS
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    return true;
  } catch (error) {
    console.error('Failed to copy:', error);
    return false;
  }
};