/**
 * Farbwerte des Spielfelds.
 *
 * Alle Farben des Bretts stehen hier an einer Stelle, damit sich der Kontrast
 * gesammelt pruefen laesst — und weil genau dieses Objekt spaeter der
 * Anknuepfungspunkt fuer Skins ist (siehe ROADMAP.md): Ein Skin wird ein
 * weiteres `BoardTheme`, der Zeichencode bleibt unberuehrt.
 *
 * Das helle Thema ist mit der Einstellung „Erscheinungsbild" entfallen.
 */
export interface BoardTheme {
  /** `null`: kein eigener Grund, der Verlauf des App-Hintergrunds scheint durch. */
  readonly background: string | null;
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
