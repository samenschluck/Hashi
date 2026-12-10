import { BUTTERFLIES } from './butterflies.ts';
import { COIN_RAIN } from './coinRain.ts';
import { CONFETTI } from './confetti.ts';
import { CONSTELLATION } from './constellation.ts';
import { EMBERS } from './embers.ts';
import { FIREFLIES } from './fireflies.ts';
import { FIREWORKS } from './fireworks.ts';
import { HEARTS } from './hearts.ts';
import { LEAVES } from './leaves.ts';
import { MUSIC_NOTES } from './musicNotes.ts';
import { ROCKETS } from './rockets.ts';
import { SAND_SWIRL } from './sandSwirl.ts';
import { STEAM } from './steam.ts';
import { BUBBLES_EFFECT } from './bubbles.ts';
import { LIGHT_WAVE } from './lightWave.ts';
import { PETALS_EFFECT } from './petals.ts';
import { PIXEL_BURST } from './pixelBurst.ts';
import { RIPPLE } from './ripple.ts';
import { SHOOTING_STARS } from './shootingStars.ts';
import { SNOWFALL } from './snowfall.ts';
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
export const SOLVE_EFFECTS: readonly SolveEffect[] = [
  LIGHT_WAVE,
  SPARKLE_BURST,
  RIPPLE,
  SHOOTING_STARS,
  SNOWFALL,
  BUBBLES_EFFECT,
  PETALS_EFFECT,
  PIXEL_BURST,
  BUTTERFLIES,
  COIN_RAIN,
  CONFETTI,
  CONSTELLATION,
  EMBERS,
  FIREFLIES,
  FIREWORKS,
  HEARTS,
  LEAVES,
  MUSIC_NOTES,
  ROCKETS,
  SAND_SWIRL,
  STEAM,
];

/**
 * Animation je Skin-Set (Gruppe „Animation"). Die Farben kommen aus der
 * Palette des Sets (`effectColors`), damit dieselbe Welle in jedem Set anders
 * aussieht. Ein Test prueft, dass jedes Set mit einer Animation hier steht.
 */
export const EFFECT_FOR_SET: Readonly<Record<string, string>> = {
  'night-sea': 'light-wave',
  ember: 'sparkle-burst',
  forest: 'ripple',
  amethyst: 'light-wave',
  glacier: 'ripple',
  moonlight: 'light-wave',
  sakura: 'sparkle-burst',
  space: 'shooting-stars',
  winter: 'snowfall',
  underwater: 'bubbles',
  japan: 'petals',
  retro: 'pixel-burst',
  autumn: 'leaves',
  'fairy-forest': 'fireflies',
  'cyber-city': 'pixel-burst',
  constellations: 'constellation',
  gold: 'coin-rain',
  pirates: 'coin-rain',
  steampunk: 'steam',
  'crystal-cave': 'sparkle-burst',
  'deep-glow': 'bubbles',
  volcano: 'embers',
  egypt: 'sand-swirl',
  desert: 'sand-swirl',
  aurora: 'light-wave',
  candy: 'confetti',
  confetti: 'confetti',
  butterflies: 'butterflies',
  hearts: 'hearts',
  'music-notes': 'music-notes',
  'coin-rain': 'coin-rain',
  rockets: 'rockets',
  fireworks: 'fireworks',
};

export function solveEffectForSet(setId: string): SolveEffect {
  return solveEffectById(EFFECT_FOR_SET[setId] ?? DEFAULT_SOLVE_EFFECT.id);
}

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
