import { create } from 'zustand';
import { DAILY_DIFFICULTY, DIFFICULTIES, HINTS, type Difficulty } from '../config/game.ts';
import { findHint, type Hint } from '../core/hint.ts';
import { serializeCounts } from '../core/parse.ts';
import {
  clearInProgress,
  createDefaultSave,
  dayKey,
  effectiveNow,
  grantDailyHints,
  recordDailySolved,
  recordSolved,
  starsFor,
  registerRewardedWatch,
  spendHint,
  storeInProgress,
  touchClock,
  recordProgress,
  recordWorn,
  type LevelProgress,
  type SaveData,
  type Settings,
} from '../core/progression.ts';
import { deserializeCounts } from '../core/parse.ts';
import {
  isSkinSetAvailable,
  markSkinsSeen as markSeen,
  newlyUnlockedSkinSets,
  pickTrialSet,
  selectionForSet,
  startTrial,
  unlockContext,
  withSkinsSeenInitialized,
} from '../core/skins.ts';
import { newlyCompletedAchievements } from '../core/achievements.ts';
import type { SkinGroup } from '../config/skins.ts';
import { levelIds, loadLevel, loadPack } from '../data/puzzles.ts';
import { TUTORIAL_PUZZLE } from '../data/tutorial.ts';
import { detectLocale, translate, type TranslationKey } from '../i18n/index.ts';
import { setSoundEnabled } from '../services/audio.ts';
import { generatePuzzle } from '../services/puzzleFactory.ts';
import { setHapticsEnabled } from '../services/haptics.ts';
import { clearSave, flushSave, loadSave, scheduleSave } from '../services/storage.ts';
import type { PuzzleDefinition } from '../core/types.ts';
import { useGameStore } from './gameStore.ts';

export type Screen =
  | 'splash'
  | 'menu'
  | 'levels'
  | 'game'
  | 'result'
  | 'daily'
  | 'stats'
  | 'settings'
  | 'rules'
  | 'tutorial'
  | 'skins'
  | 'achievements';

export type GameMode = 'campaign' | 'daily' | 'endless';

export interface ActiveLevel {
  readonly levelId: string;
  readonly difficulty: Difficulty;
  readonly puzzle: PuzzleDefinition;
  readonly mode: GameMode;
  /** Position im Kapitel, nur im Kampagnenmodus. */
  readonly index: number | null;
  /** Kalendertag, nur beim Tagesraetsel. */
  readonly day: string | null;
}

export interface LevelResult {
  readonly timeMs: number;
  readonly isNewBest: boolean;
  readonly hintsUsed: number;
  /** In diesem Durchgang erreichte Sterne. */
  readonly stars: number;
  /** War das die bisher beste Sternezahl fuer dieses Level? */
  readonly isNewBestStars: boolean;
  /** Designs (Sets und Einzelteile), die mit diesem Durchgang frei geworden sind. */
  readonly unlockedSets: readonly string[];
  /** Erfolge, die mit diesem Durchgang erreicht wurden. */
  readonly achievements: readonly string[];
}

export interface AppStore {
  readonly ready: boolean;
  readonly save: SaveData;
  readonly screen: Screen;
  readonly stack: readonly Screen[];
  readonly selectedDifficulty: Difficulty;
  readonly levelCounts: Readonly<Partial<Record<Difficulty, number>>>;
  readonly active: ActiveLevel | null;
  readonly busy: boolean;
  readonly hint: Hint | null;
  readonly hintsUsedInLevel: number;
  readonly result: LevelResult | null;
  readonly notice: string | null;
  /** Laufende Spielzeit in Millisekunden. Sie laeuft nur hoch, nie ab. */
  readonly elapsedMs: number;
  /**
   * Das Raetsel ist geloest und gespeichert, die Loesungs-Animation laeuft noch.
   * Der Ergebnisbildschirm kommt erst mit `finishCelebration`.
   */
  readonly celebrating: boolean;

  init: () => Promise<void>;
  t: (key: TranslationKey, params?: Readonly<Record<string, string | number>>) => string;

  navigate: (screen: Screen) => void;
  back: () => boolean;

  setDifficulty: (difficulty: Difficulty) => void;
  startCampaignLevel: (difficulty: Difficulty, index: number) => Promise<void>;
  startDaily: () => Promise<void>;
  startEndless: (difficulty: Difficulty) => Promise<void>;
  startNextLevel: () => Promise<void>;
  replayLevel: () => void;
  /** Laedt das Tutorial-Brett und oeffnet das gefuehrte Tutorial. */
  startTutorial: () => void;

  requestHint: () => 'placed' | 'empty' | 'none';
  clearHint: () => void;
  grantRewardHints: () => void;

  tick: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;

  persistProgress: () => void;
  handleSolved: () => void;
  /** Beendet die Loesungs-Animation und zeigt das Ergebnis. Mehrfacher Aufruf schadet nicht. */
  finishCelebration: () => void;

  updateSettings: (partial: Partial<Settings>) => void;
  /** Ein Set in einer Gruppe ausruesten. Gesperrtes wird ignoriert. */
  equipSkin: (group: SkinGroup, setId: string) => void;
  /** Ein Set in allen Gruppen auf einmal ausruesten. */
  equipSkinSet: (setId: string) => void;
  /**
   * Nach einem angesehenen Werbevideo: ein zufaelliges gesperrtes Themen-Set
   * fuer drei Stunden anziehen (`SKIN_TRIAL`). Liefert seine Kennung oder
   * `null`, wenn es keins mehr zum Ausprobieren gibt.
   */
  startSkinTrial: (random?: number) => string | null;
  /** Das gefuehrte Tutorial ist geschafft (Erfolg „Tutorial"). */
  completeTutorial: () => void;
  /** Designs als angesehen merken; ihre Markierung „Neu" verschwindet. */
  markSkinsSeen: (ids: readonly string[]) => void;
  setConsentCompleted: (value: boolean) => void;
  clearProgress: () => Promise<void>;
  /**
   * Nur fuer das Test-Menue der Entwicklerversion: setzt jedes Kampagnen-Level
   * auf `stars` Sterne (0 = alle Level wieder ungeloest). Endlos-Modus und
   * Tagesraetsel bleiben unberuehrt.
   */
  devSetCampaignStars: (stars: number) => Promise<void>;
  setNotice: (message: string | null) => void;
}

/**
 * Sprache an die Systemsprache angleichen, solange der Spieler keine gewaehlt hat.
 *
 * Laeuft bei jedem Start. Wer sein Telefon auf eine andere Sprache umstellt,
 * findet die App danach ebenfalls umgestellt — bis er in der App selbst eine
 * Sprache waehlt, ab dann bleibt sie.
 */
function withDetectedLocale(save: SaveData): SaveData {
  if (save.settings.localeChosen) {
    return save;
  }
  const detected = detectLocale();
  if (detected === save.settings.locale) {
    return save;
  }
  return { ...save, settings: { ...save.settings, locale: detected } };
}

/** Zeitmessung: Startzeitpunkt und bereits aufgelaufene Zeit. */
let timerStartedAt: number | null = null;
let accumulatedMs = 0;

function currentElapsed(): number {
  return accumulatedMs + (timerStartedAt === null ? 0 : Date.now() - timerStartedAt);
}

export const useAppStore = create<AppStore>((set, get) => {
  /** Aendert den Spielstand und merkt ihn zum Speichern vor. */
  /** Frei durch Sterne oder weil es gerade ausprobiert wird. */
  const skinAvailable = (setId: string): boolean => {
    const save = get().save;
    return isSkinSetAvailable(
      unlockContext(save),
      setId,
      save.skinTrial,
      effectiveNow(save, Date.now()),
    );
  };

  const mutate = (change: (save: SaveData) => SaveData): SaveData => {
    const next = change(get().save);
    set({ save: next });
    scheduleSave(next);
    return next;
  };

  const applySettings = (settings: Settings): void => {
    setHapticsEnabled(settings.vibration);
    setSoundEnabled(settings.sound);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = settings.locale;
    }
  };

  /** Startet ein Level und wechselt auf den Spielbildschirm. */
  const beginLevel = (level: ActiveLevel): void => {
    const saved = get().save.inProgress[level.levelId];
    const counts = saved ? deserializeCounts(saved.counts) : undefined;

    useGameStore.getState().loadPuzzle(level.puzzle, counts);

    accumulatedMs = saved?.elapsedMs ?? 0;
    timerStartedAt = Date.now();

    set({
      active: level,
      hint: null,
      hintsUsedInLevel: 0,
      result: null,
      celebrating: false,
      busy: false,
      elapsedMs: accumulatedMs,
      screen: 'game',
      stack: [...get().stack, get().screen],
    });
  };

  return {
    ready: false,
    save: createDefaultSave(),
    screen: 'splash',
    stack: [],
    selectedDifficulty: 'easy',
    levelCounts: {},
    active: null,
    busy: false,
    hint: null,
    hintsUsedInLevel: 0,
    result: null,
    notice: null,
    elapsedMs: 0,
    celebrating: false,

    init: async () => {
      const loaded = await loadSave();
      const { save: withHints, granted } = grantDailyHints(loaded, Date.now());
      const start = withSkinsSeenInitialized(withDetectedLocale(withHints));

      applySettings(start.settings);
      set({
        save: start,
        ready: true,
        screen: 'menu',
        stack: [],
        notice:
          granted > 0
            ? translate(start.settings.locale, 'hints.dailyGrant', { count: granted })
            : null,
      });
      if (granted > 0 || start !== withHints) {
        scheduleSave(start);
      }

      // Levelzahlen einmal ermitteln, damit die Uebersicht sofort etwas anzeigt.
      const counts: Partial<Record<Difficulty, number>> = {};
      for (const difficulty of ['easy', 'medium', 'hard', 'expert'] as const) {
        counts[difficulty] = (await loadPack(difficulty)).puzzles.length;
      }
      set({ levelCounts: counts });
    },

    t: (key, params) => translate(get().save.settings.locale, key, params),

    navigate: (screen) => {
      set({ screen, stack: [...get().stack, get().screen] });
    },

    back: () => {
      const { stack, screen } = get();
      if (screen === 'menu' || stack.length === 0) {
        return false;
      }
      const previous = stack[stack.length - 1] ?? 'menu';
      // Der Ergebnisbildschirm fuehrt nicht zurueck ins laufende Spiel.
      const target = previous === 'game' || previous === 'result' ? 'levels' : previous;
      // Zurueck waehrend der Loesungs-Animation: Das Ergebnis ist bereits
      // gespeichert, die Animation wird einfach nicht zu Ende gezeigt.
      set({ screen: target, stack: stack.slice(0, -1), celebrating: false });
      return true;
    },

    setDifficulty: (difficulty) => {
      set({ selectedDifficulty: difficulty });
    },

    startCampaignLevel: async (difficulty, index) => {
      set({ busy: true });
      const puzzle = await loadLevel(difficulty, index);
      if (!puzzle) {
        set({ busy: false });
        return;
      }
      beginLevel({
        levelId: puzzle.id,
        difficulty,
        puzzle,
        mode: 'campaign',
        index,
        day: null,
      });
    },

    startDaily: async () => {
      set({ busy: true });
      const day = dayKey(effectiveNow(get().save, Date.now()));
      const puzzle = await generatePuzzle(`daily-${day}`, DAILY_DIFFICULTY);
      if (!puzzle) {
        set({ busy: false });
        return;
      }
      beginLevel({
        levelId: `daily-${day}`,
        difficulty: DAILY_DIFFICULTY,
        puzzle: { ...puzzle, id: `daily-${day}` },
        mode: 'daily',
        index: null,
        day,
      });
    },

    startEndless: async (difficulty) => {
      set({ busy: true });
      const seed = `endless-${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`;
      const puzzle = await generatePuzzle(seed, difficulty);
      if (!puzzle) {
        set({ busy: false });
        return;
      }
      beginLevel({
        levelId: `endless-${seed}`,
        difficulty,
        puzzle: { ...puzzle, id: `endless-${seed}` },
        mode: 'endless',
        index: null,
        day: null,
      });
    },

    startNextLevel: async () => {
      const active = get().active;
      if (!active) {
        return;
      }
      if (active.mode === 'campaign' && active.index !== null) {
        const total = get().levelCounts[active.difficulty] ?? 0;
        const next = active.index + 1;
        if (next < total) {
          await get().startCampaignLevel(active.difficulty, next);
          return;
        }
        set({ screen: 'levels' });
        return;
      }
      await get().startEndless(active.difficulty);
    },

    startTutorial: () => {
      // Erst den Zwischenstand eines offenen Levels sichern, solange das
      // Spielfeld noch dessen Bruecken enthaelt. Danach gibt es kein aktives
      // Level mehr — sonst wuerde das Sichern beim Pausieren die Bruecken des
      // Tutorials unter der Nummer des alten Levels ablegen.
      get().pauseTimer();
      useGameStore.getState().loadPuzzle(TUTORIAL_PUZZLE);
      set({
        active: null,
        hint: null,
        result: null,
        celebrating: false,
        screen: 'tutorial',
        stack: [...get().stack, get().screen],
      });
    },

    replayLevel: () => {
      const active = get().active;
      if (!active) {
        return;
      }
      mutate((save) => clearInProgress(save, active.levelId));
      beginLevel(active);
    },

    requestHint: () => {
      const { active, save } = get();
      const board = useGameStore.getState().board;
      if (!active || !board) {
        return 'none';
      }
      if (save.hints.balance <= 0) {
        return 'empty';
      }

      const hint = findHint(board, useGameStore.getState().counts, active.puzzle.solution);
      if (hint.kind === 'solved' || hint.kind === 'unavailable') {
        return 'none';
      }

      const { save: spentSave, spent } = spendHint(save);
      if (!spent) {
        return 'empty';
      }
      set({ save: spentSave, hint, hintsUsedInLevel: get().hintsUsedInLevel + 1 });
      scheduleSave(spentSave);
      useGameStore.getState().setHintEdge(hint.edgeId);
      return 'placed';
    },

    clearHint: () => {
      set({ hint: null });
      useGameStore.getState().setHintEdge(null);
    },

    grantRewardHints: () => {
      // Wird nach einem vollstaendig angesehenen Video gerufen. Die Gutschrift
      // wird sofort geschrieben, damit sie auch ein hartes Beenden ueberlebt.
      mutate((save) => registerRewardedWatch(save, Date.now()));
      void flushSave();
      set({ notice: get().t('hints.granted', { count: HINTS.rewardedGrant }) });
    },

    tick: () => {
      if (timerStartedAt !== null) {
        set({ elapsedMs: currentElapsed() });
      }
    },

    pauseTimer: () => {
      if (timerStartedAt !== null) {
        accumulatedMs = currentElapsed();
        timerStartedAt = null;
        set({ elapsedMs: accumulatedMs });
      }
      get().persistProgress();
      void flushSave();
    },

    resumeTimer: () => {
      if (timerStartedAt === null && get().screen === 'game') {
        timerStartedAt = Date.now();
      }
    },

    persistProgress: () => {
      const active = get().active;
      if (!active || useGameStore.getState().solved) {
        return;
      }
      const counts = serializeCounts(useGameStore.getState().counts);
      mutate((save) =>
        touchClock(storeInProgress(save, active.levelId, counts, currentElapsed()), Date.now()),
      );
    },

    handleSolved: () => {
      const active = get().active;
      if (!active || get().result) {
        return;
      }

      const timeMs = currentElapsed();
      timerStartedAt = null;
      accumulatedMs = timeMs;

      const previousBest = get().save.levels[active.levelId]?.bestTimeMs ?? null;
      const previousStars = get().save.levels[active.levelId]?.stars ?? 0;
      const saveBefore = get().save;
      const hintsUsed = get().hintsUsedInLevel;
      const undosUsed = useGameStore.getState().undoCount;
      const stars = starsFor({ hintsUsed, undosUsed });

      const next = mutate((save) => {
        let updated = recordSolved(save, {
          levelId: active.levelId,
          difficulty: active.difficulty,
          timeMs,
          hintsUsed,
          undosUsed,
        });
        if (active.mode === 'daily' && active.day) {
          updated = recordDailySolved(updated, active.day);
        }
        updated = recordProgress(updated, {
          difficulty: active.difficulty,
          bridges: active.puzzle.solution.reduce<number>((sum, count) => sum + count, 0),
          hintsUsed,
          undosUsed,
          day: dayKey(effectiveNow(save, Date.now())),
        });
        return touchClock(updated, Date.now());
      });
      void flushSave();

      set({
        result: {
          timeMs,
          isNewBest: previousBest === null || timeMs < previousBest,
          hintsUsed,
          stars,
          isNewBestStars: stars > previousStars,
          unlockedSets: newlyUnlockedSkinSets(unlockContext(saveBefore), unlockContext(next)),
          achievements: newlyCompletedAchievements(saveBefore, next),
        },
        elapsedMs: timeMs,
        // Gespeichert ist alles sofort; der Bildschirmwechsel wartet auf die
        // Loesungs-Animation (`finishCelebration`).
        celebrating: true,
        save: next,
      });
    },

    finishCelebration: () => {
      if (!get().celebrating) {
        return;
      }
      set({ celebrating: false, screen: 'result', stack: [...get().stack, 'game'] });
    },

    updateSettings: (partial) => {
      // Waehlt der Spieler eine Sprache, wird sie damit zur Entscheidung und
      // die Systemsprache ueberschreibt sie beim naechsten Start nicht mehr.
      const changesLocale = 'locale' in partial;
      const change = changesLocale ? { ...partial, localeChosen: true } : partial;
      const next = mutate((save) => {
        const updated = { ...save, settings: { ...save.settings, ...change } };
        // Getragene Designs zaehlen fuer die Erfolge „Designs getragen".
        return partial.skins ? recordWorn(updated, Object.values(partial.skins)) : updated;
      });
      applySettings(next.settings);
      if (changesLocale) {
        // Sofort schreiben: Wer die Sprache umstellt, weil er die App nicht
        // lesen kann, schliesst sie danach womoeglich gleich wieder.
        void flushSave();
      }
    },

    equipSkin: (group, setId) => {
      if (!skinAvailable(setId)) {
        return;
      }
      get().updateSettings({ skins: { ...get().save.settings.skins, [group]: setId } });
    },

    equipSkinSet: (setId) => {
      if (!skinAvailable(setId)) {
        return;
      }
      get().updateSettings({ skins: selectionForSet(setId, get().save.settings.skins) });
      get().markSkinsSeen([setId]);
    },

    markSkinsSeen: (ids) => {
      const save = get().save;
      const next = markSeen(save, ids);
      if (next !== save) {
        mutate(() => next);
      }
    },

    completeTutorial: () => {
      if (!get().save.progress.tutorialDone) {
        mutate((save) => ({ ...save, progress: { ...save.progress, tutorialDone: true } }));
      }
    },

    startSkinTrial: (random = Math.random()) => {
      const save = get().save;
      const setId = pickTrialSet(unlockContext(save), random, save.skinTrial?.setId ?? null);
      if (setId === null) {
        return null;
      }
      const now = effectiveNow(save, Date.now());
      const next = startTrial(save.settings.skins, unlockContext(save), save.skinTrial, setId, now);
      mutate((current) =>
        touchClock(
          {
            ...current,
            skinTrial: next.trial,
            settings: { ...current.settings, skins: next.skins },
          },
          now,
        ),
      );
      return setId;
    },

    setConsentCompleted: (value) => {
      mutate((save) => ({ ...save, ads: { ...save.ads, consentCompleted: value } }));
    },

    clearProgress: async () => {
      await clearSave();
      const fresh = withDetectedLocale(createDefaultSave());
      applySettings(fresh.settings);
      set({ save: fresh, screen: 'menu', stack: [], active: null, result: null });
    },

    devSetCampaignStars: async (stars) => {
      const ids = (
        await Promise.all(DIFFICULTIES.map((difficulty) => levelIds(difficulty)))
      ).flat();
      mutate((save) => {
        const campaign = new Set(ids);
        const others = Object.entries(save.levels).filter(([id]) => !campaign.has(id));
        const solved: [string, LevelProgress][] =
          stars <= 0
            ? []
            : ids.map((id) => [id, { solved: true, bestTimeMs: 60_000, hintsUsed: 0, stars }]);
        const levels: Record<string, LevelProgress> = Object.fromEntries([...others, ...solved]);
        return { ...save, levels };
      });
    },

    setNotice: (message) => {
      set({ notice: message });
    },
  };
});
