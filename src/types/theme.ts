export type ThemeCategory =
  | 'Minimal'
  | 'Editorial'
  | 'Dark Mode'
  | 'Nature'
  | 'Architectural';

export type ThemeMode = 'light' | 'dark';

export type RadiusPreset = 'sharp' | 'balanced' | 'soft';

export type FontPreset =
  | 'Bricolage Grotesque'
  | 'Plus Jakarta Sans'
  | 'Fraunces'
  | 'Outfit'
  | 'DM Sans';

export interface ThemePalette {
  canvas: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
}

export interface ThemeItem {
  id: string;
  name: string;
  tagline: string;
  creator: string;
  category: ThemeCategory;
  mode: ThemeMode;
  wallpaper: string; // '/src/assets/images/...' or 'gradient:<id>'
  palette: ThemePalette;
  radius: RadiusPreset;
  font: FontPreset;
  likes: number;
  downloads: number;
  featured?: boolean;
  isOfficial?: boolean;
  createdAt: string;
  ownerTokenHash?: string;
}

export interface CreateThemeInput {
  name: string;
  tagline: string;
  creator: string;
  category: ThemeCategory;
  mode: ThemeMode;
  wallpaper: string;
  palette: ThemePalette;
  radius: RadiusPreset;
  font: FontPreset;
  creatorToken: string;
}

export interface WallpaperOption {
  id: string;
  label: string;
  value: string;
  kind: 'image' | 'gradient';
  previewGradient: string;
}
