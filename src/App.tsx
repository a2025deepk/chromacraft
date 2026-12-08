import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, RefreshCw, Search } from 'lucide-react';
import { DevicePreview } from './components/DevicePreview';
import { LivePlaygroundView } from './components/LivePlaygroundView';
import { MyThemesView } from './components/MyThemesView';
import { ThemeCard } from './components/ThemeCard';
import {
  ThemeInspectorModal,
  type ThemeWithPermissions,
} from './components/ThemeInspectorModal';
import { ThemeStudio } from './components/ThemeStudio';
import { TopBar, type AppView } from './components/TopBar';
import { DEFAULT_THEMES, STUDIO_DEFAULT_THEME } from './data/defaultThemes';
import type {
  FontPreset,
  RadiusPreset,
  ThemeCategory,
  ThemeItem,
  ThemeMode,
  ThemePalette,
} from './types/theme';
import { applyThemeToDocument } from './utils/themeUtils';

const STORAGE_ACTIVE_KEY = 'chromacraft_active_theme_v1';
const STORAGE_SAVED_KEY = 'chromacraft_saved_ids_v1';
const STORAGE_LIKED_KEY = 'chromacraft_liked_ids_v1';
const STORAGE_CREATOR_TOKEN = 'chromacraft_creator_token_v1';

const CATEGORY_TABS: ('All' | ThemeCategory)[] = [
  'All',
  'Minimal',
  'Architectural',
  'Dark Mode',
  'Nature',
  'Editorial',
];

function getOrCreateCreatorToken(): string {
  try {
    const existing = localStorage.getItem(STORAGE_CREATOR_TOKEN);
    if (existing && existing.length >= 12) return existing;
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const created = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(STORAGE_CREATOR_TOKEN, created);
    return created;
  } catch {
    return 'local-session-token';
  }
}

function readStoredIdSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((v) => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function readStoredActiveTheme(): ThemeItem {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (!raw) return STUDIO_DEFAULT_THEME;
    const parsed = JSON.parse(raw) as ThemeItem;
    if (parsed && parsed.palette && parsed.name) return parsed;
  } catch {
    // ignore storage errors
  }
  return STUDIO_DEFAULT_THEME;
}

export default function App() {
  const [view, setView] = useState<AppView>('discover');
  const [themes, setThemes] = useState<ThemeWithPermissions[]>(DEFAULT_THEMES);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTheme, setActiveTheme] = useState<ThemeItem>(() => readStoredActiveTheme());
  const [inspectedTheme, setInspectedTheme] = useState<ThemeWithPermissions | null>(null);
  const [studioSeedTheme, setStudioSeedTheme] = useState<ThemeItem | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ThemeCategory>('All');
  const [modeFilter, setModeFilter] = useState<'all' | ThemeMode>('all');
  const [sortBy, setSortBy] = useState<'trending' | 'downloads' | 'newest'>('trending');

  const [savedIds, setSavedIds] = useState<Set<string>>(() => readStoredIdSet(STORAGE_SAVED_KEY));
  const [likedIds, setLikedIds] = useState<Set<string>>(() => readStoredIdSet(STORAGE_LIKED_KEY));
  const [toast, setToast] = useState<string | null>(null);

  const creatorToken = useMemo(() => getOrCreateCreatorToken(), []);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Apply active theme variables and dark mode class to root document
  useEffect(() => {
    applyThemeToDocument(activeTheme);
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(activeTheme));
    } catch {
      // ignore quota errors
    }
  }, [activeTheme]);

  // Persist saved & liked sets locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(Array.from(savedIds)));
    } catch {
      // ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIKED_KEY, JSON.stringify(Array.from(likedIds)));
    } catch {
      // ignore
    }
  }, [likedIds]);

  const fetchThemes = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/api/themes', {
        headers: { 'x-creator-token': creatorToken },
      });
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }
      const data = await response.json();
      if (Array.isArray(data.themes)) {
        setThemes(data.themes);
      }
    } catch (err) {
      console.error('Could not load online themes:', err);
      setLoadError('Showing offline catalog — online theme sync could not be reached.');
    } finally {
      setLoading(false);
    }
  }, [creatorToken]);

  useEffect(() => {
    fetchThemes();
  }, [fetchThemes]);

  // Handle direct shared ?theme=<id> links
  useEffect(() => {
    if (themes.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get('theme');
    if (sharedId) {
      const match = themes.find((t) => t.id === sharedId);
      if (match) {
        setInspectedTheme(match);
      }
    }
  }, [themes]);

  const filteredThemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = [...themes];

    if (selectedCategory !== 'All') {
      list = list.filter((t) => t.category === selectedCategory);
    }
    if (modeFilter !== 'all') {
      list = list.filter((t) => t.mode === modeFilter);
    }
    if (q) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.tagline.toLowerCase().includes(q) ||
          t.creator.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'downloads') {
      list.sort((a, b) => b.downloads - a.downloads);
    } else if (sortBy === 'newest') {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      list.sort((a, b) => b.likes * 3 + b.downloads * 0.2 - (a.likes * 3 + a.downloads * 0.2));
    }

    return list;
  }, [themes, selectedCategory, modeFilter, searchQuery, sortBy]);

  const featuredTheme = useMemo(() => {
    return themes.find((t) => t.id === activeTheme.id) ?? themes[0] ?? STUDIO_DEFAULT_THEME;
  }, [themes, activeTheme.id]);

  const handleApplyTheme = async (theme: ThemeItem) => {
    setActiveTheme(theme);
    notify(`Applied "${theme.name}" live.`);

    if (theme.id === 'studio-draft') return;
    setThemes((prev) =>
      prev.map((t) => (t.id === theme.id ? { ...t, downloads: t.downloads + 1 } : t))
    );
    setInspectedTheme((curr) =>
      curr && curr.id === theme.id ? { ...curr, downloads: curr.downloads + 1 } : curr
    );

    try {
      await fetch(`/api/themes/${encodeURIComponent(theme.id)}/download`, {
        method: 'POST',
      });
    } catch {
      // non-blocking counter update
    }
  };

  const handleToggleLike = async (theme: ThemeItem) => {
    const alreadyLiked = likedIds.has(theme.id);
    const delta = alreadyLiked ? -1 : 1;

    setLikedIds((prev) => {
      const next = new Set(prev);
      if (alreadyLiked) next.delete(theme.id);
      else next.add(theme.id);
      return next;
    });

    setThemes((prev) =>
      prev.map((t) =>
        t.id === theme.id ? { ...t, likes: Math.max(0, t.likes + delta) } : t
      )
    );
    setInspectedTheme((curr) =>
      curr && curr.id === theme.id
        ? { ...curr, likes: Math.max(0, curr.likes + delta) }
        : curr
    );

    try {
      await fetch(`/api/themes/${encodeURIComponent(theme.id)}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: alreadyLiked ? 'unlike' : 'like' }),
      });
    } catch {
      // keep optimistic UI
    }
  };

  const handleToggleSave = (theme: ThemeItem) => {
    const alreadySaved = savedIds.has(theme.id);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (alreadySaved) next.delete(theme.id);
      else next.add(theme.id);
      return next;
    });
    notify(alreadySaved ? `Removed "${theme.name}" from Saved.` : `Saved "${theme.name}".`);
  };

  const handlePublishTheme = async (draft: {
    name: string;
    tagline: string;
    creator: string;
    category: ThemeCategory;
    mode: ThemeMode;
    wallpaper: string;
    palette: ThemePalette;
    radius: RadiusPreset;
    font: FontPreset;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/themes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, creatorToken }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.theme) {
        const published: ThemeWithPermissions = data.theme;
        setThemes((prev) => [published, ...prev]);
        setActiveTheme(published);
        setSavedIds((prev) => new Set(prev).add(published.id));
        setStudioSeedTheme(null);
        setView('discover');
        setSelectedCategory('All');
        setModeFilter('all');
        setSortBy('newest');
        notify(`Published "${published.name}" online and applied it live.`);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Publish failed:', err);
      return false;
    }
  };

  const handleDeleteTheme = async (theme: ThemeWithPermissions) => {
    try {
      const res = await fetch(`/api/themes/${encodeURIComponent(theme.id)}`, {
        method: 'DELETE',
        headers: { 'x-creator-token': creatorToken },
      });
      if (!res.ok) {
        notify('Could not delete theme.');
        return;
      }
      setThemes((prev) => prev.filter((t) => t.id !== theme.id));
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(theme.id);
        return next;
      });
      if (activeTheme.id === theme.id) {
        setActiveTheme(STUDIO_DEFAULT_THEME);
      }
      setInspectedTheme(null);
      notify(`Deleted "${theme.name}" from online catalog.`);
    } catch {
      notify('Delete failed — please try again.');
    }
  };

  const savedThemes = useMemo(
    () => themes.filter((t) => savedIds.has(t.id)),
    [themes, savedIds]
  );

  const publishedThemes = useMemo(
    () => themes.filter((t) => t.canDelete),
    [themes]
  );

  const totalDownloads = useMemo(
    () => themes.reduce((sum, t) => sum + t.downloads, 0),
    [themes]
  );

  return (
    <div className="min-h-screen flex flex-col theme-canvas">
      <TopBar
        activeView={view}
        onNavigate={(next) => {
          setView(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        savedCount={savedIds.size}
      />

      <main className="flex-1">
        {view === 'discover' && (
          <>
            {/* Section 1: Storefront Hero */}
            <section className="border-b theme-border">
              <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                  <div className="lg:col-span-7 flex flex-col justify-between gap-8">
                    <div>
                      <p className="text-xs font-medium theme-muted">
                        Online Theme Storefront · Mobile &amp; Web UI Packs
                      </p>
                      <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-balance max-w-xl">
                        Curated themes you can preview, customize, and publish online.
                      </h1>
                      <p className="mt-4 max-w-xl text-base theme-muted leading-relaxed">
                        Browse editorial color systems paired with fine-art wallpapers. Apply any
                        theme live across the workspace, export production CSS or JSON packs, or
                        design your own in Theme Studio.
                      </p>

                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <a
                          href="#catalog"
                          className="inline-flex items-center gap-2 theme-accent-bg px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-opacity hover:opacity-90"
                          style={{ borderRadius: 'var(--app-radius)' }}
                        >
                          Explore Themes
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setView('studio')}
                          className="border theme-border theme-surface px-5 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer hover:opacity-80"
                          style={{ borderRadius: 'var(--app-radius)' }}
                        >
                          Design Your Own
                        </button>
                      </div>
                    </div>

                    {/* Full-width quiet quantitative proof strip */}
                    <div className="grid grid-cols-3 gap-6 border-t theme-border pt-6 max-w-lg">
                      <div>
                        <p className="font-display text-2xl font-semibold tabular-nums">
                          {themes.length}
                        </p>
                        <p className="mt-0.5 text-xs theme-muted">Online Themes</p>
                      </div>
                      <div>
                        <p className="font-display text-2xl font-semibold tabular-nums">
                          {totalDownloads.toLocaleString()}
                        </p>
                        <p className="mt-0.5 text-xs theme-muted">Total Applies</p>
                      </div>
                      <div>
                        <p className="font-display text-2xl font-semibold truncate">
                          {activeTheme.name}
                        </p>
                        <p className="mt-0.5 text-xs theme-muted">Active Theme</p>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Focal Anchor: Live Device Preview */}
                  <div
                    className="lg:col-span-5 border theme-border theme-surface p-5 sm:p-6 flex flex-col justify-center"
                    style={{ borderRadius: 'var(--app-radius)' }}
                  >
                    <DevicePreview theme={featuredTheme} defaultDevice="phone" compact />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Online Theme Catalog */}
            <section id="catalog" className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
              <div className="flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                      Online Theme Gallery
                    </h2>
                    <p className="mt-1 text-sm theme-muted">
                      Click any theme to inspect tokens, switch mobile/desktop previews, or apply live.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="relative flex-1 sm:w-64">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 theme-muted"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search themes or creators..."
                        className="w-full border theme-border theme-surface py-2 pl-9 pr-3 text-sm focus:outline-2 focus:outline-blue-600"
                        style={{ borderRadius: 'var(--app-radius)' }}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={fetchThemes}
                      aria-label="Refresh online themes"
                      className="inline-flex h-10 w-10 items-center justify-center border theme-border theme-surface cursor-pointer hover:opacity-80 shrink-0"
                      style={{ borderRadius: 'var(--app-radius)' }}
                    >
                      <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Filter Controls Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-y theme-border py-3.5">
                  <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
                    {CATEGORY_TABS.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            active
                              ? 'theme-accent-bg font-semibold'
                              : 'theme-muted hover:opacity-100'
                          }`}
                          style={{ borderRadius: 'var(--app-radius)' }}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="inline-flex items-center gap-1 p-1 rounded-lg theme-surface-subtle border theme-border">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'light', label: 'Light' },
                          { id: 'dark', label: 'Dark' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setModeFilter(opt.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                            modeFilter === opt.id
                              ? 'theme-surface shadow-xs font-semibold'
                              : 'theme-muted'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <select
                      aria-label="Sort themes"
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as 'trending' | 'downloads' | 'newest')
                      }
                      className="border theme-border theme-surface px-3 py-1.5 text-xs font-medium cursor-pointer focus:outline-2 focus:outline-blue-600"
                      style={{ borderRadius: 'var(--app-radius)' }}
                    >
                      <option value="trending">Trending</option>
                      <option value="downloads">Most Applied</option>
                      <option value="newest">Newest</option>
                    </select>
                  </div>
                </div>

                {loadError && (
                  <p className="text-xs text-amber-700 dark:text-amber-400">{loadError}</p>
                )}

                {/* 3-Column Storefront Grid */}
                {filteredThemes.length === 0 ? (
                  <div
                    className="border theme-border theme-surface p-12 text-center"
                    style={{ borderRadius: 'var(--app-radius)' }}
                  >
                    <p className="font-display text-lg font-semibold">No matching themes found</p>
                    <p className="mt-1 text-sm theme-muted">
                      Try clearing your filters or create a brand new theme in Theme Studio.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                        setModeFilter('all');
                      }}
                      className="mt-4 border theme-border px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-80"
                      style={{ borderRadius: 'var(--app-radius)' }}
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                    {filteredThemes.map((theme) => (
                      <ThemeCard
                        key={theme.id}
                        theme={theme}
                        isApplied={activeTheme.id === theme.id}
                        isLiked={likedIds.has(theme.id)}
                        isSaved={savedIds.has(theme.id)}
                        onInspect={(t) => setInspectedTheme(t)}
                        onApply={handleApplyTheme}
                        onToggleLike={handleToggleLike}
                        onToggleSave={handleToggleSave}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {view === 'studio' && (
          <ThemeStudio
            initialTheme={studioSeedTheme}
            onPublish={handlePublishTheme}
            onApplyPreview={(draft) => {
              setActiveTheme(draft);
              notify(`Testing "${draft.name}" live on this app.`);
            }}
          />
        )}

        {view === 'saved' && (
          <MyThemesView
            activeTheme={activeTheme}
            savedThemes={savedThemes}
            publishedThemes={publishedThemes}
            likedIds={likedIds}
            savedIds={savedIds}
            onResetDefault={() => {
              setActiveTheme(STUDIO_DEFAULT_THEME);
              notify('Restored Alpine Mist default theme.');
            }}
            onInspect={(t) => setInspectedTheme(t)}
            onApply={handleApplyTheme}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onGoToStudio={() => setView('studio')}
            onGoToDiscover={() => setView('discover')}
          />
        )}

        {view === 'preview' && (
          <LivePlaygroundView
            themes={themes}
            activeTheme={activeTheme}
            onApply={handleApplyTheme}
            onNotify={notify}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-16 border-t theme-border theme-surface">
        <div className="mx-auto flex max-w-[1200px] flex-col sm:flex-row items-center justify-between gap-4 px-5 py-6 sm:px-8 text-xs theme-muted">
          <span>ChromaCraft · Online Theme Studio &amp; Storefront</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setView('discover')}
              className="hover:underline cursor-pointer"
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => setView('studio')}
              className="hover:underline cursor-pointer"
            >
              Theme Studio
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTheme(STUDIO_DEFAULT_THEME);
                notify('Restored default light theme.');
              }}
              className="hover:underline cursor-pointer"
            >
              Reset Theme
            </button>
          </div>
        </div>
      </footer>

      {/* Theme Detail Inspector */}
      <ThemeInspectorModal
        theme={inspectedTheme}
        isApplied={Boolean(inspectedTheme && activeTheme.id === inspectedTheme.id)}
        isLiked={Boolean(inspectedTheme && likedIds.has(inspectedTheme.id))}
        isSaved={Boolean(inspectedTheme && savedIds.has(inspectedTheme.id))}
        onClose={() => {
          setInspectedTheme(null);
          const url = new URL(window.location.href);
          if (url.searchParams.has('theme')) {
            url.searchParams.delete('theme');
            window.history.replaceState({}, '', url.toString());
          }
        }}
        onApply={handleApplyTheme}
        onToggleLike={handleToggleLike}
        onToggleSave={handleToggleSave}
        onRemixInStudio={(t) => {
          setStudioSeedTheme(t);
          setView('studio');
        }}
        onDelete={handleDeleteTheme}
        onNotify={notify}
      />

      {/* Quiet Floating Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 border theme-border theme-surface px-4 py-2.5 text-xs font-medium shadow-lg"
          style={{ borderRadius: 'var(--app-radius)' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
