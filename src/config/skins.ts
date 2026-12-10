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
 * Stufe eines Sets.
 *
 * - `color`: dieselben Formen, andere Farbwelt. Schnell freigeschaltet.
 * - `theme`: eigenes Thema mit eigenen Formen und Grafiken. Spaeter frei.
 */
export type SkinTier = 'color' | 'theme';

export interface SkinSetDefinition {
  readonly id: string;
  readonly tier: SkinTier;
  /**
   * Benoetigte Sterne aus der Kampagne. Endlos-Modus und Tagesraetsel zaehlen
   * nicht — der Endlos-Modus liefert unbegrenzt Raetsel, das System waere
   * sonst an einem Nachmittag durchgespielt.
   */
  readonly starsRequired: number;
}

/** Das Set, mit dem jeder Spieler startet. */
export const DEFAULT_SKIN_SET = 'night-sea';

/**
 * Alle Sets in Anzeigereihenfolge. Obergrenze der Sterne: 4 Grade × 150 Level
 * × 3 Sterne = 1.800.
 */
export const SKIN_SETS: readonly SkinSetDefinition[] = [
  { id: 'night-sea', tier: 'color', starsRequired: 0 },
  { id: 'ember', tier: 'color', starsRequired: 10 },
  { id: 'forest', tier: 'color', starsRequired: 25 },
  { id: 'amethyst', tier: 'color', starsRequired: 50 },
  { id: 'glacier', tier: 'color', starsRequired: 80 },
  { id: 'moonlight', tier: 'color', starsRequired: 110 },
  { id: 'sakura', tier: 'color', starsRequired: 150 },
  { id: 'space', tier: 'theme', starsRequired: 250 },
  { id: 'winter', tier: 'theme', starsRequired: 400 },
  { id: 'underwater', tier: 'theme', starsRequired: 600 },
  { id: 'japan', tier: 'theme', starsRequired: 850 },
  { id: 'retro', tier: 'theme', starsRequired: 1100 },
];

/**
 * Probe-Design per Werbevideo: ein zufaelliges, noch gesperrtes Set der Stufe
 * `tier` fuer `durationMs`. Danach faellt jede Gruppe auf die Wahl von vorher
 * zurueck. Eigenes Angebot, zaehlt nicht zum Tageslimit der Tipp-Videos.
 */
export const SKIN_TRIAL = {
  tier: 'theme' as SkinTier,
  durationMs: 3 * 60 * 60 * 1000,
} as const;
