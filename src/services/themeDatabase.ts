import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { DEFAULT_THEMES } from '../data/defaultThemes';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
  signInWithGoogle,
} from '../firebase';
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
import type { ThemeWithPermissions } from '../components/ThemeInspectorModal';

const THEMES_COLLECTION = 'themes';
const WALLPAPER_RE = /^(\/src\/assets\/images\/|gradient:)[a-zA-Z0-9_\-.]+$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export interface SaveThemeDraft {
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
}

function sanitizeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${base || 'theme'}-${rand}`;
}

function sanitizeDraft(draft: SaveThemeDraft): SaveThemeDraft {
  const safeHex = (val: string, fallback: string) =>
    HEX_COLOR_RE.test(val) ? val : fallback;

  return {
    name: draft.name.trim().slice(0, 48),
    tagline: draft.tagline.trim().slice(0, 140),
    creator: draft.creator.trim().slice(0, 40),
    category: draft.category,
    mode: draft.mode,
    wallpaper: WALLPAPER_RE.test(draft.wallpaper)
      ? draft.wallpaper.slice(0, 240)
      : 'gradient:sage-studio',
    palette: {
      canvas: safeHex(draft.palette.canvas, '#f5f6f8'),
      surface: safeHex(draft.palette.surface, '#ffffff'),
      ink: safeHex(draft.palette.ink, '#111318'),
      muted: safeHex(draft.palette.muted, '#5c6370'),
      accent: safeHex(draft.palette.accent, '#2563eb'),
    },
    radius: draft.radius,
    font: draft.font,
    iconStyle: draft.iconStyle ?? 'tinted',
    lockStyle: draft.lockStyle ?? 'editorial',
  };
}

function mapFirestoreDoc(id: string, raw: Record<string, unknown>): ThemeWithPermissions {
  const createdRaw = raw.createdAt;
  const createdAt =
    createdRaw instanceof Timestamp
      ? createdRaw.toDate().toISOString()
      : typeof createdRaw === 'string'
        ? createdRaw
        : new Date().toISOString();

  const currentUid = auth?.currentUser?.uid;
  const ownerUid = typeof raw.ownerUid === 'string' ? raw.ownerUid : '';
  const isOfficial = Boolean(raw.isOfficial);

  return {
    id,
    name: String(raw.name ?? 'Untitled Theme'),
    tagline: String(raw.tagline ?? ''),
    creator: String(raw.creator ?? 'Community Creator'),
    category: (raw.category as ThemeCategory) ?? 'Minimal',
    mode: raw.mode === 'dark' ? 'dark' : 'light',
    wallpaper: String(raw.wallpaper ?? 'gradient:sage-studio'),
    palette: (raw.palette as ThemePalette) ?? {
      canvas: '#f5f6f8',
      surface: '#ffffff',
      ink: '#111318',
      muted: '#5c6370',
      accent: '#2563eb',
    },
    radius: (raw.radius as RadiusPreset) ?? 'balanced',
    font: (raw.font as FontPreset) ?? 'Bricolage Grotesque',
    iconStyle: (raw.iconStyle as IconStyle) ?? 'tinted',
    lockStyle: (raw.lockStyle as LockStyle) ?? 'editorial',
    likes: typeof raw.likes === 'number' ? raw.likes : 1,
    downloads: typeof raw.downloads === 'number' ? raw.downloads : 1,
    featured: Boolean(raw.featured),
    isOfficial,
    createdAt,
    canDelete: Boolean(currentUid && ownerUid && currentUid === ownerUid && !isOfficial),
  };
}

function mergeWithDefaults(remoteThemes: ThemeWithPermissions[]): ThemeWithPermissions[] {
  const seen = new Set(remoteThemes.map((t) => t.id));
  const defaults = DEFAULT_THEMES.filter((t) => !seen.has(t.id));
  return [...remoteThemes, ...defaults];
}

export async function fetchOnlineThemes(
  creatorToken: string
): Promise<ThemeWithPermissions[]> {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, THEMES_COLLECTION),
        orderBy('createdAt', 'desc'),
        limit(60)
      );
      const snap = await getDocs(q);
      const docs = snap.docs.map((d) =>
        mapFirestoreDoc(d.id, d.data() as Record<string, unknown>)
      );
      return mergeWithDefaults(docs);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, THEMES_COLLECTION);
    }
  }

  const response = await fetch('/api/themes', {
    headers: { 'x-creator-token': creatorToken },
  });
  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}`);
  }
  const data = await response.json();
  return Array.isArray(data.themes) ? data.themes : DEFAULT_THEMES;
}

export function subscribeToFirebaseThemes(
  onThemes: (themes: ThemeWithPermissions[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe | null {
  if (!isFirebaseConfigured || !db) return null;

  const q = query(
    collection(db, THEMES_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(60)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const remoteThemes = snapshot.docs.map((d) =>
        mapFirestoreDoc(d.id, d.data() as Record<string, unknown>)
      );
      onThemes(mergeWithDefaults(remoteThemes));
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, THEMES_COLLECTION);
      }
    }
  );
}

/**
 * Complete Theme Save function:
 * Saves a newly created theme to Firebase Firestore `/themes/{themeId}` when configured,
 * or to the Express `/api/themes` backend otherwise.
 */
export async function saveThemeToDatabase(
  draft: SaveThemeDraft,
  creatorToken: string
): Promise<ThemeWithPermissions> {
  const clean = sanitizeDraft(draft);

  if (isFirebaseConfigured && db) {
    const themeId = sanitizeSlug(clean.name);
    const docPath = `${THEMES_COLLECTION}/${themeId}`;
    const buildPayload = (ownerUid: string) => ({
      name: clean.name,
      tagline: clean.tagline,
      creator: clean.creator,
      category: clean.category,
      mode: clean.mode,
      wallpaper: clean.wallpaper,
      palette: clean.palette,
      radius: clean.radius,
      font: clean.font,
      iconStyle: clean.iconStyle,
      lockStyle: clean.lockStyle,
      likes: 1,
      downloads: 1,
      isOfficial: false,
      ownerUid,
      createdAt: serverTimestamp(),
    });

    try {
      const initialOwner = auth?.currentUser?.uid || creatorToken;
      await setDoc(doc(db, THEMES_COLLECTION, themeId), buildPayload(initialOwner));
      return {
        id: themeId,
        ...clean,
        likes: 1,
        downloads: 1,
        featured: false,
        isOfficial: false,
        createdAt: new Date().toISOString(),
        canDelete: true,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message.toLowerCase() : '';
      if (msg.includes('permission') && auth && !auth.currentUser) {
        try {
          const user = await signInWithGoogle();
          if (user) {
            await setDoc(doc(db, THEMES_COLLECTION, themeId), buildPayload(user.uid));
            return {
              id: themeId,
              ...clean,
              likes: 1,
              downloads: 1,
              featured: false,
              isOfficial: false,
              createdAt: new Date().toISOString(),
              canDelete: true,
            };
          }
        } catch (retryError) {
          handleFirestoreError(retryError, OperationType.CREATE, docPath);
        }
      }
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }

  const res = await fetch('/api/themes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...clean, creatorToken }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Could not save theme online.');
  }
  const data = await res.json();
  return data.theme as ThemeWithPermissions;
}

export async function recordThemeDownloadInDatabase(themeId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    const docPath = `${THEMES_COLLECTION}/${themeId}`;
    try {
      await updateDoc(doc(db, THEMES_COLLECTION, themeId), {
        downloads: increment(1),
      });
      return;
    } catch {
      // Curated built-in themes may not have a Firestore doc yet; skip silently
      return;
    }
  }

  try {
    await fetch(`/api/themes/${encodeURIComponent(themeId)}/download`, {
      method: 'POST',
    });
  } catch {
    // non-blocking counter update
  }
}

export async function toggleThemeLikeInDatabase(
  themeId: string,
  action: 'like' | 'unlike'
): Promise<void> {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, THEMES_COLLECTION, themeId), {
        likes: increment(action === 'like' ? 1 : -1),
      });
      return;
    } catch {
      return;
    }
  }

  try {
    await fetch(`/api/themes/${encodeURIComponent(themeId)}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
  } catch {
    // optimistic UI preserved
  }
}

export async function deleteThemeFromDatabase(
  themeId: string,
  creatorToken: string
): Promise<boolean> {
  if (isFirebaseConfigured && db) {
    const docPath = `${THEMES_COLLECTION}/${themeId}`;
    try {
      await deleteDoc(doc(db, THEMES_COLLECTION, themeId));
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }

  const res = await fetch(`/api/themes/${encodeURIComponent(themeId)}`, {
    method: 'DELETE',
    headers: { 'x-creator-token': creatorToken },
  });
  return res.ok;
}

export function getActiveDatabaseMode(): 'firebase' | 'server' {
  return isFirebaseConfigured && db ? 'firebase' : 'server';
}

export type { ThemeItem };
