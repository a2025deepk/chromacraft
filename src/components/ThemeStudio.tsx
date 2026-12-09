import React, { useEffect, useState } from 'react';
import { Check, Download, Globe, RotateCcw, Send } from 'lucide-react';
import { WALLPAPER_OPTIONS } from '../data/defaultThemes';
import type {
  FontPreset,
  IconStyle,
  LockStyle,
  RadiusPreset,
  ThemeCategory,
  ThemeItem,
  ThemeMode,
  ThemePalette,
} from '../types/theme';
import { getContrastRatio } from '../utils/themeUtils';
import { DevicePreview } from './DevicePreview';

const CATEGORIES: ThemeCategory[] = [
  'Minimal',
  'Editorial',
  'Dark Mode',
  'Nature',
  'Architectural',
];

const FONTS: FontPreset[] = [
  'Bricolage Grotesque',
  'Plus Jakarta Sans',
  'Fraunces',
  'Outfit',
  'DM Sans',
];

const RADII: { id: RadiusPreset; label: string }[] = [
  { id: 'sharp', label: 'Sharp (6px)' },
  { id: 'balanced', label: 'Balanced (12px)' },
  { id: 'soft', label: 'Soft (20px)' },
];

const MODE_PRESETS: Record<ThemeMode, ThemePalette> = {
  light: {
    canvas: '#f5f6f8',
    surface: '#ffffff',
    ink: '#111318',
    muted: '#5c6370',
    accent: '#2563eb',
  },
  dark: {
    canvas: '#0d1016',
    surface: '#161b24',
    ink: '#f3f4f6',
    muted: '#9ca3af',
    accent: '#38bdf8',
  },
};

interface ThemeStudioProps {
  initialTheme?: ThemeItem | null;
  onPublish: (draft: {
    name: string;
    tagline: string;
    creator: string;
    category: ThemeCategory;
    mode: ThemeMode;
    wallpaper: string;
    palette: ThemePalette;
    radius: RadiusPreset;
    font: FontPreset;
    iconStyle: IconStyle;
    lockStyle: LockStyle;
  }) => Promise<boolean>;
  onApplyPreview: (draftTheme: ThemeItem) => void;
  onDownloadDraft: (draftTheme: ThemeItem) => void;
}

export const ThemeStudio: React.FC<ThemeStudioProps> = ({
  initialTheme,
  onPublish,
  onApplyPreview,
  onDownloadDraft,
}) => {
  const [name, setName] = useState(initialTheme ? `${initialTheme.name} Remix` : 'Monsoon Slate');
  const [tagline, setTagline] = useState(
    initialTheme
      ? initialTheme.tagline
      : 'Balanced studio palette designed for effortless daylight and evening focus.'
  );
  const [creator, setCreator] = useState('');
  const [category, setCategory] = useState<ThemeCategory>(initialTheme?.category ?? 'Minimal');
  const [mode, setMode] = useState<ThemeMode>(initialTheme?.mode ?? 'light');
  const [wallpaper, setWallpaper] = useState<string>(
    initialTheme?.wallpaper ?? WALLPAPER_OPTIONS[0].value
  );
  const [palette, setPalette] = useState<ThemePalette>(
    initialTheme?.palette ?? MODE_PRESETS.light
  );
  const [radius, setRadius] = useState<RadiusPreset>(initialTheme?.radius ?? 'balanced');
  const [font, setFont] = useState<FontPreset>(initialTheme?.font ?? 'Bricolage Grotesque');
  const [iconStyle, setIconStyle] = useState<IconStyle>(initialTheme?.iconStyle ?? 'tinted');
  const [lockStyle, setLockStyle] = useState<LockStyle>(initialTheme?.lockStyle ?? 'editorial');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!initialTheme) return;
    setName(`${initialTheme.name} Remix`.slice(0, 48));
    setTagline(initialTheme.tagline);
    setCategory(initialTheme.category);
    setMode(initialTheme.mode);
    setWallpaper(initialTheme.wallpaper);
    setPalette(initialTheme.palette);
    setRadius(initialTheme.radius);
    setFont(initialTheme.font);
    setIconStyle(initialTheme.iconStyle ?? 'tinted');
    setLockStyle(initialTheme.lockStyle ?? 'editorial');
  }, [initialTheme]);

  const draftTheme: ThemeItem = {
    id:
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'custom-theme',
    name: name.trim() || 'Untitled Theme',
    tagline: tagline.trim() || 'Custom user theme draft.',
    creator: creator.trim() || 'You',
    category,
    mode,
    wallpaper,
    palette,
    radius,
    font,
    iconStyle,
    lockStyle,
    likes: 1,
    downloads: 1,
    createdAt: new Date().toISOString(),
  };

  const contrast = getContrastRatio(palette.surface, palette.ink);
  const contrastPass = contrast >= 4.5;

  const handleModeSwitch = (nextMode: ThemeMode) => {
    setMode(nextMode);
    setPalette((prev) => ({
      ...MODE_PRESETS[nextMode],
      accent: prev.accent,
    }));
  };

  const updateColor = (key: keyof ThemePalette, value: string) => {
    setPalette((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setName('Monsoon Slate');
    setTagline('Balanced studio palette designed for effortless daylight and evening focus.');
    setCategory('Minimal');
    setMode('light');
    setWallpaper(WALLPAPER_OPTIONS[0].value);
    setPalette(MODE_PRESETS.light);
    setRadius('balanced');
    setFont('Bricolage Grotesque');
    setIconStyle('tinted');
    setLockStyle('editorial');
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter a theme name (at least 2 characters).');
      return;
    }
    if (tagline.trim().length < 4) {
      setErrorMsg('Please add a short description for your theme.');
      return;
    }
    if (creator.trim().length < 2) {
      setErrorMsg('Please enter your creator name so others can credit your theme.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await onPublish({
        name: name.trim(),
        tagline: tagline.trim(),
        creator: creator.trim(),
        category,
        mode,
        wallpaper,
        palette,
        radius,
        font,
        iconStyle,
        lockStyle,
      });
      if (!ok) {
        setErrorMsg('Could not publish theme right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b theme-border pb-6">
        <div>
          <p className="text-xs font-medium theme-muted">Custom Theme Builder · Live Cloud Publishing</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
            Theme Studio
          </h1>
          <p className="mt-2 max-w-2xl text-sm theme-muted leading-relaxed">
            Craft your palette, pair curated wallpaper artwork and typography, preview across
            mobile and desktop, and publish directly to the online gallery.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto border theme-border px-3.5 py-2 text-xs font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
          style={{ borderRadius: 'var(--app-radius)' }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Draft
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editor Controls */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-8">
          {/* 01. Identity */}
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-lg font-semibold">01. Theme Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium theme-muted">Theme Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={48}
                  placeholder="e.g. Velvet Midnight"
                  className="border theme-border theme-surface px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-blue-600"
                  style={{ borderRadius: 'var(--app-radius)' }}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium theme-muted">Creator Name</span>
                <input
                  type="text"
                  value={creator}
                  onChange={(e) => setCreator(e.target.value)}
                  maxLength={40}
                  placeholder="Your name or studio"
                  className="border theme-border theme-surface px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-blue-600"
                  style={{ borderRadius: 'var(--app-radius)' }}
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium theme-muted">Short Description</span>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                maxLength={140}
                placeholder="Describe the mood, readability, and ideal setting..."
                className="border theme-border theme-surface px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-blue-600"
                style={{ borderRadius: 'var(--app-radius)' }}
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium theme-muted">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ThemeCategory)}
                  className="border theme-border theme-surface px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-blue-600"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium theme-muted">Appearance Mode</span>
                <div className="grid grid-cols-2 gap-1 p-1 border theme-border theme-surface-subtle rounded-lg">
                  {(['light', 'dark'] as ThemeMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleModeSwitch(m)}
                      className={`py-1.5 text-xs font-semibold capitalize rounded-md transition-colors cursor-pointer ${
                        mode === m ? 'theme-surface shadow-xs' : 'theme-muted'
                      }`}
                    >
                      {m} Mode
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 02. Wallpaper Artwork */}
          <div className="border-t theme-border pt-7 flex flex-col gap-4">
            <h2 className="font-display text-lg font-semibold">02. Wallpaper Artwork</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {WALLPAPER_OPTIONS.map((wp) => {
                const selected = wallpaper === wp.value;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => setWallpaper(wp.value)}
                    className={`group relative overflow-hidden border text-left cursor-pointer transition-all ${
                      selected
                        ? 'ring-2 ring-blue-600 border-transparent'
                        : 'theme-border hover:opacity-90'
                    }`}
                    style={{ borderRadius: 'var(--app-radius)' }}
                  >
                    <div
                      className="aspect-[4/3] w-full overflow-hidden"
                      style={{ background: wp.previewGradient }}
                    >
                      {wp.kind === 'image' && (
                        <img
                          src={wp.value}
                          alt={wp.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between px-2.5 py-2 theme-surface">
                      <span className="text-[11px] font-medium truncate">{wp.label}</span>
                      {selected && <Check className="h-3.5 w-3.5 theme-accent-text shrink-0" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 03. Palette Colors */}
          <div className="border-t theme-border pt-7 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold">03. Color System</h2>
              <span
                className={`text-xs font-mono tabular-nums ${
                  contrastPass ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                Contrast {contrast.toFixed(1)}:1 · {contrastPass ? 'WCAG AA Pass' : 'Low Contrast'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(
                [
                  { key: 'canvas', label: 'Canvas' },
                  { key: 'surface', label: 'Surface' },
                  { key: 'ink', label: 'Text' },
                  { key: 'muted', label: 'Muted' },
                  { key: 'accent', label: 'Accent' },
                ] as { key: keyof ThemePalette; label: string }[]
              ).map(({ key, label }) => (
                <label
                  key={key}
                  className="flex flex-col gap-2 border theme-border theme-surface p-3 cursor-pointer"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <span className="text-xs font-medium theme-muted">{label}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={palette[key]}
                      onChange={(e) => updateColor(key, e.target.value)}
                      className="h-7 w-7 shrink-0 cursor-pointer rounded-sm border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-xs uppercase">{palette[key]}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* 04. Typography & Geometry */}
          <div className="border-t theme-border pt-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2.5">
              <h2 className="font-display text-base font-semibold">04. Display Font</h2>
              <div className="flex flex-col gap-1.5">
                {FONTS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFont(f)}
                    className={`flex items-center justify-between border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                      font === f
                        ? 'theme-accent-bg border-transparent font-semibold'
                        : 'theme-border theme-surface hover:opacity-85'
                    }`}
                    style={{
                      borderRadius: 'var(--app-radius)',
                      fontFamily: `'${f}', sans-serif`,
                    }}
                  >
                    <span>{f}</span>
                    {font === f && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h2 className="font-display text-base font-semibold">05. Corner Geometry</h2>
              <div className="flex flex-col gap-1.5">
                {RADII.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRadius(r.id)}
                    className={`flex items-center justify-between border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                      radius === r.id
                        ? 'theme-accent-bg border-transparent font-semibold'
                        : 'theme-border theme-surface hover:opacity-85'
                    }`}
                    style={{ borderRadius: 'var(--app-radius)' }}
                  >
                    <span>{r.label}</span>
                    {radius === r.id && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 06. Icons & Lock Screen (.itz Bundle) */}
          <div className="border-t theme-border pt-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2.5">
              <h2 className="font-display text-base font-semibold">06. Icon Pack Style</h2>
              <div className="grid grid-cols-3 gap-1.5">
                {(['tinted', 'minimal', 'outlined'] as IconStyle[]).map((styleOpt) => (
                  <button
                    key={styleOpt}
                    type="button"
                    onClick={() => setIconStyle(styleOpt)}
                    className={`border px-3 py-2 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                      iconStyle === styleOpt
                        ? 'theme-accent-bg border-transparent'
                        : 'theme-border theme-surface hover:opacity-85'
                    }`}
                    style={{ borderRadius: 'var(--app-radius)' }}
                  >
                    {styleOpt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h2 className="font-display text-base font-semibold">07. Lock Screen Clock</h2>
              <div className="grid grid-cols-3 gap-1.5">
                {(['editorial', 'centered', 'compact'] as LockStyle[]).map((lockOpt) => (
                  <button
                    key={lockOpt}
                    type="button"
                    onClick={() => setLockStyle(lockOpt)}
                    className={`border px-3 py-2 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                      lockStyle === lockOpt
                        ? 'theme-accent-bg border-transparent'
                        : 'theme-border theme-surface hover:opacity-85'
                    }`}
                    style={{ borderRadius: 'var(--app-radius)' }}
                  >
                    {lockOpt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t theme-border pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 theme-accent-bg px-6 py-3 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              {submitting ? (
                <>
                  <Globe className="h-4 w-4 animate-spin" />
                  Publishing Online...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Publish to Online Store
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onDownloadDraft(draftTheme)}
              className="inline-flex items-center justify-center gap-2 border theme-border theme-surface px-5 py-3 text-sm font-semibold cursor-pointer hover:opacity-80 whitespace-nowrap"
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download .itz
            </button>

            <button
              type="button"
              onClick={() => onApplyPreview(draftTheme)}
              className="border theme-border theme-surface px-5 py-3 text-sm font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              Install Live Preview
            </button>
          </div>
        </form>

        {/* Sticky Live Preview Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 border theme-border theme-surface p-6" style={{ borderRadius: 'var(--app-radius)' }}>
          <DevicePreview theme={draftTheme} defaultDevice="phone" />
        </aside>
      </div>
    </section>
  );
};
