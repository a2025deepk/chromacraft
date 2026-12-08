import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { ThemeItem } from '../types/theme';
import { ThemeCard } from './ThemeCard';
import type { ThemeWithPermissions } from './ThemeInspectorModal';

interface MyThemesViewProps {
  activeTheme: ThemeItem;
  savedThemes: ThemeWithPermissions[];
  publishedThemes: ThemeWithPermissions[];
  likedIds: Set<string>;
  savedIds: Set<string>;
  onResetDefault: () => void;
  onInspect: (theme: ThemeWithPermissions) => void;
  onApply: (theme: ThemeWithPermissions) => void;
  onToggleLike: (theme: ThemeWithPermissions) => void;
  onToggleSave: (theme: ThemeWithPermissions) => void;
  onGoToStudio: () => void;
  onGoToDiscover: () => void;
}

export const MyThemesView: React.FC<MyThemesViewProps> = ({
  activeTheme,
  savedThemes,
  publishedThemes,
  likedIds,
  savedIds,
  onResetDefault,
  onInspect,
  onApply,
  onToggleLike,
  onToggleSave,
  onGoToStudio,
  onGoToDiscover,
}) => {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 flex flex-col gap-12">
      {/* Active Theme Summary */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border theme-border theme-surface p-6"
        style={{ borderRadius: 'var(--app-radius)' }}
      >
        <div>
          <p className="text-xs font-medium theme-muted">
            Currently Active Theme · {activeTheme.mode === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
            {activeTheme.name}
          </h1>
          <p className="mt-1 text-sm theme-muted">
            Designed by {activeTheme.creator} · {activeTheme.font} · {activeTheme.radius} corners
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-1.5 border theme-border px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Default
          </button>
        </div>
      </div>

      {/* Saved / Bookmarked Themes */}
      <div>
        <div className="flex items-end justify-between border-b theme-border pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">Saved Collection</h2>
            <p className="mt-1 text-sm theme-muted">
              Bookmarked themes synced to your local library for instant switching.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums theme-muted">
            {savedThemes.length} saved
          </span>
        </div>

        {savedThemes.length === 0 ? (
          <div className="mt-6 border theme-border theme-surface p-10 text-center" style={{ borderRadius: 'var(--app-radius)' }}>
            <p className="font-display text-base font-semibold">No saved themes yet</p>
            <p className="mt-1 text-sm theme-muted">
              Bookmark any theme in the gallery to build your personal rotation.
            </p>
            <button
              type="button"
              onClick={onGoToDiscover}
              className="mt-4 theme-accent-bg px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              Browse Online Store
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedThemes.map((theme) => (
              <ThemeCard
                key={theme.id}
                theme={theme}
                isApplied={activeTheme.id === theme.id}
                isLiked={likedIds.has(theme.id)}
                isSaved={savedIds.has(theme.id)}
                onInspect={onInspect}
                onApply={onApply}
                onToggleLike={onToggleLike}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        )}
      </div>

      {/* Published By You */}
      <div>
        <div className="flex items-end justify-between border-b theme-border pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              Published Online by You
            </h2>
            <p className="mt-1 text-sm theme-muted">
              Custom themes you have published to the shared ChromaCraft catalog.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums theme-muted">
            {publishedThemes.length} published
          </span>
        </div>

        {publishedThemes.length === 0 ? (
          <div className="mt-6 border theme-border theme-surface p-10 text-center" style={{ borderRadius: 'var(--app-radius)' }}>
            <p className="font-display text-base font-semibold">Share your first theme online</p>
            <p className="mt-1 text-sm theme-muted">
              Build a custom palette and wallpaper in Theme Studio and publish it to the community.
            </p>
            <button
              type="button"
              onClick={onGoToStudio}
              className="mt-4 theme-accent-bg px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              Open Theme Studio
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedThemes.map((theme) => (
              <ThemeCard
                key={theme.id}
                theme={theme}
                isApplied={activeTheme.id === theme.id}
                isLiked={likedIds.has(theme.id)}
                isSaved={savedIds.has(theme.id)}
                onInspect={onInspect}
                onApply={onApply}
                onToggleLike={onToggleLike}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
