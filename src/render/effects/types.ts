import type { BoardTheme } from '../theme.ts';

/**
 * Schnittstelle fuer Loesungs-Animationen.
 *
 * Eine Animation ist ein reines Zeichenrezept: Sie bekommt pro Bild den
 * Fortschritt (0 bis 1) und die fertig umgerechneten Bildschirmpositionen von
 * Inseln und Bruecken, und zeichnet darueber. Sie haelt keinen Zustand, kennt
 * weder React noch den Spielstand und entscheidet nicht, wann sie laeuft.
 *
 * Das ist Absicht: Spaeter sollen sich Animationen freischalten lassen (siehe
 * ROADMAP.md). Eine neue Animation ist dann eine neue Datei mit einem Objekt
 * dieses Typs und ein Eintrag in `SOLVE_EFFECTS` — Spielablauf, Renderer und
 * Spielstand bleiben unberuehrt.
 */
export interface SolveEffect {
  /** Dauerhafte Kennung. Steht im Spielstand, darf sich also nie aendern. */
  readonly id: string;
  /** Laenge der Animation in Millisekunden. */
  readonly durationMs: number;
  /** Zeichnet ein Bild. Wird nach dem Brett gezeichnet, also darueber. */
  draw(frame: EffectFrame): void;
}

export interface EffectIsland {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  /**
   * Wann diese Insel „an der Reihe" ist, 0 bis 1: 0 fuer die Insel, an der die
   * letzte Bruecke gesetzt wurde, 1 fuer die entfernteste im Netz. So laeuft
   * eine Welle sichtbar durch das geloeste Netz statt ueberall gleichzeitig.
   */
  readonly delay: number;
}

export interface EffectBridge {
  readonly ax: number;
  readonly ay: number;
  readonly bx: number;
  readonly by: number;
  /** 1 oder 2. */
  readonly count: number;
  readonly horizontal: boolean;
  /** Mittelwert der Verzoegerungen beider Enden. */
  readonly delay: number;
}

export interface EffectFrame {
  readonly context: CanvasRenderingContext2D;
  readonly theme: BoardTheme;
  /** Fortschritt der Animation, 0 bis 1. */
  readonly progress: number;
  /** Groesse einer Rasterzelle in CSS-Pixeln. */
  readonly cell: number;
  readonly width: number;
  readonly height: number;
  readonly islands: readonly EffectIsland[];
  readonly bridges: readonly EffectBridge[];
  /** Bildschirmposition der Startinsel. */
  readonly originX: number;
  readonly originY: number;
}

/** Hilfen fuer die Animationen. */
export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** Sanft auslaufend: schnell los, langsam zum Ende. */
export function easeOutCubic(t: number): number {
  const inverse = 1 - clamp01(t);
  return 1 - inverse * inverse * inverse;
}

/**
 * Lokaler Fortschritt eines Elements: Es startet bei `delay` (auf `spread`
 * gestaucht) und braucht `length` der Gesamtzeit.
 */
export function localProgress(
  progress: number,
  delay: number,
  spread: number,
  length: number,
): number {
  return clamp01((progress - delay * spread) / length);
}
