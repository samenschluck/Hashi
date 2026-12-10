import { useState } from 'react';
import { ADS, HINTS } from '../../config/game.ts';
import { remainingRewardedToday } from '../../core/progression.ts';
import { useAdStore } from '../../state/adStore.ts';
import { useAppStore } from '../../state/appStore.ts';
import { BulbIcon, PlayIcon } from './Icons.tsx';
import { Button, Dialog } from './Ui.tsx';

export interface RewardDialogProps {
  readonly onClose: () => void;
}

/**
 * „Keine Tipps mehr — Video ansehen?"
 *
 * Belohnung sind hier Tipps (die zweite Belohnung, ein Probe-Design, steht in
 * `SkinTrialCard`), und es gibt sie erst nach einem **vollstaendig** angesehenen
 * Video. Ein Abbruch kostet nichts und bringt nichts.
 *
 * Drei Faelle fuehren dazu, dass der Knopf gesperrt ist — und in allen dreien
 * steht eine klare Meldung statt eines Endlos-Spinners:
 * kein Video geladen, Tageslimit erreicht, oder gerade laeuft schon eines.
 */
export function RewardDialog({ onClose }: RewardDialogProps): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const save = useAppStore((store) => store.save);
  const rewardedReady = useAdStore((store) => store.rewardedReady);
  const showing = useAdStore((store) => store.showingRewarded);

  const [message, setMessage] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const remaining = remainingRewardedToday(save, now);
  const limitReached = remaining <= 0;
  const disabled = showing || limitReached || !rewardedReady;

  const watch = (): void => {
    void (async () => {
      const outcome = await useAdStore.getState().watchRewarded();
      if (outcome === 'rewarded') {
        useAppStore.getState().grantRewardHints();
        onClose();
        return;
      }
      if (outcome === 'unavailable') {
        setMessage(t('hints.unavailable'));
        useAdStore.getState().preload();
        return;
      }
      // Abgebrochen: keine Gutschrift, aber auch keine Strafe.
      onClose();
    })();
  };

  return (
    <Dialog
      title={t('hints.title')}
      onDismiss={onClose}
      icon={<BulbIcon className="h-7 w-7" />}
      actions={
        <>
          <Button
            variant="primary"
            full
            large
            disabled={disabled}
            icon={<PlayIcon className="h-4 w-4" />}
            onClick={watch}
          >
            {t('hints.watch')}
          </Button>
          <Button variant="ghost" full onClick={onClose}>
            {t('hints.later')}
          </Button>
        </>
      }
    >
      <p>{t('hints.offer', { count: HINTS.rewardedGrant })}</p>
      {limitReached ? <p className="mt-2 text-amber-200">{t('hints.dailyLimit')}</p> : null}
      {!limitReached && !rewardedReady ? (
        <p className="mt-2 text-amber-200">{t('hints.unavailable')}</p>
      ) : null}
      {message ? <p className="mt-2 text-amber-200">{message}</p> : null}
      {!limitReached ? (
        // Die verbleibenden Videos des Tages als Punkte statt als „5 / 5".
        <p
          className="mt-4 flex justify-center gap-1.5"
          aria-label={`${String(remaining)} / ${String(ADS.maxRewardedPerDay)}`}
        >
          {Array.from({ length: ADS.maxRewardedPerDay }, (_, index) => (
            <span
              key={index}
              className={`h-1.5 w-5 rounded-full ${index < remaining ? 'bg-sky-400' : 'bg-white/12'}`}
            />
          ))}
        </p>
      ) : null}
    </Dialog>
  );
}
