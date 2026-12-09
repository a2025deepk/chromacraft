import JSZip from 'jszip';
import { RADIUS_PX } from '../data/defaultThemes';
import type { IconStyle, LockStyle, ThemeItem } from '../types/theme';
import { buildThemeCss, getContrastingForeground } from './themeUtils';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildDescriptionXml(theme: ThemeItem): string {
  const iconStyle: IconStyle = theme.iconStyle ?? 'tinted';
  const lockStyle: LockStyle = theme.lockStyle ?? 'editorial';
  return `<?xml version="1.0" encoding="utf-8"?>
<theme>
  <id>${escapeXml(theme.id)}</id>
  <title>${escapeXml(theme.name)}</title>
  <designer>${escapeXml(theme.creator)}</designer>
  <author>${escapeXml(theme.creator)}</author>
  <version>1.0.0</version>
  <uiVersion>14</uiVersion>
  <screen>1080x2400</screen>
  <category>${escapeXml(theme.category)}</category>
  <mode>${escapeXml(theme.mode)}</mode>
  <description>${escapeXml(theme.tagline)}</description>
  <components>
    <wallpaper>true</wallpaper>
    <lockscreen style="${escapeXml(lockStyle)}">true</lockscreen>
    <icons style="${escapeXml(iconStyle)}">true</icons>
    <fonts family="${escapeXml(theme.font)}">true</fonts>
  </components>
</theme>
`;
}

function buildLockscreenXml(theme: ThemeItem): string {
  const lockStyle: LockStyle = theme.lockStyle ?? 'editorial';
  return `<?xml version="1.0" encoding="utf-8"?>
<lockscreen version="1" frameRate="60" screenWidth="1080">
  <style>${escapeXml(lockStyle)}</style>
  <wallpaper src="wallpaper/lock_wallpaper.jpg" />
  <clock font="${escapeXml(theme.font)}" color="#FFFFFF" accent="${escapeXml(theme.palette.accent)}" />
  <card background="${escapeXml(theme.palette.surface)}" text="${escapeXml(theme.palette.ink)}" radius="${RADIUS_PX[theme.radius]}" />
</lockscreen>
`;
}

function buildFontXml(theme: ThemeItem): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<fontConfig>
  <family>${escapeXml(theme.font)}</family>
  <fallback>Plus Jakarta Sans, sans-serif</fallback>
  <displayWeight>600</displayWeight>
  <bodyWeight>400</bodyWeight>
  <primaryColor>${escapeXml(theme.palette.ink)}</primaryColor>
  <mutedColor>${escapeXml(theme.palette.muted)}</mutedColor>
</fontConfig>
`;
}

function buildIconConfigXml(theme: ThemeItem, iconNames: string[]): string {
  const iconStyle: IconStyle = theme.iconStyle ?? 'tinted';
  const items = iconNames
    .map((pkg) => `    <icon package="${pkg}" file="${pkg}.png" />`)
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<iconPack>
  <style>${escapeXml(iconStyle)}</style>
  <radius>${RADIUS_PX[theme.radius]}</radius>
  <background>${escapeXml(theme.palette.surface)}</background>
  <accent>${escapeXml(theme.palette.accent)}</accent>
  <icons>
${items}
  </icons>
</iconPack>
`;
}

function buildInstallGuide(theme: ThemeItem): string {
  return `${theme.name} — Readymade .itz Theme Bundle
Created by: ${theme.creator}
Includes: Wallpaper + Lockscreen + Custom Icons + Font Config

Inside this .itz package:
- description.xml (iTheme manifest)
- wallpaper/home_wallpaper.jpg & wallpaper/lock_wallpaper.jpg
- lockscreen/lockscreen.xml
- icons/ (8 themed 192x192 PNG icons + icon_config.xml)
- fonts/font_config.xml
- preview/preview_cover.jpg
- theme.json & theme.css

How to apply on Android (Vivo / iQOO iTheme):
1. Keep this downloaded "${theme.id}.itz" file on your device.
2. Open File Manager and move or tap the .itz file in your iTheme / Local Themes folder (.dwd/c/o/m/b/b/k/t/h/e/m/e/T/).
3. Open iTheme -> Me -> Local Themes -> select "${theme.name}" and tap Apply.
4. Or open this .itz file directly inside ChromaCraft ("Install .itz File") to apply Wallpaper + Lock + Icons + Font in one tap.
`;
}

async function renderGradientWallpaperBlob(theme: ThemeItem): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new Blob([], { type: 'image/jpeg' });
  }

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

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob ?? new Blob([], { type: 'image/jpeg' })), 'image/jpeg', 0.92);
  });
}

async function getWallpaperBinary(theme: ThemeItem): Promise<Blob> {
  if (theme.wallpaper.startsWith('gradient:')) {
    return renderGradientWallpaperBlob(theme);
  }
  const response = await fetch(theme.wallpaper);
  if (!response.ok) {
    return renderGradientWallpaperBlob(theme);
  }
  return response.blob();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function renderThemedIconPng(
  theme: ThemeItem,
  glyph: string,
  emphasized: boolean
): Promise<Blob> {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Blob([], { type: 'image/png' });

  const iconStyle: IconStyle = theme.iconStyle ?? 'tinted';
  const radius = theme.radius === 'sharp' ? 22 : theme.radius === 'soft' ? 60 : 42;
  const accentFg = getContrastingForeground(theme.palette.accent);

  drawRoundedRect(ctx, 10, 10, size - 20, size - 20, radius);

  if (iconStyle === 'outlined') {
    ctx.fillStyle = theme.palette.surface;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = theme.palette.accent;
    ctx.stroke();
  } else if (iconStyle === 'tinted' && emphasized) {
    ctx.fillStyle = theme.palette.accent;
    ctx.fill();
  } else {
    ctx.fillStyle = theme.palette.surface;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle =
      theme.mode === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.12)';
    ctx.stroke();
  }

  ctx.fillStyle =
    iconStyle === 'tinted' && emphasized
      ? accentFg
      : iconStyle === 'minimal'
        ? theme.palette.ink
        : theme.palette.accent;
  ctx.font = `600 68px "${theme.font}", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, size / 2, size / 2 + 4);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob ?? new Blob([], { type: 'image/png' })), 'image/png');
  });
}

const BUNDLED_ICONS: { pkg: string; glyph: string; emphasized: boolean }[] = [
  { pkg: 'com.android.dialer', glyph: 'P', emphasized: true },
  { pkg: 'com.android.mms', glyph: 'M', emphasized: false },
  { pkg: 'com.android.camera', glyph: 'C', emphasized: true },
  { pkg: 'com.vivo.gallery', glyph: 'G', emphasized: false },
  { pkg: 'com.android.settings', glyph: 'S', emphasized: false },
  { pkg: 'com.android.music', glyph: 'A', emphasized: true },
  { pkg: 'com.android.browser', glyph: 'W', emphasized: false },
  { pkg: 'com.android.deskclock', glyph: 'T', emphasized: false },
];

export interface ItzBundleSummary {
  filename: string;
  sizeKb: number;
  fileCount: number;
}

export async function downloadItzTheme(theme: ThemeItem): Promise<ItzBundleSummary> {
  const zip = new JSZip();
  const wallpaperBlob = await getWallpaperBinary(theme);

  // Manifest & metadata
  zip.file('description.xml', buildDescriptionXml(theme));
  zip.file('INSTALL_README.txt', buildInstallGuide(theme));
  zip.file('theme.css', buildThemeCss(theme));
  zip.file(
    'theme.json',
    JSON.stringify(
      {
        schema: 'chromacraft-itz/v1',
        exportedAt: new Date().toISOString(),
        id: theme.id,
        name: theme.name,
        tagline: theme.tagline,
        creator: theme.creator,
        category: theme.category,
        mode: theme.mode,
        font: theme.font,
        radius: theme.radius,
        iconStyle: theme.iconStyle ?? 'tinted',
        lockStyle: theme.lockStyle ?? 'editorial',
        palette: theme.palette,
        wallpaper: theme.wallpaper,
      },
      null,
      2
    )
  );

  // Wallpaper & Preview layers
  zip.file('wallpaper/home_wallpaper.jpg', wallpaperBlob);
  zip.file('wallpaper/lock_wallpaper.jpg', wallpaperBlob);
  zip.file('preview/preview_cover.jpg', wallpaperBlob);

  // Lockscreen layer
  zip.file('lockscreen/lockscreen.xml', buildLockscreenXml(theme));

  // Font layer
  zip.file('fonts/font_config.xml', buildFontXml(theme));

  // Icons layer (8 real PNG icons + XML manifest)
  zip.file(
    'icons/icon_config.xml',
    buildIconConfigXml(
      theme,
      BUNDLED_ICONS.map((i) => i.pkg)
    )
  );

  for (const icon of BUNDLED_ICONS) {
    const pngBlob = await renderThemedIconPng(theme, icon.glyph, icon.emphasized);
    zip.file(`icons/${icon.pkg}.png`, pngBlob);
  }

  const archiveBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const filename = `${theme.id}.itz`;
  const url = URL.createObjectURL(archiveBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return {
    filename,
    sizeKb: Math.max(1, Math.round(archiveBlob.size / 1024)),
    fileCount: Object.keys(zip.files).length,
  };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read wallpaper image.'));
    reader.readAsDataURL(blob);
  });
}

function extractXmlTag(xml: string, tag: string): string | null {
  const re = new RegExp(`<${tag}[^>]*>([^<]+)</${tag}>`, 'i');
  const match = xml.match(re);
  return match ? match[1].trim() : null;
}

export async function importItzFile(file: File): Promise<ThemeItem> {
  const zip = await JSZip.loadAsync(file);

  // 1. Prefer native ChromaCraft theme.json inside the .itz archive
  const jsonEntry = zip.file('theme.json');
  if (jsonEntry) {
    const raw = await jsonEntry.async('text');
    const parsed = JSON.parse(raw);

    let wallpaper: string = parsed.wallpaper || 'gradient:swiss-paper';
    if (
      typeof wallpaper === 'string' &&
      !wallpaper.startsWith('/src/assets/images/') &&
      !wallpaper.startsWith('gradient:')
    ) {
      const wpEntry = zip.file('wallpaper/home_wallpaper.jpg') || zip.file('preview/preview_cover.jpg');
      if (wpEntry) {
        const wpBlob = await wpEntry.async('blob');
        wallpaper = await blobToDataUrl(wpBlob);
      }
    }

    return {
      id: parsed.id || `imported-${Date.now()}`,
      name: parsed.name || file.name.replace(/\.itz$/i, ''),
      tagline: parsed.tagline || 'Installed directly from .itz theme archive.',
      creator: parsed.creator || 'Imported .itz Package',
      category: parsed.category || 'Minimal',
      mode: parsed.mode === 'dark' ? 'dark' : 'light',
      wallpaper,
      palette: parsed.palette || {
        canvas: '#f4f6f9',
        surface: '#ffffff',
        ink: '#0f172a',
        muted: '#526074',
        accent: '#2563eb',
      },
      radius: parsed.radius || 'balanced',
      font: parsed.font || 'Bricolage Grotesque',
      iconStyle: parsed.iconStyle || 'tinted',
      lockStyle: parsed.lockStyle || 'editorial',
      likes: 1,
      downloads: 1,
      createdAt: new Date().toISOString(),
    };
  }

  // 2. Fallback: Parse generic external .itz file (description.xml + embedded wallpaper)
  const descEntry = zip.file('description.xml');
  const descXml = descEntry ? await descEntry.async('text') : '';
  const title = extractXmlTag(descXml, 'title') || file.name.replace(/\.itz$/i, '');
  const designer =
    extractXmlTag(descXml, 'designer') ||
    extractXmlTag(descXml, 'author') ||
    'External .itz Creator';

  let wallpaper = 'gradient:midnight-cobalt';
  const imageFile = Object.values(zip.files).find(
    (entry) =>
      !entry.dir &&
      /\.(jpe?g|png|webp)$/i.test(entry.name) &&
      (/wallpaper/i.test(entry.name) || /preview/i.test(entry.name))
  );

  if (imageFile) {
    const wpBlob = await imageFile.async('blob');
    wallpaper = await blobToDataUrl(wpBlob);
  }

  return {
    id: `itz-${Date.now()}`,
    name: title.slice(0, 48),
    tagline: 'Installed from external .itz package with Wallpaper, Lock, Icons & Font.',
    creator: designer.slice(0, 40),
    category: 'Editorial',
    mode: 'dark',
    wallpaper,
    palette: {
      canvas: '#0f1219',
      surface: '#171c26',
      ink: '#f3f4f6',
      muted: '#9ca3af',
      accent: '#3b82f6',
    },
    radius: 'balanced',
    font: 'Outfit',
    iconStyle: 'tinted',
    lockStyle: 'editorial',
    likes: 1,
    downloads: 1,
    createdAt: new Date().toISOString(),
  };
}
