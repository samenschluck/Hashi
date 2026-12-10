import { describe, expect, it } from 'vitest';
import { DEFAULT_SKIN_SET, SKIN_GROUPS, SKIN_SETS } from '../config/skins.ts';
import { createDefaultSave, type LevelProgress } from './progression.ts';
import {
  DEFAULT_SKINS,
  EMPTY_UNLOCK_CONTEXT,
  campaignStars,
  effectiveSkins,
  isSkinSetUnlocked,
  markSkinsSeen,
  newSkinSets,
  withSkinsSeenInitialized,
  newlyUnlockedSkinSets,
  pickTrialSet,
  selectionForSet,
  startTrial,
  trialCandidates,
  unlockProgress,
  type UnlockContext,
} from './skins.ts';

/** Nur Sterne, sonst nichts erreicht. */
function ctx(stars: number, extra: Partial<UnlockContext> = {}): UnlockContext {
  return { ...EMPTY_UNLOCK_CONTEXT, stars, ...extra };
}

function starsOf(id: string): number {
  const unlock = SKIN_SETS.find((set) => set.id === id)!.unlock;
  return unlock.kind === 'stars' ? unlock.stars : Number.NaN;
}

function level(stars: number): LevelProgress {
  return { solved: true, bestTimeMs: 1000, hintsUsed: 0, stars };
}

describe('Skin-Katalog', () => {
  it('hat eindeutige Kennungen und steigende Sterne-Schwellen', () => {
    const ids = SKIN_SETS.map((set) => set.id);
    expect(new Set(ids).size).toBe(ids.length);
    const starSets = SKIN_SETS.filter((set) => set.unlock.kind === 'stars');
    for (let index = 1; index < starSets.length; index++) {
      expect(starsOf(starSets[index]!.id)).toBeGreaterThanOrEqual(starsOf(starSets[index - 1]!.id));
    }
    // Hoechstens so viele Sterne, wie die Kampagne hergibt.
    expect(starsOf(starSets.at(-1)!.id)).toBeLessThanOrEqual(1800);
  });

  it('schaltet das Standard-Set ohne Sterne frei', () => {
    expect(isSkinSetUnlocked(ctx(0), DEFAULT_SKIN_SET)).toBe(true);
  });

  it('Einzelteile liefern genau eine Gruppe, ganze Sets alle', () => {
    for (const set of SKIN_SETS) {
      if (set.tier === 'item') {
        expect(set.groups?.length).toBe(1);
      } else {
        expect(set.groups).toBeUndefined();
      }
    }
  });

  it('schaltet ueber Serien, Erfolge und Kapitel frei', () => {
    expect(isSkinSetUnlocked(ctx(0), 'autumn')).toBe(false);
    expect(isSkinSetUnlocked(ctx(0, { longestStreak: 3 }), 'autumn')).toBe(true);
    expect(isSkinSetUnlocked(ctx(0, { longestStreak: 3 }), 'fairy-forest')).toBe(false);

    expect(isSkinSetUnlocked(ctx(0), 'dice')).toBe(false);
    expect(isSkinSetUnlocked(ctx(0, { achievements: new Set(['solve-10']) }), 'dice')).toBe(true);

    const full = { solved: 150, perfect: 0 };
    const chapters = { ...EMPTY_UNLOCK_CONTEXT.chapters, easy: full };
    expect(isSkinSetUnlocked(ctx(0, { chapters }), 'planks')).toBe(true);
    expect(isSkinSetUnlocked(ctx(0, { chapters }), 'gold-bridge')).toBe(false);
    expect(isSkinSetUnlocked(ctx(0, { chapters }), 'gold-bars')).toBe(false);
    const perfect = { ...chapters, easy: { solved: 150, perfect: 150 } };
    expect(isSkinSetUnlocked(ctx(0, { chapters: perfect }), 'gold-bars')).toBe(true);
    const all = { easy: full, medium: full, hard: full, expert: full };
    expect(isSkinSetUnlocked(ctx(0, { chapters: all }), 'fireworks')).toBe(true);
    expect(unlockProgress({ kind: 'allChapters' }, ctx(0, { chapters })).have).toBe(150);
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
    const shown = effectiveSkins(chosen, ctx(10));
    expect(shown.bridges).toBe('ember');
    expect(shown.islands).toBe(DEFAULT_SKIN_SET);
    expect(effectiveSkins(chosen, ctx(1800)).islands).toBe('sakura');
  });

  it('faellt bei unbekannter Kennung auf das Standard-Set zurueck', () => {
    expect(effectiveSkins({ ...DEFAULT_SKINS, walls: 'gibt-es-nicht' }, ctx(1800)).walls).toBe(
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
    expect(newlyUnlockedSkinSets(ctx(9), ctx(10))).toEqual(['ember']);
    expect(newlyUnlockedSkinSets(ctx(10), ctx(11))).toEqual([]);
    const starSets = SKIN_SETS.filter((set) => set.unlock.kind === 'stars');
    expect(newlyUnlockedSkinSets(ctx(0), ctx(1800)).length).toBe(starSets.length - 1);
  });

  it('legt ein Einzelteil nur in seine Gruppe und zeigt es nur dort', () => {
    const selection = selectionForSet('rope', selectionForSet('forest'));
    expect(selection).toEqual({ ...selectionForSet('forest'), bridges: 'rope' });
    const won = ctx(0, { achievements: new Set(['solve-50']) });
    expect(effectiveSkins(selection, ctx(1800)).bridges).toBe(DEFAULT_SKIN_SET);
    expect(effectiveSkins({ ...DEFAULT_SKINS, bridges: 'rope' }, won).bridges).toBe('rope');
    // Am falschen Platz faellt es zurueck.
    expect(effectiveSkins({ ...DEFAULT_SKINS, islands: 'rope' }, won).islands).toBe(
      DEFAULT_SKIN_SET,
    );
  });
});

describe('Probe-Design per Video', () => {
  const HOUR = 60 * 60 * 1000;
  const trialIds = SKIN_SETS.filter((set) => set.groups === undefined && set.tier !== 'color').map(
    (set) => set.id,
  );

  it('bietet jedes gesperrte ganze Set ausser Farbwelten an', () => {
    expect(trialCandidates(ctx(0))).toEqual(trialIds);
    // Themen, Serien- und Erfolgs-Sets sind alle dabei, Farbwelten und Einzelteile nicht.
    expect(trialCandidates(ctx(0))).toEqual(expect.arrayContaining(['space', 'gold', 'volcano']));
    expect(trialCandidates(ctx(0))).not.toContain('ember');
    expect(trialCandidates(ctx(0))).not.toContain('rope');
    const spaceStars = starsOf('space');
    expect(trialCandidates(ctx(spaceStars))).not.toContain('space');
    // Alles erreicht: nichts mehr zum Ausprobieren.
    const everything = ctx(1800, {
      longestStreak: 100,
      achievements: new Set(
        SKIN_SETS.flatMap((set) =>
          set.unlock.kind === 'achievement' ? [set.unlock.achievement] : [],
        ),
      ),
    });
    expect(trialCandidates(everything)).toEqual([]);
    expect(pickTrialSet(everything, 0.5, null)).toBeNull();
  });

  it('zieht nicht zweimal hintereinander dasselbe Set', () => {
    for (let index = 0; index < 20; index++) {
      expect(pickTrialSet(ctx(0), index / 20, 'space')).not.toBe('space');
    }
    expect(pickTrialSet(ctx(0), 0.99999, null)).toBe(trialIds.at(-1));
  });

  it('gilt drei Stunden und faellt dann auf die Wahl davor zurueck', () => {
    const before = { ...DEFAULT_SKINS, islands: 'ember' };
    const { skins, trial } = startTrial(before, ctx(10), null, 'japan', 0);
    expect(skins).toEqual(selectionForSet('japan'));
    expect(trial.untilMs).toBe(3 * HOUR);

    // Waehrend der drei Stunden ist Japan ueberall zu sehen …
    expect(effectiveSkins(skins, ctx(10), trial, 2 * HOUR)).toEqual(selectionForSet('japan'));
    // … danach kommt die alte Wahl zurueck, soweit sie frei ist.
    expect(effectiveSkins(skins, ctx(10), trial, 3 * HOUR)).toEqual(before);
    expect(effectiveSkins(skins, ctx(0), trial, 3 * HOUR)).toEqual(DEFAULT_SKINS);
  });

  it('merkt sich bei einem zweiten Video die urspruengliche Wahl', () => {
    const before = selectionForSet('forest');
    const first = startTrial(before, ctx(30), null, 'space', 0);
    const second = startTrial(first.skins, ctx(30), first.trial, 'retro', HOUR);
    expect(second.trial.previous).toEqual(before);
    expect(second.trial.untilMs).toBe(4 * HOUR);
  });

  it('behaelt die eigene Wahl auch bei einem neuen Video nach Ablauf', () => {
    const before = selectionForSet('ember');
    const first = startTrial(before, ctx(10), null, 'space', 0);
    // Weltall ist abgelaufen, steht aber noch in der gespeicherten Wahl.
    const second = startTrial(first.skins, ctx(10), first.trial, 'winter', 4 * HOUR);
    expect(second.trial.previous).toEqual(before);
    expect(effectiveSkins(second.skins, ctx(10), second.trial, 8 * HOUR)).toEqual(before);
  });
});

describe('Markierung „Neu"', () => {
  it('zeigt frei gewordene, noch nicht angesehene Designs', () => {
    expect([...newSkinSets(ctx(30), ['night-sea'])]).toEqual(['ember', 'forest']);
    expect([...newSkinSets(ctx(30), ['night-sea', 'ember'])]).toEqual(['forest']);
    // Noch nie festgelegt: keine Markierung.
    expect(newSkinSets(ctx(30), null).size).toBe(0);
  });

  it('zaehlt ein Probe-Design nicht als neu', () => {
    expect(newSkinSets(ctx(0), ['night-sea']).has('space')).toBe(false);
  });

  it('merkt angesehene Designs ohne Doppelte und ignoriert Unbekanntes', () => {
    const save = { ...createDefaultSave(0), skinsSeen: ['night-sea'] };
    const next = markSkinsSeen(save, ['ember', 'ember', 'gibt-es-nicht']);
    expect(next.skinsSeen).toEqual(['night-sea', 'ember']);
    expect(markSkinsSeen(next, ['ember'])).toBe(next);
  });

  it('nimmt beim ersten Start alles schon Freie als gesehen', () => {
    const levels = Object.fromEntries(
      Array.from({ length: 4 }, (_, index) => [`easy-${String(index)}`, level(3)]),
    );
    const save = withSkinsSeenInitialized({ ...createDefaultSave(0), levels });
    // Sterne schalten Glut frei, die schnelle Zeit die Sternenkarte.
    expect(save.skinsSeen).toEqual(['night-sea', 'ember', 'star-chart']);
    expect(withSkinsSeenInitialized(save)).toBe(save);
  });
});
