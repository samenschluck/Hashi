import { ADS, HINTS, STARS, STORAGE, type Difficulty } from '../config/game.ts';

import { DEFAULT_SKINS, type SkinSelection, type SkinTrial } from './skins.ts';

export type Locale = 'de' | 'en';

export interface Settings {
  readonly sound: boolean;
  readonly vibration: boolean;
  /** Bedienleiste gespiegelt fuer Linkshaender. */
  readonly leftHanded: boolean;
  /**
   * Farbenblind-Modus: Inselzustaende zusaetzlich ueber Formen statt nur ueber
   * Gruen und Rot. Standardmaessig aus — im normalen Spiel sollen Haekchen und
   * gestrichelte Raender nicht auftauchen.
   */
  readonly colorblind: boolean;
  /**
   * Gewaehltes Skin-Set je Gruppe (siehe `src/config/skins.ts`). Gespeichert
   * wird nur die Wahl; ob sie frei ist, wird aus den Sternen berechnet
   * (`effectiveSkins`). Die Gruppe `effect` ersetzt das fruehere Feld
   * `solveEffect`, das nie eine Auswahl in der Oberflaeche hatte.
   */
  readonly skins: SkinSelection;
  readonly locale: Locale;
  /**
   * Hat der Spieler die Sprache selbst gewaehlt?
   *
   * Solange nicht, richtet sich die App bei **jedem** Start nach der
   * Systemsprache. Erst eine bewusste Wahl in der App friert sie ein — sonst
   * wuerde die Systemsprache sie beim naechsten Start wieder ueberschreiben.
   *
   * Ohne dieses Feld liesse sich beides nicht auseinanderhalten: Ein
   * gespeichertes `locale: 'de'` kann genauso gut die Voreinstellung wie eine
   * Entscheidung sein. Alte Spielstaende kennen das Feld nicht, es faellt
   * dort auf `false` — genau richtig, denn dort war es nie eine Entscheidung.
   */
  readonly localeChosen: boolean;
  /** Im Design-Menue nur freigeschaltete Designs zeigen. */
  readonly skinsOwnedOnly: boolean;
}

export interface LevelProgress {
  readonly solved: boolean;
  readonly bestTimeMs: number | null;
  readonly hintsUsed: number;
  /** Beste je erreichte Sternezahl, 0 bis `STARS.max`. Sinkt nie. */
  readonly stars: number;
}

export interface InProgressEntry {
  /** Brueckenstand als Ziffernkette, siehe `serializeCounts`. */
  readonly counts: string;
  readonly elapsedMs: number;
}

export interface SaveData {
  readonly schemaVersion: number;
  readonly settings: Settings;
  readonly levels: Readonly<Record<string, LevelProgress>>;
  readonly inProgress: Readonly<Record<string, InProgressEntry>>;
  readonly daily: {
    readonly streak: number;
    readonly longestStreak: number;
    readonly lastSolvedDay: string | null;
    readonly solvedDays: readonly string[];
  };
  readonly hints: {
    readonly balance: number;
    readonly lastFreeGrantDay: string | null;
  };
  readonly ads: {
    readonly rewardedCountToday: number;
    readonly rewardedDay: string | null;
    /** Vorgesehen fuer einen spaeteren Kauf „Werbung entfernen". */
    readonly adsRemoved: boolean;
    readonly consentCompleted: boolean;
  };
  readonly stats: {
    readonly solvedTotal: number;
    readonly totalTimeMs: number;
    readonly hintsSpent: number;
    readonly solvedByDifficulty: Readonly<Record<Difficulty, number>>;
  };
  /** Zaehler fuer Erfolge (`src/config/achievements.ts`). */
  readonly progress: ProgressCounters;
  /** Laufendes oder zuletzt abgelaufenes Probe-Design (`SKIN_TRIAL`). */
  readonly skinTrial: SkinTrial | null;
  /**
   * Freigeschaltete Designs, die der Spieler schon angesehen hat. Alles, was
   * frei ist und hier fehlt, traegt im Design-Menue die Markierung „Neu".
   * `null`: noch nie festgelegt (neuer Spieler oder Stand von vor dieser
   * Funktion) — beim Start gilt dann alles schon Freie als gesehen.
   */
  readonly skinsSeen: readonly string[] | null;
  readonly clock: {
    /**
     * Zuletzt gesehener Zeitstempel. Springt die Systemzeit zurueck, wird der
     * alte Wert weiterbenutzt — sonst liessen sich Gratis-Tipps und das
     * Tageslimit fuer Videos durch Umstellen der Uhr beliebig oft ausloesen.
     */
    readonly lastSeenEpochMs: number;
  };
}

/**
 * Zaehler, die sich nicht aus den Level-Eintraegen ablesen lassen. Alles
 * andere fuer Erfolge (geloeste Raetsel, Tagesraetsel, Bestzeiten) wird aus dem
 * vorhandenen Spielstand berechnet.
 */
export interface ProgressCounters {
  readonly bridgesBuilt: number;
  /** Geloest ohne Tipp. */
  readonly cleanSolves: number;
  readonly cleanExpertSolves: number;
  /** Geloest mit 3 Sternen. */
  readonly perfectSolves: number;
  /** Tage in Folge mit mindestens einem geloesten Raetsel. */
  readonly playStreak: number;
  readonly longestPlayStreak: number;
  readonly lastPlayDay: string | null;
  /** Tage mit mindestens einem geloesten Raetsel insgesamt. */
  readonly playDays: number;
  readonly tutorialDone: boolean;
  /** Kennungen aller Designs, die schon einmal getragen wurden. */
  readonly worn: readonly string[];
}

export const EMPTY_PROGRESS: ProgressCounters = {
  bridgesBuilt: 0,
  cleanSolves: 0,
  cleanExpertSolves: 0,
  perfectSolves: 0,
  playStreak: 0,
  longestPlayStreak: 0,
  lastPlayDay: null,
  playDays: 0,
  tutorialDone: false,
  worn: [DEFAULT_SKINS.menu],
};

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  vibration: true,
  leftHanded: false,
  colorblind: false,
  skins: DEFAULT_SKINS,
  // Englisch, nicht Deutsch: `src/core/` kennt keine Systemsprache, deshalb ist
  // das hier der Wert fuer den Fall, dass sich keine ermitteln laesst. Beim
  // Start ersetzt ihn `detectLocale()`, siehe `appStore.init`.
  locale: 'en',
  localeChosen: false,
  skinsOwnedOnly: false,
};

export function createDefaultSave(nowMs = Date.now()): SaveData {
  return {
    schemaVersion: STORAGE.schemaVersion,
    settings: DEFAULT_SETTINGS,
    levels: {},
    inProgress: {},
    daily: { streak: 0, longestStreak: 0, lastSolvedDay: null, solvedDays: [] },
    hints: { balance: HINTS.initialBalance, lastFreeGrantDay: null },
    ads: { rewardedCountToday: 0, rewardedDay: null, adsRemoved: false, consentCompleted: false },
    stats: {
      solvedTotal: 0,
      totalTimeMs: 0,
      hintsSpent: 0,
      solvedByDifficulty: { easy: 0, medium: 0, hard: 0, expert: 0 },
    },
    progress: EMPTY_PROGRESS,
    skinTrial: null,
    skinsSeen: null,
    clock: { lastSeenEpochMs: nowMs },
  };
}

/** Kalendertag als `YYYY-MM-DD` in der lokalen Zeitzone des Geraets. */
export function dayKey(epochMs: number): string {
  const date = new Date(epochMs);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${String(year)}-${month}-${day}`;
}

/** Tag davor, fuer die Streak-Berechnung. */
export function previousDay(day: string): string {
  const [year, month, date] = day.split('-').map((part) => Number.parseInt(part, 10));
  const value = new Date(year ?? 1970, (month ?? 1) - 1, date ?? 1);
  value.setDate(value.getDate() - 1);
  return dayKey(value.getTime());
}

/**
 * Zeit, mit der gerechnet wird. Rueckwaertsspruenge der Systemuhr werden
 * ignoriert; Vorwaertsspruenge nicht — die liessen sich ohne Server nicht
 * erkennen, und ein Spieler, der sich damit zwei Gratis-Tipps erschleicht,
 * schadet niemandem.
 */
export function effectiveNow(save: SaveData, nowMs: number): number {
  return Math.max(nowMs, save.clock.lastSeenEpochMs);
}

/** Schreibt den zuletzt gesehenen Zeitstempel fort. */
export function touchClock(save: SaveData, nowMs: number): SaveData {
  const effective = effectiveNow(save, nowMs);
  if (effective === save.clock.lastSeenEpochMs) {
    return save;
  }
  return { ...save, clock: { lastSeenEpochMs: effective } };
}

/**
 * Gratis-Tipps beim ersten Oeffnen an einem neuen Kalendertag.
 * Liefert den neuen Stand und wie viele Tipps gutgeschrieben wurden.
 */
export function grantDailyHints(
  save: SaveData,
  nowMs: number,
): { save: SaveData; granted: number } {
  const today = dayKey(effectiveNow(save, nowMs));
  if (save.hints.lastFreeGrantDay === today) {
    return { save: touchClock(save, nowMs), granted: 0 };
  }
  const updated: SaveData = {
    ...touchClock(save, nowMs),
    hints: {
      balance: save.hints.balance + HINTS.dailyFreeGrant,
      lastFreeGrantDay: today,
    },
  };
  return { save: updated, granted: HINTS.dailyFreeGrant };
}

export function hasHints(save: SaveData): boolean {
  return save.hints.balance > 0;
}

/** Verbraucht einen Tipp. Ohne Guthaben bleibt der Stand unveraendert. */
export function spendHint(save: SaveData): { save: SaveData; spent: boolean } {
  if (save.hints.balance <= 0) {
    return { save, spent: false };
  }
  return {
    save: {
      ...save,
      hints: { ...save.hints, balance: save.hints.balance - 1 },
      stats: { ...save.stats, hintsSpent: save.stats.hintsSpent + 1 },
    },
    spent: true,
  };
}

export function addHints(save: SaveData, amount: number): SaveData {
  if (amount <= 0) {
    return save;
  }
  return { ...save, hints: { ...save.hints, balance: save.hints.balance + amount } };
}

/** Wie viele belohnte Videos heute noch moeglich sind. */
export function remainingRewardedToday(save: SaveData, nowMs: number): number {
  const today = dayKey(effectiveNow(save, nowMs));
  const used = save.ads.rewardedDay === today ? save.ads.rewardedCountToday : 0;
  return Math.max(0, ADS.maxRewardedPerDay - used);
}

/** Zaehlt ein vollstaendig angesehenes Video und schreibt die Tipps gut. */
export function registerRewardedWatch(save: SaveData, nowMs: number): SaveData {
  const today = dayKey(effectiveNow(save, nowMs));
  const used = save.ads.rewardedDay === today ? save.ads.rewardedCountToday : 0;

  return addHints(
    {
      ...touchClock(save, nowMs),
      ads: { ...save.ads, rewardedDay: today, rewardedCountToday: used + 1 },
    },
    HINTS.rewardedGrant,
  );
}

/** Haelt den Zwischenstand eines Levels fest. */
export function storeInProgress(
  save: SaveData,
  levelId: string,
  counts: string,
  elapsedMs: number,
): SaveData {
  return {
    ...save,
    inProgress: { ...save.inProgress, [levelId]: { counts, elapsedMs } },
  };
}

export function clearInProgress(save: SaveData, levelId: string): SaveData {
  if (!(levelId in save.inProgress)) {
    return save;
  }
  const next = Object.fromEntries(
    Object.entries(save.inProgress).filter(([key]) => key !== levelId),
  );
  return { ...save, inProgress: next };
}

export interface SolveRecord {
  readonly levelId: string;
  readonly difficulty: Difficulty;
  readonly timeMs: number;
  readonly hintsUsed: number;
  readonly undosUsed: number;
}

/**
 * Sterne fuer einen Durchgang.
 *
 * Bewusst als Belohnung und nicht als Huerde gebaut: Wer Tipps und
 * Rueckgaengig benutzt, loest das Level trotzdem und kommt weiter — er bekommt
 * nur weniger Sterne. Ein begrenztes Rueckgaengig waere das Gegenteil davon und
 * widerspraeche der Grundregel des Spiels, dass es keine Verlierbedingung gibt.
 */
export function starsFor(record: { hintsUsed: number; undosUsed: number }): number {
  if (record.hintsUsed > 0) {
    return STARS.withHint;
  }
  return record.undosUsed > 0 ? STARS.withUndo : STARS.max;
}

/** Traegt ein geloestes Level ein und aktualisiert Bestzeit und Statistik. */
export function recordSolved(save: SaveData, record: SolveRecord): SaveData {
  const previous = save.levels[record.levelId];
  const bestTimeMs =
    previous?.bestTimeMs != null ? Math.min(previous.bestTimeMs, record.timeMs) : record.timeMs;
  const firstTime = previous?.solved !== true;

  return clearInProgress(
    {
      ...save,
      levels: {
        ...save.levels,
        [record.levelId]: {
          solved: true,
          bestTimeMs,
          hintsUsed: (previous?.hintsUsed ?? 0) + record.hintsUsed,
          stars: Math.max(previous?.stars ?? 0, starsFor(record)),
        },
      },
      stats: {
        ...save.stats,
        solvedTotal: save.stats.solvedTotal + 1,
        totalTimeMs: save.stats.totalTimeMs + record.timeMs,
        solvedByDifficulty: {
          ...save.stats.solvedByDifficulty,
          [record.difficulty]:
            save.stats.solvedByDifficulty[record.difficulty] + (firstTime ? 1 : 0),
        },
      },
    },
    record.levelId,
  );
}

/** Ein geloestes Raetsel fuer die Erfolgs-Zaehler. */
export interface ProgressRecord {
  readonly difficulty: Difficulty;
  /** Bruecken der Loesung (Doppelbruecken zaehlen doppelt). */
  readonly bridges: number;
  readonly hintsUsed: number;
  readonly undosUsed: number;
  /** Kalendertag der Loesung, `dayKey`. */
  readonly day: string;
}

/** Fuehrt die Erfolgs-Zaehler nach einem geloesten Raetsel fort. */
export function recordProgress(save: SaveData, record: ProgressRecord): SaveData {
  const progress = save.progress;
  const clean = record.hintsUsed === 0;
  const newDay = progress.lastPlayDay !== record.day;
  const playStreak = !newDay
    ? progress.playStreak
    : progress.lastPlayDay === previousDay(record.day)
      ? progress.playStreak + 1
      : 1;
  return {
    ...save,
    progress: {
      ...progress,
      bridgesBuilt: progress.bridgesBuilt + Math.max(0, record.bridges),
      cleanSolves: progress.cleanSolves + (clean ? 1 : 0),
      cleanExpertSolves:
        progress.cleanExpertSolves + (clean && record.difficulty === 'expert' ? 1 : 0),
      perfectSolves: progress.perfectSolves + (starsFor(record) === STARS.max ? 1 : 0),
      playStreak,
      longestPlayStreak: Math.max(progress.longestPlayStreak, playStreak),
      lastPlayDay: record.day,
      playDays: progress.playDays + (newDay ? 1 : 0),
    },
  };
}

/** Merkt sich getragene Designs (Erfolge „Designs getragen"). */
export function recordWorn(save: SaveData, ids: readonly string[]): SaveData {
  const known = new Set(save.progress.worn);
  const fresh = ids.filter((id) => !known.has(id));
  if (fresh.length === 0) {
    return save;
  }
  return {
    ...save,
    progress: { ...save.progress, worn: [...save.progress.worn, ...new Set(fresh)] },
  };
}

/**
 * Traegt ein geloestes Tagesraetsel ein und fuehrt die Serie fort.
 * Eine Serie reisst, sobald ein Tag ausgelassen wurde.
 */
export function recordDailySolved(save: SaveData, day: string): SaveData {
  if (save.daily.solvedDays.includes(day)) {
    return save;
  }
  const continues = save.daily.lastSolvedDay === previousDay(day);
  const streak = continues ? save.daily.streak + 1 : 1;

  return {
    ...save,
    daily: {
      streak,
      longestStreak: Math.max(save.daily.longestStreak, streak),
      lastSolvedDay: day,
      solvedDays: [...save.daily.solvedDays, day],
    },
  };
}

/**
 * Ist die Serie noch aktiv? Sie gilt, solange das Tagesraetsel heute oder
 * gestern geloest wurde — sonst ist sie abgelaufen.
 */
export function currentStreak(save: SaveData, nowMs: number): number {
  const today = dayKey(effectiveNow(save, nowMs));
  const last = save.daily.lastSolvedDay;
  if (last === null) {
    return 0;
  }
  return last === today || last === previousDay(today) ? save.daily.streak : 0;
}

/** Durchschnittliche Loesungszeit in Millisekunden, oder null ohne Daten. */
export function averageSolveTime(save: SaveData): number | null {
  return save.stats.solvedTotal === 0
    ? null
    : Math.round(save.stats.totalTimeMs / save.stats.solvedTotal);
}

/** Summe aller je verdienten Sterne ueber alle Level. */
export function totalStars(save: SaveData): number {
  let total = 0;
  for (const progress of Object.values(save.levels)) {
    total += progress.stars;
  }
  return total;
}
