import React, { useState } from 'react';
import { GRADIENT_MAP } from '../data/defaultThemes';
import type { ThemePalette } from '../types/theme';

interface ThemeArtworkProps {
  wallpaper: string;
  title: string;
  palette: ThemePalette;
  className?: string;
}

export const ThemeArtwork: React.FC<ThemeArtworkProps> = ({
  wallpaper,
  title,
  palette,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const isGradient = wallpaper.startsWith('gradient:') || imgFailed;
  const gradientBg =
    GRADIENT_MAP[wallpaper] ||
    `radial-gradient(circle at 22% 24%, ${palette.accent}33 0%, ${palette.canvas} 55%, ${palette.surface} 100%)`;

  if (isGradient) {
    return (
      <div
        className={`relative h-full w-full overflow-hidden ${className}`}
        style={{ background: gradientBg }}
        role="img"
        aria-label={`${title} theme wallpaper artwork`}
      >
        {/* Architectural SVG grid pattern */}
        <svg
          className="absolute inset-0 h-full w-full opacity-35"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id={`grid-${title.replace(/\s+/g, '')}`} width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke={palette.ink}
                strokeOpacity="0.14"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#grid-${title.replace(/\s+/g, '')})`} />
          <circle
            cx="78%"
            cy="26%"
            r="68"
            fill={palette.accent}
            fillOpacity="0.16"
          />
          <circle
            cx="24%"
            cy="74%"
            r="96"
            fill={palette.ink}
            fillOpacity="0.06"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{ backgroundColor: palette.canvas }}
    >
      <img
        src={wallpaper}
        alt={`${title} editorial theme wallpaper`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
};
