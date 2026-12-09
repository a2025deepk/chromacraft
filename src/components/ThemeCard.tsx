import React from 'react';
import { Bookmark, Check, Download, Heart } from 'lucide-react';
import { RADIUS_PX } from '../data/defaultThemes';
import type { ThemeItem } from '../types/theme';
import { formatCompactCount, getContrastingForeground } from '../utils/themeUtils';
import { ThemeArtwork } from './ThemeArtwork';

interface ThemeCardProps {
  theme: ThemeItem;
  isApplied: boolean;
  isLiked: boolean;
  isSaved: boolean;
  onInspect: (theme: ThemeItem) => void;
  onApply: (theme: ThemeItem) => void;
  onDownload: (theme: ThemeItem) => void;
  onToggleLike: (theme: ThemeItem) => void;
  onToggleSave: (theme: ThemeItem) => void;
}

export const ThemeCard: React.FC<ThemeCardProps> = ({
  theme,
  isApplied,
  isLiked,
  isSaved,
  onInspect,
  onApply,
  onDownload,
  onToggleLike,
  onToggleSave,
}) => {
  const accentFg = getContrastingForeground(theme.palette.accent);
  const previewRadius = RADIUS_PX[theme.radius];

  return (
    <article
      className="group flex flex-col overflow-hidden border theme-border theme-surface transition-transform duration-200 ease-out hover:-translate-y-0.5"
      style={{ borderRadius: 'var(--app-radius)' }}
    >
      {/* 4:3 Editorial Wallpaper Artwork + Mini Theme Specimen */}
      <button
        type="button"
        onClick={() => onInspect(theme)}
        className="relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
        aria-label={`Inspect ${theme.name} theme`}
      >
        <ThemeArtwork
          wallpaper={theme.wallpaper}
          title={theme.name}
          palette={theme.palette}
        />

        {/* Measured scrim for crisp contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

        {/* Mini Theme UI Specimen inside artwork */}
        <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0 text-white">
            <p
              className="text-xs font-medium text-white/80 tabular-nums"
              style={{ fontFamily: `'${theme.font}', sans-serif` }}
            >
              09:41 · {theme.font}
            </p>
            <div className="mt-2 flex items-center gap-1.5" aria-label="Theme color swatches">
              {[
                theme.palette.canvas,
                theme.palette.surface,
                theme.palette.ink,
                theme.palette.accent,
              ].map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  className="h-4 w-4 border border-white/35 shadow-xs"
                  style={{ backgroundColor: hex, borderRadius: previewRadius }}
                />
              ))}
            </div>
          </div>

          <span
            className="px-2.5 py-1 text-[11px] font-semibold shadow-xs whitespace-nowrap shrink-0"
            style={{
              backgroundColor: theme.palette.accent,
              color: accentFg,
              borderRadius: previewRadius,
            }}
          >
            Preview
          </span>
        </div>
      </button>

      {/* Clean Unboxed Card Metadata & Actions */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs theme-muted">
            <div className="flex items-center gap-1.5 truncate">
              {!theme.isOfficial && (
                <>
                  <span className="font-semibold" style={{ color: 'var(--app-ink)' }}>
                    Published
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{theme.category}</span>
              <span aria-hidden="true">·</span>
              <span>{theme.mode === 'dark' ? 'Dark' : 'Light'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatCompactCount(theme.downloads)} downloads</span>
            </div>

            {isApplied && (
              <span className="text-xs font-semibold whitespace-nowrap shrink-0" style={{ color: 'var(--app-ink)' }}>
                Active
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onInspect(theme)}
            className="mt-1.5 block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <h3 className="font-display text-base font-semibold tracking-tight leading-snug hover:underline">
              {theme.name}
            </h3>
          </button>

          <p className="mt-1 line-clamp-2 text-sm theme-muted leading-relaxed">
            {theme.tagline}
          </p>
          <p className="mt-2 text-[11px] theme-muted">
            .itz pack · Wallpaper · Lock · Icons · Font
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t theme-border pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs theme-muted truncate">by {theme.creator}</span>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onToggleLike(theme)}
                aria-label={isLiked ? `Unlike ${theme.name}` : `Like ${theme.name}`}
                className={`inline-flex h-8 items-center gap-1 px-2 text-xs font-medium tabular-nums transition-colors cursor-pointer rounded-md hover:opacity-80 ${
                  isLiked ? 'text-rose-600 dark:text-rose-400' : 'theme-muted'
                }`}
              >
                <Heart
                  className="h-3.5 w-3.5"
                  fill={isLiked ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{theme.likes}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(theme)}
                aria-label={isSaved ? `Remove ${theme.name} from saved` : `Save ${theme.name}`}
                className={`inline-flex h-8 w-8 items-center justify-center transition-colors cursor-pointer rounded-md hover:opacity-80 ${
                  isSaved ? 'theme-accent-text' : 'theme-muted'
                }`}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  fill={isSaved ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onDownload(theme)}
              className="inline-flex h-9 items-center justify-center gap-1.5 border theme-border theme-surface px-3 text-xs font-semibold whitespace-nowrap cursor-pointer transition-opacity duration-150 hover:opacity-80"
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .itz
            </button>

            <button
              type="button"
              onClick={() => onApply(theme)}
              className={`inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap cursor-pointer transition-opacity duration-150 ${
                isApplied
                  ? 'theme-surface-subtle border theme-border'
                  : 'theme-accent-bg hover:opacity-90'
              }`}
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              {isApplied && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              {isApplied ? 'Installed' : 'Install All'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
