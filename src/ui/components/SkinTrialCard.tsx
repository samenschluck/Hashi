import { useState } from 'react';
import { trialCandidates } from '../../core/skins.ts';
import type { TranslationKey } from '../../i18n/index.ts';
import { useAdStore } from '../../state/adStore.ts';
import { useAppStore } from '../../state/appStore.ts';
import { useSkinTrial, useUnlockContext } from '../hooks/useSkins.ts';
import { PaletteIcon, PlayIcon } from './Icons.tsx';
import { Button } from './Ui.tsx';

/**
 * „Design-Set ausprobieren": nach einem vollstaendig angesehenen Video ein
 * zufaelliges, noch gesperrtes ganzes Set fuer drei Stunden (`SKIN_TRIAL`).
 * Mit „Werbung entfernen" ohne Video. Sind alle solchen Sets frei, verschwindet die
 * Karte.
 */
export function SkinTrialCard({
  onStarted,
}: {
  readonly onStarted: (setId: string) => void;
}): React.JSX.Element | null {
  const t = useAppStore((store) => store.t);
  const adsRemoved = useAppStore((store) => store.save.ads.adsRemoved);
  const showing = useAdStore((store) => store.showingRewarded);
  const context = useUnlockContext();
  const trial = useSkinTrial();
  const [message, setMessage] = useState<string | null>(null);

  const setName = (id: string): string => t(`skins.set.${id}` as TranslationKey);

  if (trial.setId !== null) {
    const minutesLeft = Math.max(1, Math.ceil(trial.remainingMs / 60_000));
    const hours = Math.floor(minutesLeft / 60);
    const minutes = minutesLeft % 60;
    const time =
      hours > 0
        ? t('skins.trial.hoursMinutes', { hours, minutes })
        : t('skins.trial.minutes', { minutes });
    return (
      <div className="surface-strong rounded-3xl p-3">
        <p className="flex items-center gap-2 px-1 text-[0.95rem] font-semibold text-slate-100">
          <PaletteIcon className="h-5 w-5 text-sky-300" />
          {t('skins.trial.active', { name: setName(trial.setId) })}
        </p>
        <p className="mt-1 px-1 text-sm text-slate-300">{t('skins.trial.remaining', { time })}</p>
      </div>
    );
  }

  if (trialCandidates(context).length === 0) {
    return null;
  }

  const grant = (): void => {
    const setId = useAppStore.getState().startSkinTrial();
    if (setId !== null) {
      setMessage(null);
      useAppStore.getState().setNotice(t('skins.trial.started', { name: setName(setId) }));
      onStarted(setId);
    }
  };

  const start = (): void => {
    if (adsRemoved) {
      grant();
      return;
    }
    void (async () => {
      const outcome = await useAdStore.getState().watchRewarded();
      if (outcome === 'rewarded') {
        grant();
      } else if (outcome === 'unavailable') {
        setMessage(t('hints.unavailable'));
        useAdStore.getState().preload();
      }
      // Abgebrochen: nichts passiert, kein Nachteil.
    })();
  };

  return (
    <div className="surface-strong rounded-3xl p-3">
      <p className="flex items-center gap-2 px-1 text-[0.95rem] font-semibold text-slate-100">
        <PaletteIcon className="h-5 w-5 text-sky-300" />
        {t('skins.trial.title')}
      </p>
      <p className="mt-1 mb-3 px-1 text-sm text-slate-300">
        {t(adsRemoved ? 'skins.trial.textNoAds' : 'skins.trial.text')}
      </p>
      <Button
        full
        variant="primary"
        disabled={showing}
        icon={adsRemoved ? undefined : <PlayIcon className="h-4 w-4" />}
        onClick={start}
      >
        {t(adsRemoved ? 'skins.trial.start' : 'skins.trial.watch')}
      </Button>
      {message !== null ? <p className="mt-2 px-1 text-xs text-amber-200">{message}</p> : null}
    </div>
  );
}
