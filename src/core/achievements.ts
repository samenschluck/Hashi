import { ACHIEVEMENTS, type AchievementDefinition } from '../config/achievements.ts';
import type { ChapterId } from '../config/skins.ts';
import type { SaveData } from './progression.ts';

/** Messwerte fuer alle Erfolge, aus dem Spielstand berechnet. */
export interface AchievementMetrics {
  readonly solved: number;
  readonly clean: number;
  readonly cleanExpert: number;
  readonly perfect: number;
  readonly bridges: number;
  readonly playStreak: number;
  readonly playDays: number;
  readonly daily: number;
  readonly endless: number;
  readonly worn: number;
  readonly tutorial: number;
  /** Beste Zeit je Kapitel in Millisekunden, `null` ohne geloestes Level. */
  readonly fastest: Readonly<Record<ChapterId, number | null>>;
}

const CHAPTERS: readonly ChapterId[] = ['easy', 'medium', 'hard', 'expert'];

export function achievementMetrics(save: SaveData): AchievementMetrics {
  const fastest: Record<ChapterId, number | null> = {
    easy: null,
    medium: null,
    hard: null,
    expert: null,
  };
  let endless = 0;
  for (const [id, entry] of Object.entries(save.levels)) {
    if (!entry.solved) {
      continue;
    }
    if (id.startsWith('endless-')) {
      endless++;
      continue;
    }
    const chapter = CHAPTERS.find((name) => new RegExp(`^${name}-\\d+$`).test(id));
    if (chapter !== undefined && entry.bestTimeMs !== null) {
      const best = fastest[chapter];
      fastest[chapter] = best === null ? entry.bestTimeMs : Math.min(best, entry.bestTimeMs);
    }
  }
  const progress = save.progress;
  return {
    solved: save.stats.solvedTotal,
    clean: progress.cleanSolves,
    cleanExpert: progress.cleanExpertSolves,
    perfect: progress.perfectSolves,
    bridges: progress.bridgesBuilt,
    playStreak: progress.longestPlayStreak,
    playDays: progress.playDays,
    daily: save.daily.solvedDays.length,
    endless,
    worn: progress.worn.length,
    tutorial: progress.tutorialDone ? 1 : 0,
    fastest,
  };
}

export interface AchievementProgress {
  readonly done: boolean;
  /** Fortschritt 0 bis 1 fuer den Balken. */
  readonly fraction: number;
  /** Stand und Ziel als Zahl; bei Zeiten Bestzeit (oder `null`) und Grenze in ms. */
  readonly value: number | null;
  readonly target: number;
}

export function achievementProgress(
  definition: AchievementDefinition,
  metrics: AchievementMetrics,
): AchievementProgress {
  if (definition.metric === 'fastest') {
    const best = metrics.fastest[definition.chapter ?? 'easy'];
    const done = best !== null && best <= definition.target;
    return {
      done,
      // Zeiten haben keinen sinnvollen Weg dorthin: Balken leer, bis es klappt.
      fraction: done ? 1 : best === null ? 0 : Math.min(0.95, definition.target / best),
      value: best,
      target: definition.target,
    };
  }
  const value = metrics[definition.metric];
  return {
    done: value >= definition.target,
    fraction: Math.min(1, value / definition.target),
    value: Math.min(value, definition.target),
    target: definition.target,
  };
}

export function achievementById(id: string): AchievementDefinition | undefined {
  return ACHIEVEMENTS.find((entry) => entry.id === id);
}

/** Kennungen aller erreichten Erfolge. */
export function completedAchievements(save: SaveData): ReadonlySet<string> {
  const metrics = achievementMetrics(save);
  return new Set(
    ACHIEVEMENTS.filter((entry) => achievementProgress(entry, metrics).done).map(
      (entry) => entry.id,
    ),
  );
}

/** Erfolge, die zwischen zwei Spielstaenden dazugekommen sind. */
export function newlyCompletedAchievements(before: SaveData, after: SaveData): readonly string[] {
  const old = completedAchievements(before);
  return [...completedAchievements(after)].filter((id) => !old.has(id));
}
