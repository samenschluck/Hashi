import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../config/achievements.ts';
import { SKIN_SETS } from '../config/skins.ts';
import {
  achievementById,
  achievementMetrics,
  achievementProgress,
  completedAchievements,
  newlyCompletedAchievements,
} from './achievements.ts';
import { createDefaultSave, recordProgress, recordWorn, type SaveData } from './progression.ts';

const NOON = Date.UTC(2026, 11, 10, 12);

function solve(save: SaveData, day: string, hintsUsed = 0, undosUsed = 0): SaveData {
  return recordProgress(
    { ...save, stats: { ...save.stats, solvedTotal: save.stats.solvedTotal + 1 } },
    { difficulty: 'expert', bridges: 12, hintsUsed, undosUsed, day },
  );
}

describe('Erfolge-Katalog', () => {
  it('hat eindeutige Kennungen, und jede Belohnung zeigt auf einen Erfolg', () => {
    const ids = ACHIEVEMENTS.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const set of SKIN_SETS) {
      if (set.unlock.kind === 'achievement') {
        expect(achievementById(set.unlock.achievement), set.id).toBeDefined();
      }
    }
  });

  it('jeder Erfolg hat eine Belohnung', () => {
    const rewarded = new Set(
      SKIN_SETS.flatMap((set) =>
        set.unlock.kind === 'achievement' ? [set.unlock.achievement] : [],
      ),
    );
    for (const entry of ACHIEVEMENTS) {
      expect(rewarded.has(entry.id), entry.id).toBe(true);
    }
  });
});

describe('Erfolgs-Zaehler', () => {
  it('zaehlt Bruecken, Tage in Folge und saubere Loesungen', () => {
    let save = createDefaultSave(NOON);
    save = solve(save, '2026-12-08');
    save = solve(save, '2026-12-09', 1);
    save = solve(save, '2026-12-09', 0, 2);
    save = solve(save, '2026-12-10');
    expect(save.progress.bridgesBuilt).toBe(48);
    expect(save.progress.cleanSolves).toBe(3);
    expect(save.progress.cleanExpertSolves).toBe(3);
    expect(save.progress.perfectSolves).toBe(2);
    expect(save.progress.playStreak).toBe(3);
    expect(save.progress.playDays).toBe(3);

    // Ein ausgelassener Tag beginnt die Folge neu, die laengste bleibt.
    save = solve(save, '2026-12-12');
    expect(save.progress.playStreak).toBe(1);
    expect(save.progress.longestPlayStreak).toBe(3);
  });

  it('meldet neue Erfolge genau einmal', () => {
    const before = createDefaultSave(NOON);
    const after = solve(before, '2026-12-10');
    expect(newlyCompletedAchievements(before, after)).toEqual(['solve-1']);
    expect(newlyCompletedAchievements(after, after)).toEqual([]);
  });

  it('zaehlt getragene Designs ohne Doppelte', () => {
    let save = createDefaultSave(NOON);
    save = recordWorn(save, ['forest', 'forest', 'ember']);
    save = recordWorn(save, ['ember', 'night-sea']);
    expect(save.progress.worn).toEqual(['night-sea', 'forest', 'ember']);
  });

  it('Zeit-Erfolge brauchen eine Bestzeit unter der Grenze', () => {
    const fast = achievementById('fast-easy')!;
    const save = createDefaultSave(NOON);
    expect(achievementProgress(fast, achievementMetrics(save)).done).toBe(false);
    const slow = {
      ...save,
      levels: { 'easy-0001': { solved: true, bestTimeMs: 45_000, hintsUsed: 0, stars: 3 } },
    };
    expect(achievementProgress(fast, achievementMetrics(slow)).done).toBe(false);
    const quick = {
      ...save,
      levels: { 'easy-0002': { solved: true, bestTimeMs: 25_000, hintsUsed: 0, stars: 3 } },
    };
    expect(completedAchievements(quick).has('fast-easy')).toBe(true);
  });
});
