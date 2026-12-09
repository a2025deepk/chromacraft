import React from 'react';
import { Code2, Download, Image as ImageIcon } from 'lucide-react';
import type { ThemeItem } from '../types/theme';
import { buildThemeCss } from '../utils/themeUtils';
import { DevicePreview } from './DevicePreview';
import type { DownloadFormat } from './ThemeInspectorModal';

interface LivePlaygroundViewProps {
  themes: ThemeItem[];
  activeTheme: ThemeItem;
  onApply: (theme: ThemeItem) => void;
  onOpenApplyGuide: (theme: ThemeItem) => void;
  onDownload: (theme: ThemeItem, format: DownloadFormat) => void;
}

export const LivePlaygroundView: React.FC<LivePlaygroundViewProps> = ({
  themes,
  activeTheme,
  onApply,
  onOpenApplyGuide,
  onDownload,
}) => {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b theme-border pb-6">
        <div>
          <p className="text-xs font-medium theme-muted">
            Interactive Sandbox · Instant Switching
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
            Live Theme Preview
          </h1>
          <p className="mt-2 max-w-2xl text-sm theme-muted leading-relaxed">
            Switch between any online theme below to test typography, elevation, mobile widgets,
            and CSS tokens across the entire interface in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onDownload(activeTheme, 'wallpaper')}
            className="inline-flex items-center gap-1.5 border theme-border theme-surface px-3.5 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Wallpaper
          </button>
          <button
            type="button"
            onClick={() => onDownload(activeTheme, 'css')}
            className="inline-flex items-center gap-1.5 border theme-border theme-surface px-3.5 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <Code2 className="h-3.5 w-3.5" />
            CSS File
          </button>
          <button
            type="button"
            onClick={() => onDownload(activeTheme, 'itz')}
            className="inline-flex items-center gap-1.5 border theme-border theme-surface px-3.5 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <Download className="h-3.5 w-3.5" />
            Download .itz
          </button>
          <button
            type="button"
            onClick={() => onOpenApplyGuide(activeTheme)}
            className="inline-flex items-center gap-1.5 theme-accent-bg px-3.5 py-2 text-xs font-semibold cursor-pointer hover:opacity-90 whitespace-nowrap"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            Apply All
          </button>
        </div>
      </div>

      {/* Instant Theme Switcher Bar */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
        {themes.slice(0, 12).map((item) => {
          const active = item.id === activeTheme.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onApply(item)}
              className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'theme-accent-bg border-transparent font-semibold'
                  : 'theme-border theme-surface hover:opacity-85'
              }`}
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              <span
                className="h-3 w-3 rounded-full border border-black/15"
                style={{ backgroundColor: item.palette.accent }}
              />
              {item.name}
            </button>
          );
        })}
      </div>

      {/* Split Live Preview: Mobile + Desktop */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div
          className="lg:col-span-5 border theme-border theme-surface p-6"
          style={{ borderRadius: 'var(--app-radius)' }}
        >
          <DevicePreview theme={activeTheme} defaultDevice="phone" />
        </div>

        <div className="lg:col-span-7 flex flex-col gap-6">
          <div
            className="border theme-border theme-surface p-6"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <DevicePreview theme={activeTheme} defaultDevice="desktop" />
          </div>

          <div
            className="border theme-border theme-surface p-6"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            <p className="text-xs font-semibold theme-muted">Generated CSS Variables</p>
            <pre className="mt-3 overflow-x-auto rounded-lg theme-surface-subtle p-4 font-mono text-xs leading-relaxed">
              <code>{buildThemeCss(activeTheme)}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
