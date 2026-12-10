/**
 * Farbwerte des Spielfelds.
 *
 * Alle Farben des Bretts stehen hier an einer Stelle, damit sich der Kontrast
 * gesammelt pruefen laesst — und weil genau dieses Objekt spaeter der
 * Anknuepfungspunkt fuer Skins ist (siehe ROADMAP.md): Ein Skin wird ein
 * weiteres `BoardTheme`, der Zeichencode bleibt unberuehrt.
 *
 * Das helle Thema ist mit der Einstellung „Erscheinungsbild" entfallen.
 *
 * `DARK_THEME` ist das Standard-Set „Nachtmeer". Die Skin-Sets stehen unten.
 */
import { SKIN_SETS, DEFAULT_SKIN_SET } from '../config/skins.ts';
import type { SkinSelection } from '../core/skins.ts';
import { oklch, oklchAlpha } from './color.ts';

export interface BoardTheme {
  /** `null`: kein eigener Grund, der Verlauf des App-Hintergrunds scheint durch. */
  readonly background: string | null;
  /** Weicher Lichtschein in der Brettmitte, `null` fuer keinen. */
  readonly backgroundGlow: string | null;
  /** Farbe eines ruhigen Sternenfelds auf dem Spielfeld, `null` fuer keins. */
  readonly stars: string | null;
  readonly grid: string;
  readonly island: string;
  /** Heller Glanz oben links auf der Insel, gibt ihr Koerper. */
  readonly islandHighlight: string;
  readonly islandBorder: string;
  readonly islandText: string;
  readonly islandSatisfied: string;
  readonly islandSatisfiedHighlight: string;
  readonly islandSatisfiedBorder: string;
  readonly islandSatisfiedText: string;
  readonly islandError: string;
  readonly islandErrorHighlight: string;
  readonly islandErrorBorder: string;
  readonly islandErrorText: string;
  readonly selection: string;
  readonly bridge: string;
  /** Weicher Schein unter jeder Bruecke. */
  readonly bridgeGlow: string;
  readonly bridgePreview: string;
  readonly hint: string;
  /** Gesperrte Zelle, ueber die keine Bruecke laeuft. */
  readonly wall: string;
  readonly wallHighlight: string;
  readonly wallBorder: string;
  /** Fragezeichen einer Insel mit verborgener Zahl. */
  readonly islandUnknownText: string;
  /** Hintergrund hinter Abzeichen wie dem Haekchen im Farbenblind-Modus. */
  readonly badgeOutline: string;
}

export const DARK_THEME: BoardTheme = {
  background: null,
  backgroundGlow: null,
  stars: null,
  grid: '#2a3a55',
  island: '#16233a',
  islandHighlight: '#25395a',
  islandBorder: '#5b7396',
  islandText: '#eaf2ff',
  islandSatisfied: '#0b5e4b',
  islandSatisfiedHighlight: '#128a6c',
  islandSatisfiedBorder: '#34d399',
  islandSatisfiedText: '#e3fff4',
  islandError: '#6e1a2a',
  islandErrorHighlight: '#9b2a3f',
  islandErrorBorder: '#fb7185',
  islandErrorText: '#ffe4e8',
  selection: '#38bdf8',
  bridge: '#b4c4dc',
  bridgeGlow: 'rgba(148, 197, 255, 0.16)',
  bridgePreview: '#38bdf8',
  hint: '#fbbf24',
  wall: '#2b3a52',
  wallHighlight: '#3d5172',
  wallBorder: '#6b84a8',
  islandUnknownText: '#fbbf24',
  badgeOutline: '#0f172a',
};

// ---------------------------------------------------------------------------
// Skin-Sets
//
// Jede Gruppe liefert nur ihre eigenen Farben. Die Bedeutungsfarben — fertig
// (gruen), zu viel (rot), Tipp und „?" (bernstein) — gehoeren zu keiner Gruppe
// und sind in jedem Set gleich: Ein Skin aendert das Aussehen, nie die
// Bedeutung. `theme.test.ts` prueft das fuer jedes Set ueber Kontrastwerte.

export type IslandColors = Pick<
  BoardTheme,
  'island' | 'islandHighlight' | 'islandBorder' | 'islandText' | 'selection'
>;
export type BridgeColors = Pick<BoardTheme, 'bridge' | 'bridgeGlow' | 'bridgePreview'>;
export type WallColors = Pick<BoardTheme, 'wall' | 'wallHighlight' | 'wallBorder'>;
export type BoardColors = Pick<BoardTheme, 'background' | 'backgroundGlow' | 'grid' | 'stars'>;

/** Farben der Loesungs-Animation: Hauptton und zweiter Ton fuer Funken. */
export interface EffectColors {
  readonly primary: string;
  readonly secondary: string;
}

export interface SkinPalette {
  readonly islands: IslandColors;
  readonly bridges: BridgeColors;
  readonly walls: WallColors;
  readonly board: BoardColors;
  readonly effect: EffectColors;
}

const NIGHT_SEA: SkinPalette = {
  islands: {
    island: DARK_THEME.island,
    islandHighlight: DARK_THEME.islandHighlight,
    islandBorder: DARK_THEME.islandBorder,
    islandText: DARK_THEME.islandText,
    selection: DARK_THEME.selection,
  },
  bridges: {
    bridge: DARK_THEME.bridge,
    bridgeGlow: DARK_THEME.bridgeGlow,
    bridgePreview: DARK_THEME.bridgePreview,
  },
  walls: {
    wall: DARK_THEME.wall,
    wallHighlight: DARK_THEME.wallHighlight,
    wallBorder: DARK_THEME.wallBorder,
  },
  board: {
    background: DARK_THEME.background,
    backgroundGlow: DARK_THEME.backgroundGlow,
    grid: DARK_THEME.grid,
    stars: DARK_THEME.stars,
  },
  effect: { primary: DARK_THEME.selection, secondary: DARK_THEME.hint },
};

interface ColorSetOptions {
  /** Farbton in Grad (OKLCH). */
  readonly hue: number;
  /** Buntheit des Akzents. */
  readonly chroma: number;
  /**
   * Buntheit der Inselkoerper. Bei Rot und Gruen bewusst klein: Die Insel darf
   * nicht wie „zu viel" oder „fertig" aussehen.
   */
  readonly islandChroma: number;
  /** Zweiter Farbton fuer Funken der Animation. */
  readonly sparkHue: number;
}

/**
 * Ein Farb-Set aus wenigen Zahlen. Gleiche Helligkeitsstufen fuer alle Sets,
 * damit jedes Set dieselbe Lesbarkeit hat wie „Nachtmeer".
 */
function colorSet({ hue, chroma, islandChroma, sparkHue }: ColorSetOptions): SkinPalette {
  return {
    islands: {
      island: oklch(0.25, islandChroma, hue),
      islandHighlight: oklch(0.34, islandChroma * 1.2, hue),
      islandBorder: oklch(0.6, chroma * 0.55, hue),
      islandText: oklch(0.96, 0.02, hue),
      selection: oklch(0.78, chroma, hue),
    },
    bridges: {
      bridge: oklch(0.83, chroma * 0.35, hue),
      bridgeGlow: oklchAlpha(0.75, chroma, hue, 0.16),
      bridgePreview: oklch(0.78, chroma, hue),
    },
    walls: {
      wall: oklch(0.32, islandChroma * 1.2, hue),
      wallHighlight: oklch(0.41, islandChroma * 1.4, hue),
      wallBorder: oklch(0.6, chroma * 0.5, hue),
    },
    board: {
      background: null,
      backgroundGlow: oklchAlpha(0.6, chroma, hue, 0.07),
      grid: oklch(0.38, chroma * 0.35, hue),
      stars: null,
    },
    effect: { primary: oklch(0.8, chroma, hue), secondary: oklch(0.85, 0.13, sparkHue) },
  };
}

/**
 * „Weltall": tiefes Violettblau, Bruecken als kuehle Lichtstrahlen, ein
 * ruhiges Sternenfeld als Grund. Inseln und Mauern sind Grafiken (`skinArt.ts`); die Farben hier gelten fuer
 * Ziffern, Ringe und als Rueckfall, falls ein Bild nicht laedt.
 */
const SPACE: SkinPalette = {
  islands: {
    island: oklch(0.24, 0.06, 285),
    islandHighlight: oklch(0.34, 0.08, 285),
    islandBorder: oklch(0.7, 0.1, 285),
    islandText: '#ffffff',
    selection: oklch(0.82, 0.13, 220),
  },
  bridges: {
    bridge: oklch(0.88, 0.08, 220),
    bridgeGlow: oklchAlpha(0.75, 0.15, 220, 0.28),
    bridgePreview: oklch(0.82, 0.13, 220),
  },
  walls: {
    wall: oklch(0.3, 0.05, 260),
    wallHighlight: oklch(0.4, 0.06, 260),
    wallBorder: oklch(0.65, 0.08, 230),
  },
  board: {
    background: null,
    backgroundGlow: oklchAlpha(0.55, 0.15, 300, 0.12),
    grid: oklch(0.5, 0.06, 280),
    stars: '#e6e9ff',
  },
  effect: { primary: oklch(0.88, 0.1, 220), secondary: '#fff1a8' },
};

/** Grundgeruest der Themen-Sets: Ziffern weiss, Rest aus wenigen Farben. */
function themeSet(o: {
  readonly hue: number;
  readonly accent: string;
  readonly bridge: string;
  readonly glow: string;
  readonly wallHue: number;
  readonly boardGlow: string | null;
  readonly grid: string;
  readonly stars: string | null;
  readonly spark: string;
}): SkinPalette {
  return {
    islands: {
      island: oklch(0.25, 0.05, o.hue),
      islandHighlight: oklch(0.35, 0.07, o.hue),
      islandBorder: oklch(0.7, 0.09, o.hue),
      islandText: '#ffffff',
      selection: o.accent,
    },
    bridges: { bridge: o.bridge, bridgeGlow: o.glow, bridgePreview: o.accent },
    walls: {
      wall: oklch(0.32, 0.04, o.wallHue),
      wallHighlight: oklch(0.42, 0.05, o.wallHue),
      wallBorder: oklch(0.66, 0.07, o.wallHue),
    },
    board: { background: null, backgroundGlow: o.boardGlow, grid: o.grid, stars: o.stars },
    effect: { primary: o.accent, secondary: o.spark },
  };
}

/** „Winter": Eis und Schnee, das Sternenfeld wird zu feinem Schneegestoeber. */
const WINTER = themeSet({
  hue: 235,
  accent: oklch(0.86, 0.09, 225),
  bridge: oklch(0.93, 0.035, 230),
  glow: oklchAlpha(0.85, 0.1, 225, 0.3),
  wallHue: 230,
  boardGlow: oklchAlpha(0.7, 0.08, 230, 0.12),
  grid: oklch(0.52, 0.05, 240),
  stars: '#f2f8ff',
  spark: '#ffffff',
});

/** „Unterwasser": tiefes Meeresblau, Bruecken wie Lichtstreifen im Wasser. */
const UNDERWATER = themeSet({
  hue: 225,
  accent: oklch(0.83, 0.11, 205),
  bridge: oklch(0.88, 0.08, 205),
  glow: oklchAlpha(0.75, 0.12, 205, 0.28),
  wallHue: 240,
  boardGlow: oklchAlpha(0.6, 0.1, 210, 0.14),
  grid: oklch(0.48, 0.06, 220),
  stars: '#bfe3ff',
  spark: '#e8fbff',
});

/** „Japan": Indigo-Nacht, Bruecken wie Reispapier, Akzent in Kirschbluete. */
const JAPAN = themeSet({
  hue: 275,
  accent: oklch(0.83, 0.1, 345),
  bridge: oklch(0.93, 0.03, 300),
  glow: oklchAlpha(0.8, 0.09, 345, 0.25),
  wallHue: 270,
  boardGlow: oklchAlpha(0.6, 0.1, 280, 0.12),
  grid: oklch(0.5, 0.06, 280),
  stars: null,
  spark: '#fff4d6',
});

/** „Retro": Neon-Magenta und Cyan wie an einem alten Spielautomaten. */
const RETRO = themeSet({
  hue: 310,
  accent: oklch(0.84, 0.13, 200),
  bridge: oklch(0.88, 0.11, 200),
  glow: oklchAlpha(0.8, 0.14, 200, 0.32),
  wallHue: 290,
  boardGlow: oklchAlpha(0.6, 0.17, 330, 0.12),
  grid: oklch(0.5, 0.12, 320),
  stars: null,
  spark: oklch(0.85, 0.15, 330),
});

/** Paletten aller Farb-Sets. Neues Set: Eintrag hier, in `SKIN_SETS` und in `index.css`. */
export const SKIN_PALETTES: Readonly<Record<string, SkinPalette>> = {
  'night-sea': NIGHT_SEA,
  ember: colorSet({ hue: 32, chroma: 0.16, islandChroma: 0.014, sparkHue: 70 }),
  forest: colorSet({ hue: 140, chroma: 0.14, islandChroma: 0.014, sparkHue: 100 }),
  amethyst: colorSet({ hue: 300, chroma: 0.15, islandChroma: 0.05, sparkHue: 340 }),
  glacier: colorSet({ hue: 205, chroma: 0.11, islandChroma: 0.04, sparkHue: 250 }),
  moonlight: colorSet({ hue: 265, chroma: 0.03, islandChroma: 0.012, sparkHue: 90 }),
  sakura: colorSet({ hue: 350, chroma: 0.13, islandChroma: 0.04, sparkHue: 30 }),
  space: SPACE,
  winter: WINTER,
  underwater: UNDERWATER,
  japan: JAPAN,
  retro: RETRO,
};

function palette(id: string): SkinPalette {
  return SKIN_PALETTES[id] ?? SKIN_PALETTES[DEFAULT_SKIN_SET] ?? NIGHT_SEA;
}

/**
 * Setzt das Brett-Thema aus der Wahl je Gruppe zusammen. Die Bedeutungsfarben
 * kommen immer aus `DARK_THEME`.
 */
export function composeBoardTheme(selection: SkinSelection): BoardTheme {
  return {
    ...DARK_THEME,
    ...palette(selection.board).board,
    ...palette(selection.islands).islands,
    ...palette(selection.bridges).bridges,
    ...palette(selection.walls).walls,
  };
}

export function effectColors(setId: string): EffectColors {
  return palette(setId).effect;
}

/** Alle Kennungen, zu denen es eine Palette geben muss. */
export const PALETTE_SET_IDS: readonly string[] = SKIN_SETS.map((set) => set.id);
