import React, { useState } from 'react';
            import type { Color, ColorFormat } from '../types/color';
            import { getContrastColor } from '../utils/colorUtils';
            import { copyToClipboard } from '../utils/storage';

            interface ColorCardProps {
              color: Color;
              format: ColorFormat;
            }

            export const ColorCard: React.FC<ColorCardProps> = ({ color, format }) => {
              const [copied, setCopied] = useState(false);

              const getDisplayValue = (): string => {
                switch (format) {
                  case 'rgb':
                    return `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`;
                  case 'hsl':
                    return `hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)`;
                  case 'hex':
                  default:
                    return color.hex;
                }
              };

              const handleCopy = async () => {
                const success = await copyToClipboard(getDisplayValue());
                if (success) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }
              };

              const textColor = getContrastColor(color.hex);

              return (
                <div
                  onClick={handleCopy}
                  style={{
                    backgroundColor: color.hex,
                    color: textColor,
                    padding: '2rem 1rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'transform 0.2s',
                    minWidth: '120px',
                    flex: 1
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                >
                  <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                    {copied ? '✓ Copied!' : getDisplayValue()}
                  </div>
                  <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', opacity: 0.8 }}>
                    Click to copy
                  </div>
                </div>
              );
            };