import { DIFFICULTIES } from '../config/game.ts';
import {
  DEFAULT_SKIN_SET,
  SKIN_GROUPS,
  SKIN_SETS,
  type SkinGroup,
  type SkinSetDefinition,
} from '../config/skins.ts';
import type { LevelProgress } from './progression.ts';

/** Gewaehltes Set je Gruppe. */
export type SkinSelection = Readonly<Record<SkinGroup, string>>;

export const DEFAULT_SKINS: SkinSelection = {
  menu: DEFAULT_SKIN_SET,
  board: DEFAULT_SKIN_SET,
  islands: DEFAULT_SKIN_SET,
  bridges: DEFAULT_SKIN_SET,
  walls: DEFAULT_SKIN_SET,
  effect: DEFAULT_SKIN_SET,
};

const CAMPAIGN_LEVEL = new RegExp(`^(${DIFFICULTIES.join('|')})-\\d+$`);

/**
 * Sterne aus der Kampagne. Tagesraetsel (`daily-…`) und Endlos-Raetsel
 * (`endless-…`) speichern zwar ebenfalls Sterne, zaehlen hier aber nicht.
 */
export function campaignStars(levels: Readonly<Record<string, LevelProgress>>): number {
  let total = 0;
  for (const [levelId, progress] of Object.entries(levels)) {
    if (CAMPAIGN_LEVEL.test(levelId)) {
      total += progress.stars;
    }
  }
  return total;
}

export function skinSetById(id: string): SkinSetDefinition | undefined {
  return SKIN_SETS.find((set) => set.id === id);
}

/**
 * Freischaltungen werden aus den Sternen **berechnet**, nicht gespeichert.
 * Sterne sinken nie, also geht nichts verloren — und ein spaeter geaenderter
 * Schwellwert wirkt sofort fuer alle.
 */
export function isSkinSetUnlocked(stars: number, id: string): boolean {
  const set = skinSetById(id);
  return set !== undefined && stars >= set.starsRequired;
}

export function unlockedSkinSets(stars: number): readonly string[] {
  return SKIN_SETS.filter((set) => stars >= set.starsRequired).map((set) => set.id);
}

/** Sets, die zwischen zwei Sternestaenden frei geworden sind. */
export function newlyUnlockedSkinSets(starsBefore: number, starsAfter: number): readonly string[] {
  return SKIN_SETS.filter(
    (set) => starsBefore < set.starsRequired && starsAfter >= set.starsRequired,
  ).map((set) => set.id);
}

/**
 * Was tatsaechlich angezeigt wird. Eine gespeicherte Wahl, die (noch) nicht
 * frei ist oder unbekannt ist, faellt auf das Standard-Set zurueck — ohne die
 * gespeicherte Wahl zu ueberschreiben.
 */
export function effectiveSkins(chosen: SkinSelection, stars: number): SkinSelection {
  const result: Record<SkinGroup, string> = { ...DEFAULT_SKINS };
  for (const group of SKIN_GROUPS) {
    const id = chosen[group];
    result[group] = isSkinSetUnlocked(stars, id) ? id : DEFAULT_SKIN_SET;
  }
  return result;
}

/** Ein ganzes Set in jede Gruppe legen. */
export function selectionForSet(id: string): SkinSelection {
  const result: Record<SkinGroup, string> = { ...DEFAULT_SKINS };
  for (const group of SKIN_GROUPS) {
    result[group] = id;
  }
  return result;
}
