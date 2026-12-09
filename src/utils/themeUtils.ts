import { RADIUS_PX } from '../data/defaultThemes';
import type { ThemeItem } from '../types/theme';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return null;
  const num = Number.parseInt(cleaned, 16);
  if (Number.isNaN(num)) return null;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getContrastingForeground(bgHex: string): string {
  const whiteContrast = getContrastRatio(bgHex, '#ffffff');
  const darkContrast = getContrastRatio(bgHex, '#09090b');
  return whiteContrast >= darkContrast ? '#ffffff' : '#09090b';
}

export function mixHex(hexA: string, hexB: string, weight: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return hexA;
  const w = Math.max(0, Math.min(1, weight));
  const r = Math.round(a.r * (1 - w) + b.r * w);
  const g = Math.round(a.g * (1 - w) + b.g * w);
  const bl = Math.round(a.b * (1 - w) + b.b * w);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

export function applyThemeToDocument(theme: ThemeItem): void {
  const root = document.documentElement;
  if (theme.mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const subtleSurface =
    theme.mode === 'dark'
      ? mixHex(theme.palette.surface, '#ffffff', 0.06)
      : mixHex(theme.palette.canvas, '#000000', 0.04);

  const borderColor =
    theme.mode === 'dark'
      ? 'rgba(255, 255, 255, 0.11)'
      : 'rgba(15, 23, 42, 0.10)';

  root.style.setProperty('--app-canvas', theme.palette.canvas);
  root.style.setProperty('--app-surface', theme.palette.surface);
  root.style.setProperty('--app-surface-subtle', subtleSurface);
  root.style.setProperty('--app-ink', theme.palette.ink);
  root.style.setProperty('--app-muted', theme.palette.muted);
  root.style.setProperty('--app-border', borderColor);
  root.style.setProperty('--app-accent', theme.palette.accent);
  root.style.setProperty('--app-accent-fg', getContrastingForeground(theme.palette.accent));
  root.style.setProperty('--app-radius', RADIUS_PX[theme.radius]);
  root.style.setProperty('--font-display', `'${theme.font}', system-ui, -apple-system, sans-serif`);
}

export function buildThemeCss(theme: ThemeItem): string {
  const accentFg = getContrastingForeground(theme.palette.accent);
  return `/* ${theme.name} — Created by ${theme.creator} on ChromaCraft */
:root {
  --theme-name: "${theme.name}";
  --theme-mode: ${theme.mode};
  --theme-canvas: ${theme.palette.canvas};
  --theme-surface: ${theme.palette.surface};
  --theme-ink: ${theme.palette.ink};
  --theme-muted: ${theme.palette.muted};
  --theme-accent: ${theme.palette.accent};
  --theme-accent-fg: ${accentFg};
  --theme-radius: ${RADIUS_PX[theme.radius]};
  --theme-font-display: '${theme.font}', sans-serif;
}
`;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadThemePack(theme: ThemeItem): void {
  const css = buildThemeCss(theme);
  const pack = {
    schema: 'chromacraft-theme/v1',
    exportedAt: new Date().toISOString(),
    id: theme.id,
    name: theme.name,
    tagline: theme.tagline,
    creator: theme.creator,
    category: theme.category,
    mode: theme.mode,
    font: theme.font,
    radius: theme.radius,
    palette: theme.palette,
    wallpaper: theme.wallpaper,
    cssVariables: css,
  };
  triggerFileDownload(
    `${theme.id}-theme.json`,
    JSON.stringify(pack, null, 2),
    'application/json;charset=utf-8'
  );
}

export function downloadThemeCss(theme: ThemeItem): void {
  triggerFileDownload(
    `${theme.id}-theme.css`,
    buildThemeCss(theme),
    'text/css;charset=utf-8'
  );
}

export async function downloadThemeWallpaper(theme: ThemeItem): Promise<void> {
  if (theme.wallpaper.startsWith('gradient:')) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = theme.palette.canvas;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const grad = ctx.createRadialGradient(260, 420, 40, 540, 960, 1250);
      grad.addColorStop(0, `${theme.palette.accent}55`);
      grad.addColorStop(0.55, theme.palette.canvas);
      grad.addColorStop(1, theme.palette.surface);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = theme.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= canvas.width; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y <= canvas.height; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.94)
      );
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${theme.id}-wallpaper.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        return;
      }
    }
  }

  const response = await fetch(theme.wallpaper);
  if (!response.ok) {
    throw new Error('Wallpaper image could not be fetched.');
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${theme.id}-wallpaper.jpg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatCompactCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(count);
}
