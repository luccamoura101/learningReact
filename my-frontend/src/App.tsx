import { useState, useEffect, useCallback } from 'react';
import type { Color, Palette, ColorFormat } from './types/color';
import {
  generatePalette,
  generateRandomColor,
  isValidHex,
  createPalette,
  savePalettes,
  loadPalettes
} from './utils';
import { ColorCard } from './components/ColorCards';
import './App.css';

type HarmonyMode = 'analogous' | 'complementary' | 'triadic' | 'random';

function App() {
  const [baseColor, setBaseColor] = useState('#3498db');
  const [inputValue, setInputValue] = useState('#3498db');
  const [inputError, setInputError] = useState<string | null>(null);
  const [colors, setColors] = useState<Color[]>([]);
  const [savedPalettes, setSavedPalettes] = useState<Palette[]>([]);
  const [colorCount, setColorCount] = useState(5);
  const [harmonyMode, setHarmonyMode] = useState<HarmonyMode>('analogous');
  const [format, setFormat] = useState<ColorFormat>('hex');
  const [isGenerating, setIsGenerating] = useState(false);

  // Load saved palettes on mount
  useEffect(() => {
    const loaded = loadPalettes();
    setSavedPalettes(loaded);
  }, []);

  // Generate initial palette
  useEffect(() => {
    handleGenerate();
  }, []);

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setInputError(null);

    // Add # if missing
    const normalized = value.startsWith('#') ? value : `#${value}`;

    if (normalized.length >= 4 && isValidHex(normalized)) {
      setBaseColor(normalized);
    } else if (value.length > 0 && !isValidHex(normalized)) {
      setInputError('Invalid hex color');
    }
  };

    const handleGenerate = useCallback(() => {
        setIsGenerating(true);

        // Use requestAnimationFrame for smoother updates
        requestAnimationFrame(() => {
            try {
                // Force new palette by adding randomness to same base color
                const newColors = generatePalette(baseColor, colorCount, harmonyMode);
                // Create a new array reference to ensure React detects the change
                setColors([...newColors]);
            } catch {
                setColors(Array.from({ length: colorCount }, () => generateRandomColor()));
            }
            setIsGenerating(false);
        });
    }, [baseColor, colorCount, harmonyMode]);

  const handleRandomBase = () => {
    const random = generateRandomColor();
    setBaseColor(random.hex);
    setInputValue(random.hex);
    setInputError(null);
  };

  const handleSavePalette = () => {
    if (colors.length === 0) return;

    const newPalette = createPalette([...colors]);
    const updated = [newPalette, ...savedPalettes];
    setSavedPalettes(updated);

    if (!savePalettes(updated)) {
      alert('Failed to save palette to storage');
    }
  };

  const handleDeletePalette = (id: string) => {
    const updated = savedPalettes.filter(p => p.id !== id);
    setSavedPalettes(updated);
    savePalettes(updated);
  };

  const handleLoadPalette = (palette: Palette) => {
    setColors([...palette.colors]);
    if (palette.colors.length > 0) {
      setBaseColor(palette.colors[0].hex);
      setInputValue(palette.colors[0].hex);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Color Palette Generator</h1>
      </header>

      <main className="main">
        <section className="controls">
          <div className="control-group">
            <label>Base Color</label>
            <div className="input-row">
              <input
                type="color"
                value={baseColor}
                onChange={(e) => {
                  setBaseColor(e.target.value);
                  setInputValue(e.target.value);
                  setInputError(null);
                }}
              />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="#3498db"
                className={inputError ? 'error' : ''}
              />
              <button onClick={handleRandomBase}>🎲 Random</button>
            </div>
            {inputError && <span className="error-message">{inputError}</span>}
          </div>

          <div className="control-group">
            <label>Harmony Mode</label>
            <select
              value={harmonyMode}
              onChange={(e) => setHarmonyMode(e.target.value as HarmonyMode)}
            >
              <option value="analogous">Analogous</option>
              <option value="complementary">Complementary</option>
              <option value="triadic">Triadic</option>
              <option value="random">Random</option>
            </select>
          </div>

          <div className="control-group">
            <label>Colors: {colorCount}</label>
            <input
              type="range"
              min="2"
              max="10"
              value={colorCount}
              onChange={(e) => setColorCount(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ColorFormat)}
            >
              <option value="hex">HEX</option>
              <option value="rgb">RGB</option>
              <option value="hsl">HSL</option>
            </select>
          </div>

          <div className="button-row">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="primary"
            >
              {isGenerating ? 'Generating...' : '✨ Generate'}
            </button>
            <button onClick={handleSavePalette} disabled={colors.length === 0}>
              💾 Save Palette
            </button>
          </div>
        </section>

        <section className="palette-display">
          {colors.length === 0 ? (
            <div className="empty-state">
              Click "Generate" to create a color palette
            </div>
          ) : (
            <div className="color-grid">
              {colors.map((color, index) => (
                <ColorCard key={`${color.hex}-${index}`} color={color} format={format} />
              ))}
            </div>
          )}
        </section>

        {savedPalettes.length > 0 && (
          <section className="saved-palettes">
            <h2>Saved Palettes</h2>
            <div className="palettes-list">
              {savedPalettes.map((palette) => (
                <div key={palette.id} className="saved-palette">
                  <div className="palette-preview">
                    {palette.colors.map((color, i) => (
                      <div
                        key={i}
                        style={{ backgroundColor: color.hex, flex: 1, height: '40px' }}
                      />
                    ))}
                  </div>
                  <div className="palette-actions">
                    <button onClick={() => handleLoadPalette(palette)}>Load</button>
                    <button onClick={() => handleDeletePalette(palette.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;