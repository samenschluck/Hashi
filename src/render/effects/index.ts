import { LIGHT_WAVE } from './lightWave.ts';
import { RIPPLE } from './ripple.ts';
import { SPARKLE_BURST } from './sparkleBurst.ts';
import type { SolveEffect } from './types.ts';

export type { SolveEffect } from './types.ts';
export { networkDelays } from './network.ts';

/**
 * Alle Loesungs-Animationen.
 *
 * Neue Animation: Datei nach dem Muster von `lightWave.ts` anlegen und hier
 * eintragen. Die Reihenfolge ist die spaetere Anzeigereihenfolge im Skin-Menue.
 * Kennungen nie aendern oder wiederverwenden — sie stehen im Spielstand.
 */
export const SOLVE_EFFECTS: readonly SolveEffect[] = [LIGHT_WAVE, SPARKLE_BURST, RIPPLE];

/** Die Animation, mit der jeder Spieler startet. */
export const DEFAULT_SOLVE_EFFECT: SolveEffect = LIGHT_WAVE;

/**
 * Animation zu einer gespeicherten Kennung. Unbekannte Kennungen — etwa aus
 * einem Spielstand einer neueren Version — fallen auf die Standard-Animation
 * zurueck, statt das Loesen zu blockieren.
 */
export function solveEffectById(id: string): SolveEffect {
  return SOLVE_EFFECTS.find((effect) => effect.id === id) ?? DEFAULT_SOLVE_EFFECT;
}
