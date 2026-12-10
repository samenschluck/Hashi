import { DIFFICULTIES, STARS, STORAGE, type Difficulty } from '../config/game.ts';
import { SKIN_GROUPS, SKIN_TRIAL, type SkinGroup } from '../config/skins.ts';
import {
  DEFAULT_SKINS,
  isTrialSet,
  skinSetById,
  type SkinSelection,
  type SkinTrial,
} from './skins.ts';
import {
  createDefaultSave,
  DEFAULT_SETTINGS,
  type InProgressEntry,
  EMPTY_PROGRESS,
  type LevelProgress,
  type Locale,
  type ProgressCounters,
  type SaveData,
  type Settings,
} from './progression.ts';

/**
 * Einlesen eines gespeicherten Spielstands.
 *
 * Grundsatz: ein beschaedigter oder aelterer Stand darf die App nie am Starten
 * hindern. Alles wird einzeln geprueft, Unbekanntes faellt auf den Standardwert
 * zurueck. Lieber ein teilweise verlorener Fortschritt als eine App, die nicht
 * mehr aufgeht.
 */
export function migrateSave(raw: unknown, nowMs = Date.now()): SaveData {
  const fallback = createDefaultSave(nowMs);
  if (!isRecord(raw)) {
    return fallback;
  }

  const version = readNumber(raw['schemaVersion'], 0);
  if (version > STORAGE.schemaVersion) {
    // Stand aus einer neueren App-Version: nicht raten, lieber neu anfangen.
    return fallback;
  }

  const settings = readSettings(raw['settings'], fallback.settings);
  const clock = isRecord(raw['clock'])
    ? readNumber(raw['clock']['lastSeenEpochMs'], fallback.clock.lastSeenEpochMs)
    : fallback.clock.lastSeenEpochMs;

  const daily = isRecord(raw['daily']) ? raw['daily'] : {};
  const hints = isRecord(raw['hints']) ? raw['hints'] : {};
  const ads = isRecord(raw['ads']) ? raw['ads'] : {};
  const stats = isRecord(raw['stats']) ? raw['stats'] : {};

  return {
    schemaVersion: STORAGE.schemaVersion,
    settings,
    levels: readLevels(raw['levels']),
    inProgress: readInProgress(raw['inProgress']),
    daily: {
      streak: readNumber(daily['streak'], 0),
      longestStreak: readNumber(daily['longestStreak'], 0),
      lastSolvedDay: readOptionalString(daily['lastSolvedDay']),
      solvedDays: readStringArray(daily['solvedDays']),
    },
    hints: {
      balance: Math.max(0, readNumber(hints['balance'], fallback.hints.balance)),
      lastFreeGrantDay: readOptionalString(hints['lastFreeGrantDay']),
    },
    ads: {
      rewardedCountToday: Math.max(0, readNumber(ads['rewardedCountToday'], 0)),
      rewardedDay: readOptionalString(ads['rewardedDay']),
      adsRemoved: readBoolean(ads['adsRemoved'], false),
      consentCompleted: readBoolean(ads['consentCompleted'], false),
    },
    stats: {
      solvedTotal: Math.max(0, readNumber(stats['solvedTotal'], 0)),
      totalTimeMs: Math.max(0, readNumber(stats['totalTimeMs'], 0)),
      hintsSpent: Math.max(0, readNumber(stats['hintsSpent'], 0)),
      solvedByDifficulty: readSolvedByDifficulty(stats['solvedByDifficulty']),
    },
    progress: readProgress(raw['progress'], readLevels(raw['levels']), settings),
    skinTrial: readSkinTrial(raw['skinTrial'], clock),
    skinsSeen: readSkinsSeen(raw['skinsSeen']),
    clock: { lastSeenEpochMs: clock },
  };
}

/**
 * Zaehler fuer Erfolge. Ein Stand von vor den Erfolgen hat sie noch nicht:
 * Was sich aus den Level-Eintraegen ablesen laesst, wird dann einmalig
 * nachgerechnet (geloest ohne Tipp, mit 3 Sternen), damit niemand bei null
 * anfaengt. Gebaute Bruecken und gespielte Tage lassen sich nicht
 * rekonstruieren und beginnen bei null.
 */
function readProgress(
  value: unknown,
  levels: Readonly<Record<string, LevelProgress>>,
  settings: Settings,
): ProgressCounters {
  const solved = Object.entries(levels).filter(([, entry]) => entry.solved);
  const backfill: ProgressCounters = {
    ...EMPTY_PROGRESS,
    cleanSolves: solved.filter(([, entry]) => entry.hintsUsed === 0).length,
    cleanExpertSolves: solved.filter(
      ([id, entry]) => id.startsWith('expert-') && entry.hintsUsed === 0,
    ).length,
    perfectSolves: solved.filter(([, entry]) => entry.stars >= STARS.max).length,
    worn: [...new Set([...EMPTY_PROGRESS.worn, ...Object.values(settings.skins)])],
  };
  if (!isRecord(value)) {
    return backfill;
  }
  const count = (key: keyof ProgressCounters): number =>
    Math.max(0, Math.floor(readNumber(value[key], 0)));
  const worn = readStringArray(value['worn']).filter((id) => skinSetById(id) !== undefined);
  return {
    bridgesBuilt: count('bridgesBuilt'),
    cleanSolves: count('cleanSolves'),
    cleanExpertSolves: count('cleanExpertSolves'),
    perfectSolves: count('perfectSolves'),
    playStreak: count('playStreak'),
    longestPlayStreak: count('longestPlayStreak'),
    lastPlayDay: readOptionalString(value['lastPlayDay']),
    playDays: count('playDays'),
    tutorialDone: readBoolean(value['tutorialDone'], false),
    worn: worn.length > 0 ? [...new Set(worn)] : EMPTY_PROGRESS.worn,
  };
}

/**
 * Probe-Design. Ungueltiges faellt weg. Ein Ende, das weiter in der Zukunft
 * liegt, als ein Video je geben kann, ist kaputt oder geschummelt und wird auf
 * die laengste moegliche Dauer gekuerzt.
 */
/**
 * Angesehene Designs: nur bekannte Kennungen, jede einmal. Fehlt das Feld,
 * bleibt es `null` — der Start legt es dann fest (`withSkinsSeenInitialized`).
 */
function readSkinsSeen(value: unknown): readonly string[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  return [...new Set(readStringArray(value).filter((id) => skinSetById(id) !== undefined))];
}

function readSkinTrial(value: unknown, clock: number): SkinTrial | null {
  if (!isRecord(value)) {
    return null;
  }
  const setId = value['setId'];
  const untilMs = readNumber(value['untilMs'], 0);
  if (typeof setId !== 'string' || !isTrialSet(skinSetById(setId)) || untilMs <= 0) {
    return null;
  }
  return {
    setId,
    untilMs: Math.min(untilMs, clock + SKIN_TRIAL.durationMs),
    previous: readSkins(value['previous']),
  };
}

/** Text mit Pruefsumme, damit ein abgeschnittener Schreibvorgang auffaellt. */
export function serializeSave(save: SaveData): string {
  const payload = JSON.stringify(save);
  return `${checksum(payload).toString(36)}:${payload}`;
}

/** Gegenstueck zu `serializeSave`. Liefert null, wenn der Text nicht stimmt. */
export function deserializeSave(text: string, nowMs = Date.now()): SaveData | null {
  const separator = text.indexOf(':');
  if (separator <= 0) {
    return null;
  }
  const expected = text.slice(0, separator);
  const payload = text.slice(separator + 1);
  if (checksum(payload).toString(36) !== expected) {
    return null;
  }
  try {
    return migrateSave(JSON.parse(payload), nowMs);
  } catch {
    return null;
  }
}

/** Einfache, schnelle Pruefsumme (FNV-1a). Kein Schutz gegen Manipulation,
 *  sondern gegen halb geschriebene Dateien. */
function checksum(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function readBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function readOptionalString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function readStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === 'string')
    : [];
}

function readSettings(value: unknown, fallback: Settings): Settings {
  if (!isRecord(value)) {
    return fallback;
  }
  const locale = value['locale'];
  return {
    sound: readBoolean(value['sound'], DEFAULT_SETTINGS.sound),
    vibration: readBoolean(value['vibration'], DEFAULT_SETTINGS.vibration),
    leftHanded: readBoolean(value['leftHanded'], DEFAULT_SETTINGS.leftHanded),
    colorblind: readBoolean(value['colorblind'], DEFAULT_SETTINGS.colorblind),
    // Unbekannte Felder wie das fruehere `solveEffect` fallen hier still weg.
    skins: readSkins(value['skins']),
    locale: isLocale(locale) ? locale : DEFAULT_SETTINGS.locale,
    // Fehlt das Feld, stammt der Spielstand aus einer Fassung ohne
    // Sprachwahl — dort war die Sprache nie eine Entscheidung des Spielers.
    localeChosen: readBoolean(value['localeChosen'], DEFAULT_SETTINGS.localeChosen),
    skinsOwnedOnly: readBoolean(value['skinsOwnedOnly'], DEFAULT_SETTINGS.skinsOwnedOnly),
  };
}

/**
 * Wahl je Gruppe einzeln lesen. Eine unbekannte Kennung — etwa aus einer
 * neueren Version — faellt auf das Standard-Set zurueck. Ob ein Set frei ist,
 * wird hier bewusst **nicht** geprueft: das haengt an den Sternen und wird
 * beim Anzeigen entschieden (`effectiveSkins`).
 */
function readSkins(value: unknown): SkinSelection {
  if (!isRecord(value)) {
    return DEFAULT_SKINS;
  }
  const result: Record<SkinGroup, string> = { ...DEFAULT_SKINS };
  for (const group of SKIN_GROUPS) {
    const id = value[group];
    const set = typeof id === 'string' ? skinSetById(id) : undefined;
    if (set !== undefined && (set.groups ?? SKIN_GROUPS).includes(group)) {
      result[group] = set.id;
    }
  }
  return result;
}

function isLocale(value: unknown): value is Locale {
  return value === 'de' || value === 'en';
}

function readLevels(value: unknown): Record<string, LevelProgress> {
  if (!isRecord(value)) {
    return {};
  }
  const result: Record<string, LevelProgress> = {};
  for (const [levelId, entry] of Object.entries(value)) {
    if (!isRecord(entry)) {
      continue;
    }
    const bestTime = entry['bestTimeMs'];
    result[levelId] = {
      solved: readBoolean(entry['solved'], false),
      bestTimeMs: typeof bestTime === 'number' && Number.isFinite(bestTime) ? bestTime : null,
      hintsUsed: Math.max(0, readNumber(entry['hintsUsed'], 0)),
      // Aeltere Spielstaende kennen keine Sterne. Sie bekommen 0 und koennen
      // sie beim naechsten Durchgang verdienen — ein bereits geloestes Level
      // rueckwirkend zu bewerten waere geraten.
      stars: Math.min(STARS.max, Math.max(0, readNumber(entry['stars'], 0))),
    };
  }
  return result;
}

function readInProgress(value: unknown): Record<string, InProgressEntry> {
  if (!isRecord(value)) {
    return {};
  }
  const result: Record<string, InProgressEntry> = {};
  for (const [levelId, entry] of Object.entries(value)) {
    if (!isRecord(entry)) {
      continue;
    }
    const counts = entry['counts'];
    if (typeof counts !== 'string' || !/^[012]*$/.test(counts)) {
      continue;
    }
    result[levelId] = { counts, elapsedMs: Math.max(0, readNumber(entry['elapsedMs'], 0)) };
  }
  return result;
}

function readSolvedByDifficulty(value: unknown): Record<Difficulty, number> {
  const result: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0, expert: 0 };
  if (!isRecord(value)) {
    return result;
  }
  for (const difficulty of DIFFICULTIES) {
    result[difficulty] = Math.max(0, readNumber(value[difficulty], 0));
  }
  return result;
}
