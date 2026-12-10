import { describe, expect, it } from 'vitest';
import { DEFAULT_SKIN_SET, SKIN_GROUPS, SKIN_SETS } from '../config/skins.ts';
import type { LevelProgress } from './progression.ts';
import {
  campaignStars,
  DEFAULT_SKINS,
  effectiveSkins,
  isSkinSetUnlocked,
  newlyUnlockedSkinSets,
  selectionForSet,
} from './skins.ts';

function level(stars: number): LevelProgress {
  return { solved: true, bestTimeMs: 1000, hintsUsed: 0, stars };
}

describe('Skin-Katalog', () => {
  it('hat eindeutige Kennungen und steigende Schwellen', () => {
    const ids = SKIN_SETS.map((set) => set.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (let index = 1; index < SKIN_SETS.length; index++) {
      expect(SKIN_SETS[index]!.starsRequired).toBeGreaterThanOrEqual(
        SKIN_SETS[index - 1]!.starsRequired,
      );
    }
    // Hoechstens so viele Sterne, wie die Kampagne hergibt.
    expect(SKIN_SETS.at(-1)!.starsRequired).toBeLessThanOrEqual(1800);
  });

  it('schaltet das Standard-Set ohne Sterne frei', () => {
    expect(isSkinSetUnlocked(0, DEFAULT_SKIN_SET)).toBe(true);
  });
});

describe('campaignStars', () => {
  it('zaehlt nur Kampagnen-Level, nicht Tagesraetsel und Endlos-Modus', () => {
    expect(
      campaignStars({
        'easy-0001': level(3),
        'expert-0150': level(2),
        'daily-2026-12-10': level(3),
        'endless-abc': level(3),
      }),
    ).toBe(5);
  });
});

describe('effectiveSkins', () => {
  it('zeigt eine gesperrte Wahl als Standard-Set, ohne sie zu vergessen', () => {
    const chosen = { ...DEFAULT_SKINS, islands: 'sakura', bridges: 'ember' };
    const shown = effectiveSkins(chosen, 10);
    expect(shown.bridges).toBe('ember');
    expect(shown.islands).toBe(DEFAULT_SKIN_SET);
    expect(effectiveSkins(chosen, 1800).islands).toBe('sakura');
  });

  it('faellt bei unbekannter Kennung auf das Standard-Set zurueck', () => {
    expect(effectiveSkins({ ...DEFAULT_SKINS, walls: 'gibt-es-nicht' }, 1800).walls).toBe(
      DEFAULT_SKIN_SET,
    );
  });
});

describe('selectionForSet / newlyUnlockedSkinSets', () => {
  it('legt ein Set in jede Gruppe', () => {
    const selection = selectionForSet('forest');
    for (const group of SKIN_GROUPS) {
      expect(selection[group]).toBe('forest');
    }
  });

  it('meldet genau die Sets, deren Schwelle ueberschritten wurde', () => {
    expect(newlyUnlockedSkinSets(9, 10)).toEqual(['ember']);
    expect(newlyUnlockedSkinSets(10, 11)).toEqual([]);
    expect(newlyUnlockedSkinSets(0, 1800).length).toBe(SKIN_SETS.length - 1);
  });
});
