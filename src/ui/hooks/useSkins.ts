import { useEffect, useMemo, useState } from 'react';
import {
  activeTrialSet,
  campaignStars,
  effectiveSkins,
  isSkinSetAvailable,
  type SkinSelection,
} from '../../core/skins.ts';
import { useAppStore } from '../../state/appStore.ts';

/** Sterne aus der Kampagne, die fuer Freischaltungen zaehlen. */
export function useCampaignStars(): number {
  const levels = useAppStore((store) => store.save.levels);
  return useMemo(() => campaignStars(levels), [levels]);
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
  const stars = useCampaignStars();
  const trial = useAppStore((store) => store.save.skinTrial);
  const { now } = useSkinTrial();
  return (setId) => isSkinSetAvailable(stars, setId, trial, now);
}

/**
 * Angezeigtes Aussehen je Gruppe. Eine gespeicherte Wahl, die nicht (mehr)
 * frei ist, faellt zurueck — nach einem Probe-Design auf die Wahl davor.
 */
export function useSkins(): SkinSelection {
  const chosen = useAppStore((store) => store.save.settings.skins);
  const trial = useAppStore((store) => store.save.skinTrial);
  const stars = useCampaignStars();
  const { setId } = useSkinTrial();
  // Ob das Probe-Set laeuft, weiss `useSkinTrial` schon; als Zeitpunkt reicht
  // deshalb „davor" (0) oder „danach" (unendlich).
  const at = setId === null ? Number.POSITIVE_INFINITY : 0;
  return useMemo(() => effectiveSkins(chosen, stars, trial, at), [chosen, stars, trial, at]);
}
