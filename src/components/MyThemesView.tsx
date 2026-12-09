import React, { useRef, useState } from 'react';
import { Download, FolderOpen, RotateCcw } from 'lucide-react';
import type { ThemeItem } from '../types/theme';
import { ThemeCard } from './ThemeCard';
import type { ThemeWithPermissions } from './ThemeInspectorModal';

interface MyThemesViewProps {
  activeTheme: ThemeItem;
  allOnlineThemes: ThemeWithPermissions[];
  communityThemes: ThemeWithPermissions[];
  savedThemes: ThemeWithPermissions[];
  likedIds: Set<string>;
  savedIds: Set<string>;
  onResetDefault: () => void;
  onInspect: (theme: ThemeWithPermissions) => void;
  onApply: (theme: ThemeWithPermissions) => void;
  onDownload: (theme: ThemeItem) => void;
  onImportItzFile: (file: File) => void;
  onToggleLike: (theme: ThemeWithPermissions) => void;
  onToggleSave: (theme: ThemeWithPermissions) => void;
  onGoToStudio: () => void;
}

export const MyThemesView: React.FC<MyThemesViewProps> = ({
  activeTheme,
  allOnlineThemes,
  communityThemes,
  savedThemes,
  likedIds,
  savedIds,
  onResetDefault,
  onInspect,
  onApply,
  onDownload,
  onImportItzFile,
  onToggleLike,
  onToggleSave,
  onGoToStudio,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<'community' | 'all' | 'bookmarks'>('community');

  const visibleThemes =
    tab === 'community'
      ? communityThemes
      : tab === 'bookmarks'
        ? savedThemes
        : allOnlineThemes;

  return (
    <section className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 flex flex-col gap-10">
      {/* Active Installed Theme Summary */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border theme-border theme-surface p-6"
        style={{ borderRadius: 'var(--app-radius)' }}
      >
        <div>
          <p className="text-xs font-medium theme-muted">
            Installed Theme · Wallpaper · Lock · Icons · Font
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
            {activeTheme.name}
          </h1>
          <p className="mt-1 text-sm theme-muted">
            Designed by {activeTheme.creator} · {activeTheme.font} ·{' '}
            {activeTheme.iconStyle ?? 'tinted'} icons
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".itz,.zip"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportItzFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border theme-border px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Install .itz File
          </button>
          <button
            type="button"
            onClick={() => onApply(activeTheme)}
            className="inline-flex items-center gap-1.5 theme-accent-bg px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            Apply All
          </button>
          <button
            type="button"
            onClick={() => onDownload(activeTheme)}
            className="inline-flex items-center gap-1.5 border theme-border px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <Download className="h-3.5 w-3.5" />
            Download .itz
          </button>
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-1.5 border theme-border px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Online Published Catalog Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b theme-border pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              Online Published Catalog
            </h2>
            <p className="mt-1 text-sm theme-muted">
              Every published theme is publicly available for anyone opening this link to preview
              and download as a ready-to-install .itz package.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg theme-surface-subtle border theme-border shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setTab('community')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                tab === 'community' ? 'theme-surface shadow-xs font-semibold' : 'theme-muted'
              }`}
            >
              Community ({communityThemes.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                tab === 'all' ? 'theme-surface shadow-xs font-semibold' : 'theme-muted'
              }`}
            >
              All Online ({allOnlineThemes.length})
            </button>
            {savedThemes.length > 0 && (
              <button
                type="button"
                onClick={() => setTab('bookmarks')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                  tab === 'bookmarks' ? 'theme-surface shadow-xs font-semibold' : 'theme-muted'
                }`}
              >
                Bookmarked ({savedThemes.length})
              </button>
            )}
          </div>
        </div>

        {visibleThemes.length === 0 ? (
          <div
            className="mt-6 border theme-border theme-surface p-10 text-center"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <p className="font-display text-base font-semibold">Publish a new theme online</p>
            <p className="mt-1 text-sm theme-muted">
              Create your custom theme in Theme Studio to make its .itz file downloadable by
              everyone.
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
            {visibleThemes.map((theme) => (
              <ThemeCard
                key={theme.id}
                theme={theme}
                isApplied={activeTheme.id === theme.id}
                isLiked={likedIds.has(theme.id)}
                isSaved={savedIds.has(theme.id)}
                onInspect={onInspect}
                onApply={onApply}
                onDownload={onDownload}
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
