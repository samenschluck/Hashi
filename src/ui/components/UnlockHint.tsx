import type { SkinUnlock } from '../../config/skins.ts';
import { useUnlockHint } from '../hooks/useUnlockHint.ts';
import { CalendarIcon, StarIcon, TrophyIcon } from './Icons.tsx';
import { ProgressBar } from './Ui.tsx';

/** Gesperrtes Design: Bedingung als Zeile mit Balken darunter. */
export function UnlockHint({
  unlock,
  compact = false,
}: {
  readonly unlock: SkinUnlock;
  readonly compact?: boolean;
}): React.JSX.Element {
  const hint = useUnlockHint()(unlock);
  const icon =
    unlock.kind === 'stars' ? (
      <StarIcon filled className="h-3.5 w-3.5 shrink-0 text-amber-300" />
    ) : unlock.kind === 'streak' ? (
      <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-sky-300" />
    ) : (
      <TrophyIcon className="h-3.5 w-3.5 shrink-0 text-amber-300" />
    );
  return (
    <span className={`flex flex-col gap-1.5 ${compact ? '' : 'px-1 pt-1 pb-0.5'}`}>
      <span className="flex items-start gap-1 text-xs leading-snug font-medium text-slate-400">
        {icon}
        <span className="min-w-0">{hint.text}</span>
      </span>
      <ProgressBar value={hint.fraction} />
    </span>
  );
}
