import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Code2,
  Copy,
  Download,
  Heart,
  Image as ImageIcon,
  Link2,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import type { ThemeItem } from '../types/theme';
import {
  formatCompactCount,
  getContrastRatio,
} from '../utils/themeUtils';
import { DevicePreview } from './DevicePreview';

export type DownloadFormat = 'itz' | 'pack' | 'css' | 'wallpaper';

export interface ThemeWithPermissions extends ThemeItem {
  canDelete?: boolean;
}

interface ThemeInspectorModalProps {
  theme: ThemeWithPermissions | null;
  isApplied: boolean;
  isLiked: boolean;
  isSaved: boolean;
  onClose: () => void;
  onApply: (theme: ThemeWithPermissions) => void;
  onDownload: (theme: ThemeWithPermissions, format: DownloadFormat) => void;
  onToggleLike: (theme: ThemeWithPermissions) => void;
  onToggleSave: (theme: ThemeWithPermissions) => void;
  onRemixInStudio: (theme: ThemeWithPermissions) => void;
  onDelete?: (theme: ThemeWithPermissions) => void;
  onNotify: (message: string) => void;
}

export const ThemeInspectorModal: React.FC<ThemeInspectorModalProps> = ({
  theme,
  isApplied,
  isLiked,
  isSaved,
  onClose,
  onApply,
  onDownload,
  onToggleLike,
  onToggleSave,
  onRemixInStudio,
  onDelete,
  onNotify,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setCopiedKey(null);
  }, [theme?.id]);

  useEffect(() => {
    if (!theme) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [theme, onClose]);

  if (!theme) return null;

  const contrast = getContrastRatio(theme.palette.surface, theme.palette.ink);
  const contrastGrade = contrast >= 7 ? 'AAA' : contrast >= 4.5 ? 'AA' : 'Check';

  const copyValue = async (key: string, value: string, toastText: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify(toastText);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
    } catch {
      onNotify('Copy failed — please copy manually.');
    }
  };

  const handleCopyShareLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('theme', theme.id);
    copyValue('share', url.toString(), 'Shareable online theme link copied.');
  };

  const paletteEntries = [
    { key: 'canvas', label: 'Canvas', value: theme.palette.canvas },
    { key: 'surface', label: 'Surface', value: theme.palette.surface },
    { key: 'ink', label: 'Primary Text', value: theme.palette.ink },
    { key: 'muted', label: 'Muted Text', value: theme.palette.muted },
    { key: 'accent', label: 'Accent', value: theme.palette.accent },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 sm:p-6 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-theme-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-[1040px] max-h-[92vh] overflow-y-auto border theme-border theme-surface shadow-2xl"
        style={{ borderRadius: 'var(--app-radius)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between border-b theme-border theme-surface px-6 py-4">
          <div className="flex items-center gap-2 text-xs theme-muted">
            <span>{theme.category}</span>
            <span aria-hidden="true">·</span>
            <span>{theme.mode === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatCompactCount(theme.downloads)} downloads</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme inspector"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg theme-muted hover:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8">
          {/* Left: Interactive Mobile / Desktop Preview */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <DevicePreview theme={theme} defaultDevice="phone" />
          </div>

          {/* Right: Contiguous Purchase/Apply Module */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <h2
                id="inspector-theme-title"
                className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-balance"
              >
                {theme.name}
              </h2>
              <p className="mt-1 text-sm theme-muted">Designed by {theme.creator}</p>
              <p className="mt-3 text-sm leading-relaxed theme-muted">{theme.tagline}</p>

              {/* Specs row — clean unboxed typography */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 border-y theme-border py-4">
                <div>
                  <p className="text-xs theme-muted">Wallpaper</p>
                  <p className="mt-0.5 text-sm font-semibold">Home + Lock</p>
                </div>
                <div>
                  <p className="text-xs theme-muted">Lock Clock</p>
                  <p className="mt-0.5 text-sm font-semibold capitalize">
                    {theme.lockStyle ?? 'editorial'}
                  </p>
                </div>
                <div>
                  <p className="text-xs theme-muted">Icon Pack</p>
                  <p className="mt-0.5 text-sm font-semibold capitalize">
                    {theme.iconStyle ?? 'tinted'}
                  </p>
                </div>
                <div>
                  <p className="text-xs theme-muted">Font</p>
                  <p className="mt-0.5 text-sm font-semibold truncate">{theme.font}</p>
                </div>
              </div>

              {/* Palette Tokens */}
              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold theme-muted">Color Tokens (click to copy)</h3>
                  <span className="text-xs font-mono tabular-nums theme-muted">
                    Contrast {contrast.toFixed(1)}:1 · {contrastGrade}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {paletteEntries.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => copyValue(item.key, item.value, `Copied ${item.label} (${item.value})`)}
                      className="flex items-center justify-between gap-3 border theme-border px-3 py-2 text-left transition-colors hover:opacity-90 cursor-pointer theme-surface-subtle"
                      style={{ borderRadius: 'var(--app-radius)' }}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-5 w-5 shrink-0 rounded-xs border theme-border"
                          style={{ backgroundColor: item.value }}
                        />
                        <span className="text-xs font-medium truncate">{item.label}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs theme-muted shrink-0">
                        {copiedKey === item.key ? (
                          <Check className="h-3.5 w-3.5 theme-accent-text" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-60" />
                        )}
                        {item.value}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* .itz Quick Install Note */}
              <div
                className="mt-5 border theme-border theme-surface-subtle p-3.5 text-xs theme-muted leading-relaxed"
                style={{ borderRadius: 'var(--app-radius)' }}
              >
                <p className="font-semibold" style={{ color: 'var(--app-ink)' }}>
                  Readymade .itz Package — Wallpaper + Lock + Icons + Font
                </p>
                <p className="mt-1">
                  Download creates <span className="font-mono">{theme.id}.itz</span> with{' '}
                  <span className="font-mono">description.xml</span>, HD wallpapers, 8 themed PNG
                  icons, lockscreen config, and font settings. Tap <strong>Apply All</strong> to
                  open the 4-step Apply Guide (Wallpaper, Home, Lock &amp; Launcher Icons).
                </p>
              </div>
            </div>

            {/* Action Cluster */}
            <div className="flex flex-col gap-3 border-t theme-border pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onDownload(theme, 'itz')}
                  className="flex-1 inline-flex items-center justify-center gap-2 theme-accent-bg px-5 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer transition-opacity hover:opacity-90"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download .itz
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onApply(theme);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 border theme-border theme-surface px-4 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer transition-opacity hover:opacity-80"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  {isApplied && <Check className="h-4 w-4" aria-hidden="true" />}
                  Apply All
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLike(theme)}
                  className={`inline-flex items-center gap-1.5 border theme-border px-3.5 py-2.5 text-sm font-medium tabular-nums cursor-pointer transition-colors ${
                    isLiked ? 'text-rose-600 dark:text-rose-400' : ''
                  }`}
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <Heart className="h-4 w-4" fill={isLiked ? 'currentColor' : 'none'} />
                  {theme.likes}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(theme)}
                  aria-label={isSaved ? 'Remove bookmark' : 'Bookmark theme'}
                  className={`inline-flex items-center gap-1.5 border theme-border px-3.5 py-2.5 text-sm font-medium cursor-pointer transition-colors ${
                    isSaved ? 'theme-accent-text' : ''
                  }`}
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => onDownload(theme, 'wallpaper')}
                  className="inline-flex items-center justify-center gap-1.5 border theme-border px-3 py-2 text-xs font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Wallpaper
                </button>

                <button
                  type="button"
                  onClick={() => onDownload(theme, 'css')}
                  className="inline-flex items-center justify-center gap-1.5 border theme-border px-3 py-2 text-xs font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  CSS File
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onRemixInStudio(theme);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 border theme-border px-3 py-2 text-xs font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Customize
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center justify-center gap-1.5 border theme-border px-3 py-2 text-xs font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {copiedKey === 'share' ? 'Copied' : 'Share Link'}
                </button>
              </div>

              {theme.canDelete && onDelete && (
                <div className="pt-2 flex items-center justify-between border-t theme-border">
                  <span className="text-xs theme-muted">Published from this browser</span>
                  {confirmDelete ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-2.5 py-1 text-xs theme-muted cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(theme)}
                        className="px-3 py-1 text-xs font-semibold text-white bg-rose-600 rounded-md cursor-pointer hover:bg-rose-700"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 cursor-pointer hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Online Theme
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
