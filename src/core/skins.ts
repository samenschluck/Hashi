import { DIFFICULTIES } from '../config/game.ts';
import {
  DEFAULT_SKIN_SET,
  SKIN_GROUPS,
  SKIN_SETS,
  SKIN_TRIAL,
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
 * Ein Set zum Ausprobieren, freigeschaltet durch ein Werbevideo
 * (`SKIN_TRIAL`). `previous` ist die Wahl von vorher; auf sie faellt jede
 * Gruppe zurueck, sobald die Zeit um ist.
 */
export interface SkinTrial {
  readonly setId: string;
  readonly untilMs: number;
  readonly previous: SkinSelection;
}

/** Das gerade ausprobierte Set, oder `null`, wenn keins laeuft. */
export function activeTrialSet(trial: SkinTrial | null, nowMs: number): string | null {
  return trial !== null && nowMs < trial.untilMs ? trial.setId : null;
}

/** Frei — durch Sterne oder weil es gerade ausprobiert wird. */
export function isSkinSetAvailable(
  stars: number,
  id: string,
  trial: SkinTrial | null,
  nowMs: number,
): boolean {
  return isSkinSetUnlocked(stars, id) || activeTrialSet(trial, nowMs) === id;
}

/** Sets, die ein Video zum Ausprobieren anbieten kann: gesperrt und gut genug. */
export function trialCandidates(stars: number): readonly string[] {
  return SKIN_SETS.filter((set) => set.tier === SKIN_TRIAL.tier && stars < set.starsRequired).map(
    (set) => set.id,
  );
}

/**
 * Zieht ein Set fuer das Probe-Video. `random` liegt in [0, 1). Das zuletzt
 * ausprobierte kommt nur dran, wenn es das einzige ist.
 */
export function pickTrialSet(
  stars: number,
  random: number,
  lastSetId: string | null,
): string | null {
  const all = trialCandidates(stars);
  const fresh = all.filter((id) => id !== lastSetId);
  const pool = fresh.length > 0 ? fresh : all;
  if (pool.length === 0) {
    return null;
  }
  const index = Math.min(pool.length - 1, Math.floor(Math.max(0, random) * pool.length));
  return pool[index] ?? null;
}

/** Startet das Ausprobieren: ganzes Set an, alte Wahl gemerkt. */
export function startTrial(
  chosen: SkinSelection,
  previousTrial: SkinTrial | null,
  setId: string,
  nowMs: number,
): { readonly skins: SkinSelection; readonly trial: SkinTrial } {
  // Laeuft noch ein Probe-Set, gilt dessen „vorher" weiter — sonst wuerde das
  // alte Probe-Set selbst zur Wahl, auf die zurueckgefallen wird.
  const previous =
    previousTrial !== null && activeTrialSet(previousTrial, nowMs) !== null
      ? previousTrial.previous
      : chosen;
  return {
    skins: selectionForSet(setId),
    trial: { setId, untilMs: nowMs + SKIN_TRIAL.durationMs, previous },
  };
}

/**
 * Was tatsaechlich angezeigt wird. Eine gespeicherte Wahl, die (noch) nicht
 * frei ist oder unbekannt ist, faellt zurueck — ohne die gespeicherte Wahl zu
 * ueberschreiben: erst auf die Wahl vor einem abgelaufenen Probe-Set, sonst
 * auf das Standard-Set.
 */
export function effectiveSkins(
  chosen: SkinSelection,
  stars: number,
  trial: SkinTrial | null = null,
  nowMs = 0,
): SkinSelection {
  const result: Record<SkinGroup, string> = { ...DEFAULT_SKINS };
  for (const group of SKIN_GROUPS) {
    const id = chosen[group];
    if (isSkinSetAvailable(stars, id, trial, nowMs)) {
      result[group] = id;
      continue;
    }
    const before = trial?.previous[group];
    result[group] =
      before !== undefined && isSkinSetUnlocked(stars, before) ? before : DEFAULT_SKIN_SET;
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
