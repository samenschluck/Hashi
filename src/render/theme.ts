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
import type { BoardPattern } from './boardPatterns.ts';
import type { BridgeStyle } from './bridgeStyles.ts';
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
  /** Art der Bruecken (`bridgeStyles.ts`); Tipp und Vorschau bleiben Linien. */
  readonly bridgeStyle: BridgeStyle;
  /** Zweite Farbe der Brueckenart, etwa die Fugen der Planken. */
  readonly bridgeAccent: string;
  /** Muster des Spielfeld-Grunds (`boardPatterns.ts`). */
  readonly boardPattern: BoardPattern;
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
  bridgeStyle: 'line',
  bridgeAccent: '#0f172a',
  boardPattern: 'dots',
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
export type BridgeColors = Pick<BoardTheme, 'bridge' | 'bridgeGlow' | 'bridgePreview'> &
  Partial<Pick<BoardTheme, 'bridgeStyle' | 'bridgeAccent'>>;
export type WallColors = Pick<BoardTheme, 'wall' | 'wallHighlight' | 'wallBorder'>;
export type BoardColors = Pick<BoardTheme, 'background' | 'backgroundGlow' | 'grid' | 'stars'> &
  Partial<Pick<BoardTheme, 'boardPattern'>>;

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
  readonly bridgeStyle?: BridgeStyle;
  readonly bridgeAccent?: string;
  readonly pattern?: BoardPattern;
}): SkinPalette {
  return {
    islands: {
      island: oklch(0.25, 0.05, o.hue),
      islandHighlight: oklch(0.35, 0.07, o.hue),
      islandBorder: oklch(0.7, 0.09, o.hue),
      islandText: '#ffffff',
      selection: o.accent,
    },
    bridges: {
      bridge: o.bridge,
      bridgeGlow: o.glow,
      bridgePreview: o.accent,
      ...(o.bridgeStyle ? { bridgeStyle: o.bridgeStyle } : {}),
      ...(o.bridgeAccent !== undefined ? { bridgeAccent: o.bridgeAccent } : {}),
    },
    walls: {
      wall: oklch(0.32, 0.04, o.wallHue),
      wallHighlight: oklch(0.42, 0.05, o.wallHue),
      wallBorder: oklch(0.66, 0.07, o.wallHue),
    },
    board: {
      background: null,
      backgroundGlow: o.boardGlow,
      grid: o.grid,
      stars: o.stars,
      ...(o.pattern ? { boardPattern: o.pattern } : {}),
    },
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

// --- Sets aus Tagesraetsel-Serien und Erfolgen -------------------------------

/** Kurzform fuer die vielen Themen-Sets unten: Farbton plus Akzent. */
function quickSet(o: {
  readonly hue: number;
  readonly accentHue: number;
  readonly accentChroma?: number;
  readonly wallHue?: number;
  readonly stars?: string | null;
  readonly spark: string;
  readonly bridgeStyle?: BridgeStyle;
  readonly bridge?: string;
  readonly bridgeAccent?: string;
  readonly pattern?: BoardPattern;
}): SkinPalette {
  const chroma = o.accentChroma ?? 0.11;
  return themeSet({
    hue: o.hue,
    accent: oklch(0.84, chroma, o.accentHue),
    bridge: o.bridge ?? oklch(0.9, chroma * 0.5, o.accentHue),
    glow: oklchAlpha(0.8, chroma, o.accentHue, 0.26),
    wallHue: o.wallHue ?? o.hue,
    boardGlow: oklchAlpha(0.6, chroma, o.hue, 0.12),
    grid: oklch(0.5, 0.06, o.hue),
    stars: o.stars ?? null,
    spark: o.spark,
    ...(o.bridgeStyle ? { bridgeStyle: o.bridgeStyle } : {}),
    ...(o.bridgeAccent !== undefined ? { bridgeAccent: o.bridgeAccent } : {}),
    ...(o.pattern ? { pattern: o.pattern } : {}),
  });
}

const ROPE_BRIDGE = { bridge: oklch(0.9, 0.035, 85), bridgeAccent: oklch(0.6, 0.05, 65) };
const GOLD_BRIDGE = { bridge: oklch(0.92, 0.08, 100), bridgeAccent: '#fffbea' };

const STREAK_AND_ACHIEVEMENT_SETS: Readonly<Record<string, SkinPalette>> = {
  autumn: quickSet({ hue: 50, accentHue: 65, spark: '#fde68a', wallHue: 45 }),
  'fairy-forest': quickSet({ hue: 290, accentHue: 300, spark: '#fff3b0', bridgeStyle: 'dots' }),
  'cyber-city': quickSet({
    hue: 280,
    accentHue: 200,
    accentChroma: 0.13,
    spark: oklch(0.8, 0.17, 330),
    pattern: 'graph',
  }),
  constellations: quickSet({
    hue: 260,
    accentHue: 230,
    spark: '#fff6cf',
    stars: '#e8ecff',
    bridgeStyle: 'dots',
    pattern: 'starmap',
  }),
  gold: quickSet({
    hue: 260,
    accentHue: 95,
    spark: '#fffbea',
    bridgeStyle: 'gold',
    ...GOLD_BRIDGE,
  }),
  pirates: quickSet({
    hue: 235,
    accentHue: 75,
    spark: '#f6c945',
    bridgeStyle: 'rope',
    ...ROPE_BRIDGE,
  }),
  steampunk: quickSet({
    hue: 55,
    accentHue: 70,
    spark: '#e2e8f0',
    bridgeStyle: 'chains',
    bridge: oklch(0.88, 0.02, 250),
    bridgeAccent: oklch(0.3, 0.03, 60),
  }),
  'crystal-cave': quickSet({
    hue: 290,
    accentHue: 250,
    accentChroma: 0.12,
    spark: '#f0e7ff',
    wallHue: 300,
  }),
  'deep-glow': quickSet({
    hue: 250,
    accentHue: 215,
    accentChroma: 0.13,
    spark: oklch(0.85, 0.12, 300),
    stars: '#9cc8ff',
  }),
  volcano: quickSet({
    hue: 270,
    accentHue: 55,
    accentChroma: 0.14,
    spark: '#ffd27a',
    bridgeStyle: 'lava',
    bridge: oklch(0.76, 0.15, 48),
    bridgeAccent: '#fff1b8',
    wallHue: 30,
  }),
  egypt: quickSet({
    hue: 255,
    accentHue: 85,
    spark: '#93c5fd',
    stars: '#f2e6c8',
    bridgeStyle: 'planks',
    bridge: oklch(0.91, 0.03, 85),
    bridgeAccent: oklch(0.45, 0.05, 70),
  }),
  desert: quickSet({
    hue: 300,
    accentHue: 70,
    spark: '#e9d5ff',
    stars: '#fde7c7',
    bridgeStyle: 'rope',
    ...ROPE_BRIDGE,
    wallHue: 60,
  }),
  aurora: quickSet({
    hue: 230,
    accentHue: 190,
    accentChroma: 0.12,
    spark: oklch(0.82, 0.13, 300),
    stars: '#e6f6ff',
    bridgeStyle: 'rainbow',
  }),
  candy: quickSet({
    hue: 320,
    accentHue: 340,
    accentChroma: 0.12,
    spark: '#a5f3fc',
    bridgeStyle: 'rainbow',
  }),
};

/** Einzelteil: Nachtmeer, nur die eigene Gruppe anders. */
function item(override: {
  readonly bridges?: Partial<BridgeColors>;
  readonly board?: Partial<BoardColors>;
  readonly effect?: EffectColors;
}): SkinPalette {
  return {
    ...NIGHT_SEA,
    bridges: { ...NIGHT_SEA.bridges, ...override.bridges },
    board: { ...NIGHT_SEA.board, ...override.board },
    effect: override.effect ?? NIGHT_SEA.effect,
  };
}

const ITEMS: Readonly<Record<string, SkinPalette>> = {
  // Inseln und Mauern: Grafiken, Farben vom Nachtmeer.
  dice: item({}),
  gingerbread: item({}),
  clocks: item({}),
  animals: item({}),
  sunflowers: item({}),
  billiard: item({}),
  snails: item({}),
  'mini-earth': item({}),
  compass: item({}),
  books: item({}),
  hay: item({}),
  crate: item({}),
  safe: item({}),
  diamond: item({}),
  'gold-bars': item({}),
  'gold-frame': item({}),
  // Bruecken
  rope: item({ bridges: { bridgeStyle: 'rope', ...ROPE_BRIDGE } }),
  dotted: item({ bridges: { bridgeStyle: 'dots', bridge: oklch(0.88, 0.08, 215) } }),
  rainbow: item({ bridges: { bridgeStyle: 'rainbow', bridge: '#e9e3ff' } }),
  lightning: item({
    bridges: {
      bridgeStyle: 'lightning',
      bridge: oklch(0.93, 0.06, 235),
      bridgeGlow: oklchAlpha(0.8, 0.12, 235, 0.32),
    },
  }),
  chains: item({
    bridges: { bridgeStyle: 'chains', bridge: oklch(0.82, 0.02, 250), bridgeAccent: '#0f172a' },
  }),
  lava: item({
    bridges: {
      bridgeStyle: 'lava',
      bridge: oklch(0.76, 0.15, 48),
      bridgeAccent: '#fff1b8',
      bridgeGlow: oklchAlpha(0.7, 0.16, 45, 0.3),
    },
  }),
  planks: item({
    bridges: {
      bridgeStyle: 'planks',
      bridge: oklch(0.9, 0.035, 75),
      bridgeAccent: oklch(0.42, 0.05, 60),
    },
  }),
  'gold-bridge': item({
    bridges: { bridgeStyle: 'gold', ...GOLD_BRIDGE, bridgeGlow: oklchAlpha(0.85, 0.1, 95, 0.28) },
  }),
  // Spielfeld
  'graph-paper': item({ board: { boardPattern: 'graph', grid: oklch(0.45, 0.05, 240) } }),
  chalkboard: item({
    board: {
      boardPattern: 'chalk',
      background: oklch(0.27, 0.025, 200),
      grid: oklch(0.85, 0.01, 200),
    },
  }),
  'wood-table': item({
    board: { boardPattern: 'wood', background: oklch(0.29, 0.035, 55), grid: oklch(0.5, 0.05, 60) },
  }),
  blueprint: item({
    board: {
      boardPattern: 'blueprint',
      background: oklch(0.3, 0.08, 255),
      grid: oklch(0.85, 0.05, 240),
    },
  }),
  'star-chart': item({
    board: { boardPattern: 'starmap', stars: '#e8ecff', grid: oklch(0.6, 0.05, 260) },
  }),
  // Animationen
  confetti: item({
    effect: { primary: oklch(0.82, 0.13, 340), secondary: oklch(0.85, 0.12, 200) },
  }),
  butterflies: item({ effect: { primary: oklch(0.8, 0.13, 300), secondary: '#fde68a' } }),
  hearts: item({ effect: { primary: oklch(0.78, 0.15, 355), secondary: oklch(0.85, 0.09, 350) } }),
  'music-notes': item({ effect: { primary: oklch(0.85, 0.1, 225), secondary: '#ffffff' } }),
  'coin-rain': item({ effect: { primary: '#f6c945', secondary: '#fff4c2' } }),
  rockets: item({ effect: { primary: '#e2e8f0', secondary: oklch(0.8, 0.15, 60) } }),
  fireworks: item({ effect: { primary: oklch(0.85, 0.12, 200), secondary: '#fde68a' } }),
};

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
  ...STREAK_AND_ACHIEVEMENT_SETS,
  ...ITEMS,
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
