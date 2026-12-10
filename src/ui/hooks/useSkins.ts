import { useEffect, useMemo, useState } from 'react';
import {
  activeTrialSet,
  campaignStars,
  effectiveSkins,
  isSkinSetAvailable,
  newSkinSets,
  unlockContext,
  type SkinSelection,
  type UnlockContext,
} from '../../core/skins.ts';
import { achievementMetrics, type AchievementMetrics } from '../../core/achievements.ts';
import { useAppStore } from '../../state/appStore.ts';

/** Sterne aus der Kampagne, die fuer Freischaltungen zaehlen. */
export function useCampaignStars(): number {
  const levels = useAppStore((store) => store.save.levels);
  return useMemo(() => campaignStars(levels), [levels]);
}

/**
 * Alles, was ueber Freischaltungen entscheidet: Sterne, Serien, Erfolge,
 * Kapitel. Neu berechnet nur, wenn sich einer der Teile des Spielstands
 * aendert, aus denen es entsteht.
 */
export function useUnlockContext(): UnlockContext {
  const save = useAppStore((store) => store.save);
  const { levels, daily, progress, stats } = save;
  return useMemo(() => unlockContext(save), [levels, daily, progress, stats]);
}

/**
 * Laufendes Probe-Design und die Restzeit. Zeichnet jede Minute neu, und genau
 * beim Ablauf, damit das Design dann ohne Neustart zurueckfaellt.
 */
export function useSkinTrial(): {
  readonly setId: string | null;
  readonly remainingMs: number;
  readonly now: number;
} {
  const trial = useAppStore((store) => store.save.skinTrial);
  const lastSeen = useAppStore((store) => store.save.clock.lastSeenEpochMs);
  const [, setTick] = useState(0);
  const now = Math.max(Date.now(), lastSeen);
  const setId = activeTrialSet(trial, now);
  const remainingMs = setId !== null && trial !== null ? trial.untilMs - now : 0;

  useEffect(() => {
    if (remainingMs <= 0) {
      return undefined;
    }
    const timer = window.setTimeout(
      () => {
        setTick((value) => value + 1);
      },
      Math.min(remainingMs + 50, 60_000 - (Date.now() % 60_000) + 50),
    );
    return () => {
      window.clearTimeout(timer);
    };
  });

  return { setId, remainingMs, now };
}

/** Frei durch Sterne oder gerade zum Ausprobieren? */
export function useSkinAvailable(): (setId: string) => boolean {
  const context = useUnlockContext();
  const trial = useAppStore((store) => store.save.skinTrial);
  const { now } = useSkinTrial();
  return (setId) => isSkinSetAvailable(context, setId, trial, now);
}

/**
 * Angezeigtes Aussehen je Gruppe. Eine gespeicherte Wahl, die nicht (mehr)
 * frei ist, faellt zurueck — nach einem Probe-Design auf die Wahl davor.
 */
export function useSkins(): SkinSelection {
  const chosen = useAppStore((store) => store.save.settings.skins);
  const trial = useAppStore((store) => store.save.skinTrial);
  const context = useUnlockContext();
  const { setId } = useSkinTrial();
  // Ob das Probe-Set laeuft, weiss `useSkinTrial` schon; als Zeitpunkt reicht
  // deshalb „davor" (0) oder „danach" (unendlich).
  const at = setId === null ? Number.POSITIVE_INFINITY : 0;
  return useMemo(() => effectiveSkins(chosen, context, trial, at), [chosen, context, trial, at]);
}

/** Zaehler fuer die Erfolge, neu berechnet nur bei Aenderungen am Spielstand. */
export function useAchievementMetrics(): AchievementMetrics {
  const save = useAppStore((store) => store.save);
  const { levels, daily, progress, stats } = save;
  return useMemo(() => achievementMetrics(save), [levels, daily, progress, stats]);
}

/** Freigeschaltet, aber noch nicht angesehen: Markierung „Neu". */
export function useNewSkins(): ReadonlySet<string> {
  const context = useUnlockContext();
  const seen = useAppStore((store) => store.save.skinsSeen);
  return useMemo(() => newSkinSets(context, seen), [context, seen]);
}
