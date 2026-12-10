import { DIFFICULTIES, PREGENERATED_PUZZLES_PER_DIFFICULTY } from '../config/game.ts';
import {
  DEFAULT_SKIN_SET,
  SKIN_GROUPS,
  SKIN_SETS,
  SKIN_TRIAL,
  type ChapterId,
  type SkinGroup,
  type SkinSetDefinition,
  type SkinUnlock,
} from '../config/skins.ts';
import { completedAchievements } from './achievements.ts';
import type { LevelProgress, SaveData } from './progression.ts';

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

/** Gruppen, die ein Eintrag liefert: ganzes Set alle, Einzelteil seine. */
export function skinGroupsOf(set: SkinSetDefinition): readonly SkinGroup[] {
  return set.groups ?? SKIN_GROUPS;
}

/** Ist es ein ganzes Set (und kein Einzelteil)? */
export function isFullSet(set: SkinSetDefinition): boolean {
  return set.groups === undefined;
}

/** Kann dieses Set per Video ausprobiert werden? Jedes ganze Set ausser Farbwelten. */
export function isTrialSet(set: SkinSetDefinition | undefined): boolean {
  return set !== undefined && isFullSet(set) && !SKIN_TRIAL.excludedTiers.includes(set.tier);
}

/** Was ueber Freischaltungen entscheidet, einmal aus dem Spielstand gelesen. */
export interface UnlockContext {
  /** Sterne aus der Kampagne. */
  readonly stars: number;
  /** Laengste Serie geloester Tagesraetsel. */
  readonly longestStreak: number;
  readonly achievements: ReadonlySet<string>;
  /** Je Kapitel: geloeste Level und Level mit 3 Sternen. */
  readonly chapters: Readonly<
    Record<ChapterId, { readonly solved: number; readonly perfect: number }>
  >;
}

export const EMPTY_UNLOCK_CONTEXT: UnlockContext = {
  stars: 0,
  longestStreak: 0,
  achievements: new Set(),
  chapters: {
    easy: { solved: 0, perfect: 0 },
    medium: { solved: 0, perfect: 0 },
    hard: { solved: 0, perfect: 0 },
    expert: { solved: 0, perfect: 0 },
  },
};

export function unlockContext(save: SaveData): UnlockContext {
  const chapters = {
    easy: { solved: 0, perfect: 0 },
    medium: { solved: 0, perfect: 0 },
    hard: { solved: 0, perfect: 0 },
    expert: { solved: 0, perfect: 0 },
  };
  for (const [levelId, progress] of Object.entries(save.levels)) {
    const match = CAMPAIGN_LEVEL.exec(levelId);
    const chapter = match?.[1] as ChapterId | undefined;
    if (chapter === undefined || !progress.solved) {
      continue;
    }
    chapters[chapter].solved++;
    if (progress.stars >= 3) {
      chapters[chapter].perfect++;
    }
  }
  return {
    stars: campaignStars(save.levels),
    longestStreak: save.daily.longestStreak,
    achievements: completedAchievements(save),
    chapters,
  };
}

/** Stand und Ziel einer Bedingung, fuer Fortschrittsbalken. */
export function unlockProgress(
  unlock: SkinUnlock,
  context: UnlockContext,
): { readonly have: number; readonly need: number } {
  const size = PREGENERATED_PUZZLES_PER_DIFFICULTY;
  switch (unlock.kind) {
    case 'stars':
      return { have: Math.min(context.stars, unlock.stars), need: unlock.stars };
    case 'streak':
      return { have: Math.min(context.longestStreak, unlock.days), need: unlock.days };
    case 'achievement':
      return { have: context.achievements.has(unlock.achievement) ? 1 : 0, need: 1 };
    case 'chapter': {
      const chapter = context.chapters[unlock.chapter];
      const have = unlock.perfect === true ? chapter.perfect : chapter.solved;
      return { have: Math.min(have, size), need: size };
    }
    case 'anyPerfectChapter': {
      const best = Math.max(...Object.values(context.chapters).map((entry) => entry.perfect));
      return { have: Math.min(best, size), need: size };
    }
    case 'allChapters': {
      const total = Object.values(context.chapters).reduce(
        (sum, entry) => sum + Math.min(entry.solved, size),
        0,
      );
      return { have: total, need: size * DIFFICULTIES.length };
    }
  }
}

export function isUnlockMet(unlock: SkinUnlock, context: UnlockContext): boolean {
  const { have, need } = unlockProgress(unlock, context);
  return have >= need;
}

/**
 * Freischaltungen werden aus dem Spielstand **berechnet**, nicht gespeichert.
 * Sterne, Serien und Erfolge sinken nie, also geht nichts verloren — und eine
 * spaeter geaenderte Bedingung wirkt sofort fuer alle.
 */
export function isSkinSetUnlocked(context: UnlockContext, id: string): boolean {
  const set = skinSetById(id);
  return set !== undefined && isUnlockMet(set.unlock, context);
}

export function unlockedSkinSets(context: UnlockContext): readonly string[] {
  return SKIN_SETS.filter((set) => isUnlockMet(set.unlock, context)).map((set) => set.id);
}

/** Eintraege, die zwischen zwei Spielstaenden frei geworden sind. */
export function newlyUnlockedSkinSets(
  before: UnlockContext,
  after: UnlockContext,
): readonly string[] {
  return SKIN_SETS.filter(
    (set) => !isUnlockMet(set.unlock, before) && isUnlockMet(set.unlock, after),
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
  context: UnlockContext,
  id: string,
  trial: SkinTrial | null,
  nowMs: number,
): boolean {
  return isSkinSetUnlocked(context, id) || activeTrialSet(trial, nowMs) === id;
}

/** Sets, die ein Video zum Ausprobieren anbieten kann: gesperrt und gut genug. */
export function trialCandidates(context: UnlockContext): readonly string[] {
  return SKIN_SETS.filter((set) => isTrialSet(set) && !isUnlockMet(set.unlock, context)).map(
    (set) => set.id,
  );
}

/**
 * Zieht ein Set fuer das Probe-Video. `random` liegt in [0, 1). Das zuletzt
 * ausprobierte kommt nur dran, wenn es das einzige ist.
 */
export function pickTrialSet(
  context: UnlockContext,
  random: number,
  lastSetId: string | null,
): string | null {
  const all = trialCandidates(context);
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
  context: UnlockContext,
  previousTrial: SkinTrial | null,
  setId: string,
  nowMs: number,
): { readonly skins: SkinSelection; readonly trial: SkinTrial } {
  // Laeuft noch ein Probe-Set, gilt dessen „vorher" weiter — sonst wuerde das
  // alte Probe-Set selbst zur Wahl, auf die zurueckgefallen wird. Ist es schon
  // abgelaufen, steht es trotzdem noch in `chosen`: Dann gilt, was tatsaechlich
  // angezeigt wird, also die Wahl von davor.
  const previous =
    previousTrial !== null && activeTrialSet(previousTrial, nowMs) !== null
      ? previousTrial.previous
      : effectiveSkins(chosen, context, previousTrial, nowMs);
  return {
    skins: selectionForSet(setId),
    trial: { setId, untilMs: nowMs + SKIN_TRIAL.durationMs, previous },
  };
}

/** Darf `id` in `group` stehen? Einzelteile nur in ihrer eigenen Gruppe. */
function fitsGroup(id: string, group: SkinGroup): boolean {
  const set = skinSetById(id);
  return set !== undefined && skinGroupsOf(set).includes(group);
}

/**
 * Was tatsaechlich angezeigt wird. Eine gespeicherte Wahl, die (noch) nicht
 * frei ist, unbekannt ist oder nicht in die Gruppe passt, faellt zurueck —
 * ohne die gespeicherte Wahl zu ueberschreiben: erst auf die Wahl vor einem
 * abgelaufenen Probe-Set, sonst auf das Standard-Set.
 */
export function effectiveSkins(
  chosen: SkinSelection,
  context: UnlockContext,
  trial: SkinTrial | null = null,
  nowMs = 0,
): SkinSelection {
  const result: Record<SkinGroup, string> = { ...DEFAULT_SKINS };
  for (const group of SKIN_GROUPS) {
    const id = chosen[group];
    if (fitsGroup(id, group) && isSkinSetAvailable(context, id, trial, nowMs)) {
      result[group] = id;
      continue;
    }
    const before = trial?.previous[group];
    result[group] =
      before !== undefined && fitsGroup(before, group) && isSkinSetUnlocked(context, before)
        ? before
        : DEFAULT_SKIN_SET;
  }
  return result;
}

/** Ein ganzes Set in jede Gruppe legen; ein Einzelteil nur in seine. */
export function selectionForSet(id: string, base: SkinSelection = DEFAULT_SKINS): SkinSelection {
  const set = skinSetById(id);
  const result: Record<SkinGroup, string> = { ...base };
  for (const group of set ? skinGroupsOf(set) : SKIN_GROUPS) {
    result[group] = id;
  }
  return result;
}

/**
 * Frei, aber noch nicht angesehen: traegt im Design-Menue „Neu". Ein nur zur
 * Probe getragenes Set zaehlt nicht — es ist nicht freigeschaltet.
 */
export function newSkinSets(
  context: UnlockContext,
  seen: readonly string[] | null,
): ReadonlySet<string> {
  if (seen === null) {
    return new Set();
  }
  const known = new Set(seen);
  return new Set(unlockedSkinSets(context).filter((id) => !known.has(id)));
}

/** Merkt Designs als angesehen. */
export function markSkinsSeen(save: SaveData, ids: readonly string[]): SaveData {
  const seen = save.skinsSeen ?? [];
  const missing = [...new Set(ids)].filter(
    (id) => !seen.includes(id) && skinSetById(id) !== undefined,
  );
  return missing.length === 0 && save.skinsSeen !== null
    ? save
    : { ...save, skinsSeen: [...seen, ...missing] };
}

/**
 * Erster Start mit „Neu"-Markierungen: Was schon frei ist, gilt als gesehen.
 * Sonst stuende nach dem Update an allem Freien „Neu".
 */
export function withSkinsSeenInitialized(save: SaveData): SaveData {
  return save.skinsSeen !== null
    ? save
    : { ...save, skinsSeen: [...unlockedSkinSets(unlockContext(save))] };
}
