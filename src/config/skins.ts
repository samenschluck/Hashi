/**
 * Katalog der Skin-Sets.
 *
 * Ein Set ist ein zusammengehoeriges Aussehen fuer **jede** Gruppe: Oberflaeche,
 * Spielfeld, Inseln, Bruecken, Mauern und Loesungs-Animation. Alle Teile eines
 * Sets werden gemeinsam freigeschaltet, lassen sich danach aber frei mischen —
 * Inseln aus einem Set, Bruecken aus einem anderen.
 *
 * Hier steht nur, **was** es gibt und **wann** es frei wird. Wie ein Set
 * aussieht, steht in der Zeichenschicht (`src/render/theme.ts`,
 * `src/render/effects/`) und in `src/styles/index.css`. Tests pruefen, dass zu
 * jedem Eintrag hier alle Teile existieren.
 *
 * Kennungen stehen im Spielstand: **nie aendern, nie wiederverwenden.**
 */

/** Ausruestbare Gruppen. Die Reihenfolge ist die der Reiter im Skin-Menue. */
export const SKIN_GROUPS = ['menu', 'board', 'islands', 'bridges', 'walls', 'effect'] as const;
export type SkinGroup = (typeof SKIN_GROUPS)[number];

/**
 * Stufe eines Eintrags — bestimmt den Abschnitt im Design-Menue.
 *
 * - `color`: dieselben Formen, andere Farbwelt. Schnell freigeschaltet.
 * - `theme`: eigenes Thema mit eigenen Formen und Grafiken, ueber Sterne.
 * - `streak`: Themen-Set fuer Tagesraetsel in Folge.
 * - `achievement`: Themen-Set fuer einen schweren Erfolg.
 * - `item`: Einzelteil fuer genau eine Gruppe (Erfolg oder Kapitel).
 */
export type SkinTier = 'color' | 'theme' | 'streak' | 'achievement' | 'item';

/** Kapitel der Kampagne. Spiegelt `DIFFICULTIES` aus `game.ts`. */
export type ChapterId = 'easy' | 'medium' | 'hard' | 'expert';

/**
 * Wie ein Eintrag frei wird. Freischaltungen werden immer aus dem Spielstand
 * **berechnet**, nie gespeichert (`src/core/skins.ts`).
 */
export type SkinUnlock =
  /** Sterne aus der Kampagne. Endlos-Modus und Tagesraetsel zaehlen nicht. */
  | { readonly kind: 'stars'; readonly stars: number }
  /** Laengste Serie geloester Tagesraetsel in Folge. */
  | { readonly kind: 'streak'; readonly days: number }
  /** Ein Erfolg aus `ACHIEVEMENTS`. */
  | { readonly kind: 'achievement'; readonly achievement: string }
  /** Ein ganzes Kapitel geloest; mit `perfect` jedes Level mit 3 Sternen. */
  | { readonly kind: 'chapter'; readonly chapter: ChapterId; readonly perfect?: boolean }
  /** Ein beliebiges Kapitel komplett mit 3 Sternen. */
  | { readonly kind: 'anyPerfectChapter' }
  /** Alle vier Kapitel geloest. */
  | { readonly kind: 'allChapters' };

export interface SkinSetDefinition {
  readonly id: string;
  readonly tier: SkinTier;
  readonly unlock: SkinUnlock;
  /**
   * Gruppen, die der Eintrag liefert. Fehlt das Feld, ist es ein ganzes Set
   * mit allen Gruppen; sonst ein Einzelteil (meist genau eine Gruppe).
   */
  readonly groups?: readonly SkinGroup[];
}

/** Das Set, mit dem jeder Spieler startet. */
export const DEFAULT_SKIN_SET = 'night-sea';

const stars = (count: number): SkinUnlock => ({ kind: 'stars', stars: count });
const streak = (days: number): SkinUnlock => ({ kind: 'streak', days });
const feat = (achievement: string): SkinUnlock => ({ kind: 'achievement', achievement });

/**
 * Alle Sets und Einzelteile in Anzeigereihenfolge. Obergrenze der Sterne:
 * 4 Kapitel × 150 Level × 3 Sterne = 1.800.
 */
export const SKIN_SETS: readonly SkinSetDefinition[] = [
  // Farbwelten
  { id: 'night-sea', tier: 'color', unlock: stars(0) },
  { id: 'ember', tier: 'color', unlock: stars(10) },
  { id: 'forest', tier: 'color', unlock: stars(25) },
  { id: 'amethyst', tier: 'color', unlock: stars(50) },
  { id: 'glacier', tier: 'color', unlock: stars(80) },
  { id: 'moonlight', tier: 'color', unlock: stars(110) },
  { id: 'sakura', tier: 'color', unlock: stars(150) },
  // Themen ueber Sterne
  { id: 'space', tier: 'theme', unlock: stars(250) },
  { id: 'winter', tier: 'theme', unlock: stars(400) },
  { id: 'underwater', tier: 'theme', unlock: stars(600) },
  { id: 'japan', tier: 'theme', unlock: stars(850) },
  { id: 'retro', tier: 'theme', unlock: stars(1100) },
  // Tagesraetsel in Folge
  { id: 'autumn', tier: 'streak', unlock: streak(3) },
  { id: 'fairy-forest', tier: 'streak', unlock: streak(7) },
  { id: 'cyber-city', tier: 'streak', unlock: streak(14) },
  { id: 'constellations', tier: 'streak', unlock: streak(30) },
  { id: 'gold', tier: 'streak', unlock: streak(100) },
  // Schwere Erfolge
  { id: 'pirates', tier: 'achievement', unlock: feat('solve-250') },
  { id: 'steampunk', tier: 'achievement', unlock: feat('solve-500') },
  { id: 'crystal-cave', tier: 'achievement', unlock: feat('clean-200') },
  { id: 'deep-glow', tier: 'achievement', unlock: feat('perfect-300') },
  { id: 'volcano', tier: 'achievement', unlock: feat('fast-expert') },
  { id: 'egypt', tier: 'achievement', unlock: feat('bridges-10000') },
  { id: 'desert', tier: 'achievement', unlock: feat('play-30') },
  { id: 'aurora', tier: 'achievement', unlock: feat('days-100') },
  { id: 'candy', tier: 'achievement', unlock: feat('daily-100') },
  // Einzelteile: Inseln
  { id: 'dice', tier: 'item', groups: ['islands'], unlock: feat('solve-10') },
  { id: 'gingerbread', tier: 'item', groups: ['islands'], unlock: feat('wear-5') },
  { id: 'clocks', tier: 'item', groups: ['islands'], unlock: feat('perfect-25') },
  { id: 'animals', tier: 'item', groups: ['islands'], unlock: feat('wear-10') },
  { id: 'sunflowers', tier: 'item', groups: ['islands'], unlock: feat('daily-10') },
  { id: 'billiard', tier: 'item', groups: ['islands'], unlock: feat('endless-10') },
  { id: 'snails', tier: 'item', groups: ['islands'], unlock: feat('endless-100') },
  { id: 'mini-earth', tier: 'item', groups: ['islands'], unlock: feat('clean-expert-10') },
  {
    id: 'compass',
    tier: 'item',
    groups: ['islands'],
    unlock: { kind: 'chapter', chapter: 'medium' },
  },
  // Einzelteile: Bruecken
  { id: 'rope', tier: 'item', groups: ['bridges'], unlock: feat('solve-50') },
  { id: 'dotted', tier: 'item', groups: ['bridges'], unlock: feat('clean-50') },
  { id: 'rainbow', tier: 'item', groups: ['bridges'], unlock: feat('perfect-50') },
  { id: 'lightning', tier: 'item', groups: ['bridges'], unlock: feat('fast-medium') },
  { id: 'chains', tier: 'item', groups: ['bridges'], unlock: feat('bridges-5000') },
  { id: 'lava', tier: 'item', groups: ['bridges'], unlock: feat('fast-hard') },
  { id: 'planks', tier: 'item', groups: ['bridges'], unlock: { kind: 'chapter', chapter: 'easy' } },
  {
    id: 'gold-bridge',
    tier: 'item',
    groups: ['bridges'],
    unlock: { kind: 'chapter', chapter: 'expert' },
  },
  // Einzelteile: Mauern
  { id: 'books', tier: 'item', groups: ['walls'], unlock: feat('solve-1') },
  { id: 'hay', tier: 'item', groups: ['walls'], unlock: feat('solve-25') },
  { id: 'crate', tier: 'item', groups: ['walls'], unlock: feat('bridges-1000') },
  { id: 'safe', tier: 'item', groups: ['walls'], unlock: feat('bridges-2500') },
  { id: 'diamond', tier: 'item', groups: ['walls'], unlock: { kind: 'chapter', chapter: 'hard' } },
  { id: 'gold-bars', tier: 'item', groups: ['walls'], unlock: { kind: 'anyPerfectChapter' } },
  // Einzelteile: Spielfeld
  { id: 'graph-paper', tier: 'item', groups: ['board'], unlock: feat('clean-10') },
  { id: 'chalkboard', tier: 'item', groups: ['board'], unlock: feat('play-7') },
  { id: 'wood-table', tier: 'item', groups: ['board'], unlock: feat('tutorial') },
  { id: 'blueprint', tier: 'item', groups: ['board'], unlock: feat('daily-25') },
  { id: 'star-chart', tier: 'item', groups: ['board'], unlock: feat('fast-easy') },
  // Einzelteile: Animation
  { id: 'confetti', tier: 'item', groups: ['effect'], unlock: feat('solve-100') },
  { id: 'butterflies', tier: 'item', groups: ['effect'], unlock: feat('daily-50') },
  { id: 'hearts', tier: 'item', groups: ['effect'], unlock: feat('wear-15') },
  { id: 'music-notes', tier: 'item', groups: ['effect'], unlock: feat('perfect-100') },
  { id: 'coin-rain', tier: 'item', groups: ['effect'], unlock: feat('endless-50') },
  { id: 'rockets', tier: 'item', groups: ['effect'], unlock: feat('clean-100') },
  { id: 'fireworks', tier: 'item', groups: ['effect'], unlock: { kind: 'allChapters' } },
  // Einzelteil: Oberflaeche
  { id: 'gold-frame', tier: 'item', groups: ['menu'], unlock: { kind: 'allChapters' } },
];

/**
 * Probe-Design per Werbevideo: ein zufaelliges, noch gesperrtes **ganzes Set**
 * fuer `durationMs` — jedes Set mit eigenen Grafiken, also alle Stufen ausser
 * den schnell freien Farbwelten (`excludedTiers`). Neue ganze Sets sind damit
 * automatisch dabei. Danach faellt jede Gruppe auf die Wahl von vorher
 * zurueck. Eigenes Angebot, zaehlt nicht zum Tageslimit der Tipp-Videos.
 */
export const SKIN_TRIAL = {
  excludedTiers: ['color'] as readonly SkinTier[],
  durationMs: 3 * 60 * 60 * 1000,
} as const;
