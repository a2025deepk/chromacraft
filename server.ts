import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { DEFAULT_THEMES } from './src/data/defaultThemes.ts';
import type {
  FontPreset,
  IconStyle,
  LockStyle,
  RadiusPreset,
  ThemeCategory,
  ThemeItem,
  ThemeMode,
} from './src/types/theme.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'themes.json');

const ALLOWED_CATEGORIES: ThemeCategory[] = [
  'Minimal',
  'Editorial',
  'Dark Mode',
  'Nature',
  'Architectural',
];
const ALLOWED_MODES: ThemeMode[] = ['light', 'dark'];
const ALLOWED_RADII: RadiusPreset[] = ['sharp', 'balanced', 'soft'];
const ALLOWED_ICON_STYLES: IconStyle[] = ['tinted', 'minimal', 'outlined'];
const ALLOWED_LOCK_STYLES: LockStyle[] = ['editorial', 'centered', 'compact'];
const ALLOWED_FONTS: FontPreset[] = [
  'Bricolage Grotesque',
  'Plus Jakarta Sans',
  'Fraunces',
  'Outfit',
  'DM Sans',
];
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex').slice(0, 24);
}

function ensureStore(): ThemeItem[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_THEMES, null, 2), 'utf8');
      return [...DEFAULT_THEMES];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const existingIds = new Set(parsed.map((item: ThemeItem) => item.id));
      const missingDefaults = DEFAULT_THEMES.filter((t) => !existingIds.has(t.id));
      if (missingDefaults.length > 0) {
        const merged = [...missingDefaults, ...(parsed as ThemeItem[])];
        saveStore(merged);
        return merged;
      }
      return parsed as ThemeItem[];
    }
  } catch (err) {
    console.error('Failed to read theme store, falling back to defaults:', err);
  }
  return [...DEFAULT_THEMES];
}

function saveStore(themes: ThemeItem[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(themes, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.error('Failed to persist theme store:', err);
  }
}

function isSafeWallpaper(val: unknown): val is string {
  if (typeof val !== 'string' || val.length === 0 || val.length > 240) {
    return false;
  }
  return val.startsWith('/src/assets/images/') || val.startsWith('gradient:');
}

function stripPrivateFields(theme: ThemeItem, requesterHash?: string) {
  const { ownerTokenHash, ...publicFields } = theme;
  return {
    ...publicFields,
    canDelete: Boolean(
      requesterHash && ownerTokenHash && ownerTokenHash === requesterHash && !theme.isOfficial
    ),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  let themes: ThemeItem[] = ensureStore();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // GET /api/themes - List online themes with optional search/filter/sort
  app.get('/api/themes', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const mode = typeof req.query.mode === 'string' ? req.query.mode : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
    const token = typeof req.headers['x-creator-token'] === 'string' ? req.headers['x-creator-token'] : '';
    const requesterHash = token ? hashToken(token) : undefined;

    let result = [...themes];

    if (category && category !== 'All') {
      result = result.filter((t) => t.category === category);
    }
    if (mode === 'light' || mode === 'dark') {
      result = result.filter((t) => t.mode === mode);
    }
    if (q) {
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.tagline.toLowerCase().includes(q) ||
          t.creator.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    if (sort === 'downloads') {
      result.sort((a, b) => b.downloads - a.downloads);
    } else if (sort === 'trending') {
      result.sort((a, b) => b.likes * 3 + b.downloads * 0.2 - (a.likes * 3 + a.downloads * 0.2));
    } else {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json({
      themes: result.map((t) => stripPrivateFields(t, requesterHash)),
      total: result.length,
    });
  });

  // GET /api/themes/:id - Fetch single theme
  app.get('/api/themes/:id', (req, res) => {
    const found = themes.find((t) => t.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Theme not found' });
      return;
    }
    const token = typeof req.headers['x-creator-token'] === 'string' ? req.headers['x-creator-token'] : '';
    const requesterHash = token ? hashToken(token) : undefined;
    res.json({ theme: stripPrivateFields(found, requesterHash) });
  });

  // POST /api/themes - Publish a custom theme online
  app.post('/api/themes', (req, res) => {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const tagline = typeof body.tagline === 'string' ? body.tagline.trim() : '';
    const creator = typeof body.creator === 'string' ? body.creator.trim() : '';
    const category = body.category as ThemeCategory;
    const mode = body.mode as ThemeMode;
    const radius = body.radius as RadiusPreset;
    const font = body.font as FontPreset;
    const iconStyle: IconStyle = ALLOWED_ICON_STYLES.includes(body.iconStyle)
      ? body.iconStyle
      : 'tinted';
    const lockStyle: LockStyle = ALLOWED_LOCK_STYLES.includes(body.lockStyle)
      ? body.lockStyle
      : 'editorial';
    const wallpaper = body.wallpaper;
    const palette = body.palette;
    const creatorToken = typeof body.creatorToken === 'string' ? body.creatorToken.trim() : '';

    if (name.length < 2 || name.length > 48) {
      res.status(400).json({ error: 'Theme name must be between 2 and 48 characters.' });
      return;
    }
    if (tagline.length < 4 || tagline.length > 140) {
      res.status(400).json({ error: 'Description must be between 4 and 140 characters.' });
      return;
    }
    if (creator.length < 2 || creator.length > 40) {
      res.status(400).json({ error: 'Creator name must be between 2 and 40 characters.' });
      return;
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Invalid category.' });
      return;
    }
    if (!ALLOWED_MODES.includes(mode)) {
      res.status(400).json({ error: 'Invalid mode.' });
      return;
    }
    if (!ALLOWED_RADII.includes(radius)) {
      res.status(400).json({ error: 'Invalid corner radius preset.' });
      return;
    }
    if (!ALLOWED_FONTS.includes(font)) {
      res.status(400).json({ error: 'Invalid font preset.' });
      return;
    }
    if (!isSafeWallpaper(wallpaper)) {
      res.status(400).json({ error: 'Invalid wallpaper selection.' });
      return;
    }
    if (
      !palette ||
      !HEX_COLOR_RE.test(palette.canvas) ||
      !HEX_COLOR_RE.test(palette.surface) ||
      !HEX_COLOR_RE.test(palette.ink) ||
      !HEX_COLOR_RE.test(palette.muted) ||
      !HEX_COLOR_RE.test(palette.accent)
    ) {
      res.status(400).json({ error: 'All palette colors must be valid 6-digit hex values.' });
      return;
    }

    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 28);
    const id = `${slugBase || 'theme'}-${crypto.randomBytes(3).toString('hex')}`;
    const ownerTokenHash = creatorToken ? hashToken(creatorToken) : undefined;

    const created: ThemeItem = {
      id,
      name,
      tagline,
      creator,
      category,
      mode,
      wallpaper,
      palette: {
        canvas: palette.canvas,
        surface: palette.surface,
        ink: palette.ink,
        muted: palette.muted,
        accent: palette.accent,
      },
      radius,
      font,
      iconStyle,
      lockStyle,
      likes: 1,
      downloads: 1,
      featured: false,
      isOfficial: false,
      createdAt: new Date().toISOString(),
      ownerTokenHash,
    };

    themes = [created, ...themes].slice(0, 120);
    saveStore(themes);

    res.status(201).json({ theme: stripPrivateFields(created, ownerTokenHash) });
  });

  // POST /api/themes/:id/like - Toggle like count
  app.post('/api/themes/:id/like', (req, res) => {
    const idx = themes.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Theme not found' });
      return;
    }
    const action = req.body?.action === 'unlike' ? 'unlike' : 'like';
    const current = themes[idx];
    const nextLikes = Math.max(0, current.likes + (action === 'like' ? 1 : -1));
    themes[idx] = { ...current, likes: nextLikes };
    saveStore(themes);
    res.json({ id: current.id, likes: nextLikes });
  });

  // POST /api/themes/:id/download - Increment downloads/applies
  app.post('/api/themes/:id/download', (req, res) => {
    const idx = themes.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Theme not found' });
      return;
    }
    const current = themes[idx];
    const nextDownloads = current.downloads + 1;
    themes[idx] = { ...current, downloads: nextDownloads };
    saveStore(themes);
    res.json({ id: current.id, downloads: nextDownloads });
  });

  // DELETE /api/themes/:id - Delete a user-published theme
  app.delete('/api/themes/:id', (req, res) => {
    const idx = themes.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Theme not found' });
      return;
    }
    const target = themes[idx];
    const token = typeof req.headers['x-creator-token'] === 'string' ? req.headers['x-creator-token'] : '';
    const requesterHash = token ? hashToken(token) : '';
    if (target.isOfficial || !target.ownerTokenHash || target.ownerTokenHash !== requesterHash) {
      res.status(403).json({ error: 'You can only delete themes published from this browser.' });
      return;
    }
    themes = themes.filter((t) => t.id !== target.id);
    saveStore(themes);
    res.json({ deleted: true, id: target.id });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ChromaCraft server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
