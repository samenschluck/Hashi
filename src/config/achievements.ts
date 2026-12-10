import type { ChapterId } from './skins.ts';

/**
 * Katalog der Erfolge.
 *
 * Ein Erfolg ist ein Messwert und ein Ziel. Erreicht wird er, sobald der
 * Messwert das Ziel erreicht — bei Zeiten, sobald die Bestzeit **darunter**
 * liegt. Erfolge werden wie Freischaltungen aus dem Spielstand berechnet und
 * nie gespeichert. Die Belohnung steht beim Design (`SKIN_SETS`, Bedingung
 * `achievement`), nicht hier.
 *
 * Kennungen stehen in Texten und Belohnungen: **nie aendern, nie
 * wiederverwenden.**
 */
export type AchievementMetric =
  /** Geloeste Raetsel insgesamt, jede Art. */
  | 'solved'
  /** Geloest ohne Tipp. */
  | 'clean'
  /** Experten-Raetsel ohne Tipp. */
  | 'cleanExpert'
  /** Geloest mit 3 Sternen (ohne Tipp und ohne Rueckgaengig). */
  | 'perfect'
  /** Gebaute Bruecken in geloesten Raetseln. */
  | 'bridges'
  /** Laengste Folge von Tagen mit mindestens einem geloesten Raetsel. */
  | 'playStreak'
  /** Tage mit mindestens einem geloesten Raetsel insgesamt. */
  | 'playDays'
  /** Geloeste Tagesraetsel insgesamt. */
  | 'daily'
  /** Geloeste Endlos-Raetsel. */
  | 'endless'
  /** Verschiedene Designs, die man schon getragen hat. */
  | 'worn'
  /** Tutorial abgeschlossen (0 oder 1). */
  | 'tutorial'
  /** Bestzeit im Kapitel — kleiner ist besser. */
  | 'fastest';

export interface AchievementDefinition {
  readonly id: string;
  readonly metric: AchievementMetric;
  /** Ziel; bei `fastest` die Zeit in Millisekunden, die man unterbieten muss. */
  readonly target: number;
  /** Nur bei `fastest`: welches Kapitel. */
  readonly chapter?: ChapterId;
}

const count = (id: string, metric: AchievementMetric, target: number): AchievementDefinition => ({
  id,
  metric,
  target,
});
const fast = (id: string, chapter: ChapterId, seconds: number): AchievementDefinition => ({
  id,
  metric: 'fastest',
  target: seconds * 1000,
  chapter,
});

/** Alle Erfolge in Anzeigereihenfolge (je Thema aufsteigend). */
export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  count('tutorial', 'tutorial', 1),
  count('solve-1', 'solved', 1),
  count('solve-10', 'solved', 10),
  count('solve-25', 'solved', 25),
  count('solve-50', 'solved', 50),
  count('solve-100', 'solved', 100),
  count('solve-250', 'solved', 250),
  count('solve-500', 'solved', 500),
  count('clean-10', 'clean', 10),
  count('clean-50', 'clean', 50),
  count('clean-100', 'clean', 100),
  count('clean-200', 'clean', 200),
  count('clean-expert-10', 'cleanExpert', 10),
  count('perfect-25', 'perfect', 25),
  count('perfect-50', 'perfect', 50),
  count('perfect-100', 'perfect', 100),
  count('perfect-300', 'perfect', 300),
  fast('fast-easy', 'easy', 30),
  fast('fast-medium', 'medium', 60),
  fast('fast-hard', 'hard', 120),
  fast('fast-expert', 'expert', 180),
  count('bridges-1000', 'bridges', 1000),
  count('bridges-2500', 'bridges', 2500),
  count('bridges-5000', 'bridges', 5000),
  count('bridges-10000', 'bridges', 10000),
  count('play-7', 'playStreak', 7),
  count('play-30', 'playStreak', 30),
  count('days-100', 'playDays', 100),
  count('daily-10', 'daily', 10),
  count('daily-25', 'daily', 25),
  count('daily-50', 'daily', 50),
  count('daily-100', 'daily', 100),
  count('endless-10', 'endless', 10),
  count('endless-50', 'endless', 50),
  count('endless-100', 'endless', 100),
  count('wear-5', 'worn', 5),
  count('wear-10', 'worn', 10),
  count('wear-15', 'worn', 15),
];
