import React, { useState } from 'react';
import {
  Calendar,
  Camera,
  Clock,
  Compass,
  Image as ImageIcon,
  Lock,
  Mail,
  MessageSquare,
  Monitor,
  Music,
  Phone,
  Settings,
  Smartphone,
  Sun,
} from 'lucide-react';
import { RADIUS_PX } from '../data/defaultThemes';
import type { IconStyle, LockStyle, ThemeItem } from '../types/theme';
import { getContrastingForeground } from '../utils/themeUtils';
import { ThemeArtwork } from './ThemeArtwork';

type PreviewMode = 'home' | 'lock' | 'desktop';

interface DevicePreviewProps {
  theme: ThemeItem;
  defaultDevice?: 'phone' | 'desktop' | 'lock';
  compact?: boolean;
}

export const DevicePreview: React.FC<DevicePreviewProps> = ({
  theme,
  defaultDevice = 'phone',
  compact = false,
}) => {
  const initialMode: PreviewMode =
    defaultDevice === 'desktop' ? 'desktop' : defaultDevice === 'lock' ? 'lock' : 'home';
  const [mode, setMode] = useState<PreviewMode>(initialMode);

  const accentFg = getContrastingForeground(theme.palette.accent);
  const radius = RADIUS_PX[theme.radius];
  const fontStack = `'${theme.font}', system-ui, sans-serif`;
  const iconStyle: IconStyle = theme.iconStyle ?? 'tinted';
  const lockStyle: LockStyle = theme.lockStyle ?? 'editorial';
  const borderCol =
    theme.mode === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)';

  const getIconTileStyle = (emphasized: boolean): React.CSSProperties => {
    if (iconStyle === 'outlined') {
      return {
        backgroundColor: `${theme.palette.surface}eb`,
        color: theme.palette.accent,
        borderColor: theme.palette.accent,
        borderWidth: '1.5px',
        borderRadius: radius,
      };
    }
    if (iconStyle === 'tinted' && emphasized) {
      return {
        backgroundColor: theme.palette.accent,
        color: accentFg,
        borderColor: 'transparent',
        borderWidth: '1px',
        borderRadius: radius,
      };
    }
    return {
      backgroundColor: `${theme.palette.surface}eb`,
      color: iconStyle === 'minimal' ? theme.palette.ink : theme.palette.accent,
      borderColor: borderCol,
      borderWidth: '1px',
      borderRadius: radius,
    };
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium theme-muted">
          .itz Bundle Preview · {theme.mode === 'dark' ? 'Dark' : 'Light'}
        </span>
        <div className="inline-flex items-center gap-1 p-1 rounded-lg theme-surface-subtle border theme-border">
          <button
            type="button"
            onClick={() => setMode('home')}
            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'home'
                ? 'theme-surface shadow-xs font-semibold'
                : 'theme-muted hover:opacity-100'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </button>
          <button
            type="button"
            onClick={() => setMode('lock')}
            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'lock'
                ? 'theme-surface shadow-xs font-semibold'
                : 'theme-muted hover:opacity-100'
            }`}
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Lock
          </button>
          <button
            type="button"
            onClick={() => setMode('desktop')}
            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'desktop'
                ? 'theme-surface shadow-xs font-semibold'
                : 'theme-muted hover:opacity-100'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            UI
          </button>
        </div>
      </div>

      {mode === 'lock' ? (
        /* Lock Screen Preview */
        <div
          className={`relative mx-auto w-full ${
            compact ? 'max-w-[270px] aspect-[9/17]' : 'max-w-[300px] aspect-[9/18]'
          } overflow-hidden rounded-[32px] border-[6px] border-neutral-900 shadow-lg select-none`}
          style={{ backgroundColor: theme.palette.canvas }}
        >
          <div className="absolute inset-0">
            <ThemeArtwork
              wallpaper={theme.wallpaper}
              title={theme.name}
              palette={theme.palette}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-black/70" />
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between text-[11px] font-medium text-white/90 tabular-nums px-1">
                <span>9:41</span>
                <div className="h-3.5 w-16 rounded-full bg-black/75" aria-hidden="true" />
                <span>5G</span>
              </div>

              <div
                className={`mt-7 text-white ${
                  lockStyle === 'editorial'
                    ? 'text-left px-2'
                    : lockStyle === 'compact'
                      ? 'flex items-baseline justify-between px-2'
                      : 'text-center'
                }`}
              >
                <div>
                  <div
                    className={`inline-flex items-center gap-1 text-[10px] font-medium text-white/80 ${
                      lockStyle === 'centered' ? 'justify-center' : ''
                    }`}
                  >
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <span>Tue, Dec 8 · 24°C</span>
                  </div>
                  <p
                    className={`mt-1 font-semibold tracking-tight tabular-nums leading-none ${
                      lockStyle === 'compact' ? 'text-4xl' : 'text-5xl'
                    }`}
                    style={{ fontFamily: fontStack }}
                  >
                    09:41
                  </p>
                </div>
                {lockStyle === 'compact' && (
                  <span
                    className="text-[11px] font-medium px-2 py-0.5"
                    style={{
                      backgroundColor: theme.palette.accent,
                      color: accentFg,
                      borderRadius: radius,
                    }}
                  >
                    {theme.font.split(' ')[0]}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {/* Lock Notification Preview */}
              <div
                className="p-3 border backdrop-blur-md shadow-xs"
                style={{
                  backgroundColor: `${theme.palette.surface}e6`,
                  color: theme.palette.ink,
                  borderColor: borderCol,
                  borderRadius: radius,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-[11px] font-semibold"
                    style={{ fontFamily: fontStack }}
                  >
                    iTheme Package Ready
                  </span>
                  <span className="text-[10px]" style={{ color: theme.palette.muted }}>
                    now
                  </span>
                </div>
                <p
                  className="mt-1 text-[11px] leading-snug"
                  style={{ color: theme.palette.muted }}
                >
                  Wallpaper, Lock, {iconStyle} icons &amp; {theme.font} font bundled.
                </p>
              </div>

              {/* Lockscreen Bottom Shortcuts & Unlock Bar */}
              <div className="flex items-center justify-between px-2 pt-1">
                <div
                  className="flex h-9 w-9 items-center justify-center border backdrop-blur-md"
                  style={getIconTileStyle(false)}
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-medium text-white/80">Swipe up to unlock</span>
                  <div className="h-1 w-20 rounded-full bg-white/85" />
                </div>
                <div
                  className="flex h-9 w-9 items-center justify-center border backdrop-blur-md"
                  style={getIconTileStyle(true)}
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : mode === 'home' ? (
        /* Mobile Home Screen + Custom Icon Pack Preview */
        <div
          className={`relative mx-auto w-full ${
            compact ? 'max-w-[270px] aspect-[9/17]' : 'max-w-[300px] aspect-[9/18]'
          } overflow-hidden rounded-[32px] border-[6px] border-neutral-900 shadow-lg select-none`}
          style={{ backgroundColor: theme.palette.canvas }}
        >
          <div className="absolute inset-0">
            <ThemeArtwork
              wallpaper={theme.wallpaper}
              title={theme.name}
              palette={theme.palette}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/65" />
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between text-[11px] font-medium text-white/90 tabular-nums px-1">
                <span>9:41</span>
                <div className="h-3.5 w-16 rounded-full bg-black/75" aria-hidden="true" />
                <span>5G</span>
              </div>

              {/* Weather & Clock Widget */}
              <div
                className="mt-4 p-3.5 border shadow-xs backdrop-blur-md"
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
                      className="text-xl font-semibold tracking-tight tabular-nums leading-none"
                      style={{ fontFamily: fontStack }}
                    >
                      09:41
                    </p>
                    <p
                      className="mt-1 text-[11px]"
                      style={{ color: theme.palette.muted }}
                    >
                      {theme.name} · 24°C
                    </p>
                  </div>
                  <div
                    className="flex h-9 w-9 items-center justify-center"
                    style={{
                      backgroundColor: theme.palette.accent,
                      color: accentFg,
                      borderRadius: radius,
                    }}
                  >
                    <Sun className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>

            {/* 8 Custom Themed Icons + Bottom Dock */}
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-4 gap-2.5 px-0.5">
                {[
                  { icon: Camera, label: 'Camera', em: true },
                  { icon: ImageIcon, label: 'Gallery', em: false },
                  { icon: Music, label: 'Music', em: true },
                  { icon: Calendar, label: 'Plans', em: false },
                  { icon: Clock, label: 'Clock', em: false },
                  { icon: Mail, label: 'Mail', em: false },
                  { icon: Compass, label: 'Web', em: true },
                  { icon: Settings, label: 'Settings', em: false },
                ].map(({ icon: Icon, label, em }) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <div
                      className="flex h-11 w-11 items-center justify-center shadow-xs"
                      style={getIconTileStyle(em)}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <span
                      className="text-[10px] font-medium text-white/95 drop-shadow-xs truncate max-w-full"
                      style={{ fontFamily: fontStack }}
                    >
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
                {[
                  { icon: Phone, em: true },
                  { icon: MessageSquare, em: false },
                  { icon: Compass, em: false },
                  { icon: Camera, em: false },
                ].map(({ icon: Icon, em }, i) => (
                  <div
                    key={i}
                    className="flex h-9 w-9 items-center justify-center"
                    style={getIconTileStyle(em)}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Desktop / Font & UI System Preview */
        <div
          className="w-full overflow-hidden border shadow-md"
          style={{
            backgroundColor: theme.palette.canvas,
            color: theme.palette.ink,
            borderColor: borderCol,
            borderRadius: radius,
          }}
        >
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
            <span className="text-[11px] font-mono" style={{ color: theme.palette.muted }}>
              {theme.id}.itz
            </span>
            <span className="w-10" />
          </div>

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
                <p className="text-xs text-white/80">
                  Wallpaper · Lock · {iconStyle} Icons · {theme.font}
                </p>
              </div>
              <span
                className="px-3 py-1.5 text-xs font-semibold"
                style={{
                  backgroundColor: theme.palette.accent,
                  color: accentFg,
                  borderRadius: radius,
                }}
              >
                Install .itz
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 p-4">
            <div
              className="col-span-2 p-3.5 border"
              style={{
                backgroundColor: theme.palette.surface,
                borderColor: borderCol,
                borderRadius: radius,
              }}
            >
              <p className="text-sm font-semibold" style={{ fontFamily: fontStack }}>
                {theme.font} Typography Pack
              </p>
              <p
                className="mt-1.5 text-xs leading-relaxed"
                style={{ color: theme.palette.muted }}
              >
                Complete readymade .itz bundle applying matched lock screen clock, themed icon
                pack, wallpaper, and system font in one package.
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
                  Apply All
                </span>
                <span
                  className="px-2.5 py-1 text-[11px] font-medium border capitalize"
                  style={{
                    borderColor: borderCol,
                    color: theme.palette.ink,
                    borderRadius: radius,
                  }}
                >
                  {iconStyle} Icons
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
                Bundle Layers
              </span>
              <div className="mt-2 flex flex-col gap-1.5 text-[11px]">
                <span>Wallpaper HD</span>
                <span className="capitalize">Lock · {lockStyle}</span>
                <span className="capitalize">Icons · {iconStyle}</span>
                <span className="truncate">Font · {theme.font.split(' ')[0]}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
