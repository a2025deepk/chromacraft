import React, { useState } from 'react';
import {
  Calendar,
  Camera,
  Compass,
  Mail,
  MessageSquare,
  Monitor,
  Music,
  Settings,
  Smartphone,
  Sun,
} from 'lucide-react';
import { RADIUS_PX } from '../data/defaultThemes';
import type { ThemeItem } from '../types/theme';
import { getContrastingForeground } from '../utils/themeUtils';
import { ThemeArtwork } from './ThemeArtwork';

interface DevicePreviewProps {
  theme: ThemeItem;
  defaultDevice?: 'phone' | 'desktop';
  compact?: boolean;
}

export const DevicePreview: React.FC<DevicePreviewProps> = ({
  theme,
  defaultDevice = 'phone',
  compact = false,
}) => {
  const [device, setDevice] = useState<'phone' | 'desktop'>(defaultDevice);
  const accentFg = getContrastingForeground(theme.palette.accent);
  const radius = RADIUS_PX[theme.radius];
  const fontStack = `'${theme.font}', system-ui, sans-serif`;
  const borderCol =
    theme.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-medium theme-muted">
          Interactive Theme Preview · {theme.mode === 'dark' ? 'Dark Mode' : 'Light Mode'}
        </span>
        <div className="inline-flex items-center gap-1 p-1 rounded-lg theme-surface-subtle border theme-border">
          <button
            type="button"
            onClick={() => setDevice('phone')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              device === 'phone'
                ? 'theme-surface shadow-xs font-semibold'
                : 'theme-muted hover:opacity-100'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            Mobile
          </button>
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              device === 'desktop'
                ? 'theme-surface shadow-xs font-semibold'
                : 'theme-muted hover:opacity-100'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            Desktop
          </button>
        </div>
      </div>

      {device === 'phone' ? (
        <div
          className={`relative mx-auto w-full ${
            compact ? 'max-w-[270px] aspect-[9/17]' : 'max-w-[300px] aspect-[9/18]'
          } overflow-hidden rounded-[32px] border-[6px] border-neutral-900 shadow-lg select-none`}
          style={{ backgroundColor: theme.palette.canvas }}
        >
          {/* Wallpaper Backdrop */}
          <div className="absolute inset-0">
            <ThemeArtwork
              wallpaper={theme.wallpaper}
              title={theme.name}
              palette={theme.palette}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/65" />
          </div>

          {/* Phone Screen Content */}
          <div className="relative z-10 flex h-full flex-col justify-between p-4">
            {/* Status Bar + Lock Clock */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-medium text-white/90 tabular-nums px-1">
                <span>9:41</span>
                <div className="h-3.5 w-16 rounded-full bg-black/75" aria-hidden="true" />
                <span>5G</span>
              </div>

              <div className="mt-5 text-center text-white">
                <p className="text-[11px] font-medium tracking-wide text-white/85">
                  Tuesday, December 8
                </p>
                <p
                  className="mt-0.5 text-5xl font-semibold tracking-tight tabular-nums leading-none"
                  style={{ fontFamily: fontStack }}
                >
                  09:41
                </p>
              </div>
            </div>

            {/* Widgets + App Icons + Dock */}
            <div className="flex flex-col gap-3">
              {/* Theme Styled Widget Card */}
              <div
                className="p-3.5 border shadow-xs backdrop-blur-md"
                style={{
                  backgroundColor: `${theme.palette.surface}eb`,
                  color: theme.palette.ink,
                  borderColor: borderCol,
                  borderRadius: radius,
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className="text-xs font-semibold leading-tight"
                      style={{ fontFamily: fontStack }}
                    >
                      {theme.name}
                    </p>
                    <p
                      className="mt-0.5 text-[11px]"
                      style={{ color: theme.palette.muted }}
                    >
                      Clear skies · 24°C
                    </p>
                  </div>
                  <div
                    className="flex h-8 w-8 items-center justify-center"
                    style={{
                      backgroundColor: theme.palette.accent,
                      color: accentFg,
                      borderRadius: radius,
                    }}
                  >
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                    <div
                      className="h-full w-2/3 rounded-full"
                      style={{ backgroundColor: theme.palette.accent }}
                    />
                  </div>
                  <span
                    className="text-[10px] font-mono tabular-nums"
                    style={{ color: theme.palette.muted }}
                  >
                    68%
                  </span>
                </div>
              </div>

              {/* Mini App Grid */}
              <div className="grid grid-cols-4 gap-2.5 px-1">
                {[
                  { icon: Calendar, label: 'Plans' },
                  { icon: Camera, label: 'Lens' },
                  { icon: Music, label: 'Audio' },
                  { icon: Settings, label: 'Prefs' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <div
                      className="flex h-11 w-11 items-center justify-center border shadow-xs"
                      style={{
                        backgroundColor: `${theme.palette.surface}e6`,
                        color: theme.palette.ink,
                        borderColor: borderCol,
                        borderRadius: radius,
                      }}
                    >
                      <Icon className="h-4.5 w-4.5" style={{ color: theme.palette.accent }} />
                    </div>
                    <span className="text-[10px] font-medium text-white/95 drop-shadow-xs">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bottom Dock */}
              <div
                className="flex items-center justify-around px-3 py-2.5 border backdrop-blur-md"
                style={{
                  backgroundColor: `${theme.palette.surface}d9`,
                  borderColor: borderCol,
                  borderRadius: radius,
                }}
              >
                {[Compass, MessageSquare, Mail].map((Icon, i) => (
                  <div
                    key={i}
                    className="flex h-9 w-9 items-center justify-center"
                    style={{
                      backgroundColor:
                        i === 0 ? theme.palette.accent : `${theme.palette.canvas}`,
                      color: i === 0 ? accentFg : theme.palette.ink,
                      borderRadius: radius,
                    }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Desktop Live App Window Preview */
        <div
          className="w-full overflow-hidden border shadow-md"
          style={{
            backgroundColor: theme.palette.canvas,
            color: theme.palette.ink,
            borderColor: borderCol,
            borderRadius: radius,
          }}
        >
          {/* Window Chrome */}
          <div
            className="flex items-center justify-between border-b px-4 py-2.5"
            style={{
              backgroundColor: theme.palette.surface,
              borderColor: borderCol,
            }}
          >
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-400/50" />
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-400/50" />
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-400/50" />
            </div>
            <span
              className="text-[11px] font-mono"
              style={{ color: theme.palette.muted }}
            >
              workspace.chromacraft.app
            </span>
            <span className="w-10" />
          </div>

          {/* Banner Wallpaper Strip */}
          <div className="relative h-28 w-full overflow-hidden">
            <ThemeArtwork
              wallpaper={theme.wallpaper}
              title={theme.name}
              palette={theme.palette}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
              <div className="text-white">
                <p
                  className="text-lg font-semibold leading-tight"
                  style={{ fontFamily: fontStack }}
                >
                  {theme.name}
                </p>
                <p className="text-xs text-white/80">Desktop &amp; Web UI System</p>
              </div>
              <span
                className="px-3 py-1.5 text-xs font-semibold"
                style={{
                  backgroundColor: theme.palette.accent,
                  color: accentFg,
                  borderRadius: radius,
                }}
              >
                Primary Action
              </span>
            </div>
          </div>

          {/* Workspace Body */}
          <div className="grid grid-cols-3 gap-3 p-4">
            <div
              className="col-span-2 p-3.5 border"
              style={{
                backgroundColor: theme.palette.surface,
                borderColor: borderCol,
                borderRadius: radius,
              }}
            >
              <p
                className="text-sm font-semibold"
                style={{ fontFamily: fontStack }}
              >
                Typography &amp; Surface Specimen
              </p>
              <p
                className="mt-1.5 text-xs leading-relaxed"
                style={{ color: theme.palette.muted }}
              >
                Clean contrast pairs balanced surface elevation with crisp primary controls across
                long-form reading and interactive controls.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span
                  className="px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: theme.palette.accent,
                    color: accentFg,
                    borderRadius: radius,
                  }}
                >
                  Save Changes
                </span>
                <span
                  className="px-2.5 py-1 text-[11px] font-medium border"
                  style={{
                    borderColor: borderCol,
                    color: theme.palette.ink,
                    borderRadius: radius,
                  }}
                >
                  Secondary
                </span>
              </div>
            </div>

            <div
              className="p-3.5 border flex flex-col justify-between"
              style={{
                backgroundColor: theme.palette.surface,
                borderColor: borderCol,
                borderRadius: radius,
              }}
            >
              <span className="text-[11px]" style={{ color: theme.palette.muted }}>
                Palette Swatches
              </span>
              <div className="mt-2 flex flex-col gap-1.5">
                {[
                  { label: 'Canvas', hex: theme.palette.canvas },
                  { label: 'Surface', hex: theme.palette.surface },
                  { label: 'Accent', hex: theme.palette.accent },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="h-3 w-3 rounded-xs border"
                        style={{ backgroundColor: item.hex, borderColor: borderCol }}
                      />
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: theme.palette.muted }}>
                      {item.hex}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
