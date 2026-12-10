import { DIFFICULTIES } from '../../config/game.ts';
import { averageSolveTime, totalStars } from '../../core/progression.ts';
import { useAppStore } from '../../state/appStore.ts';
import { BulbIcon, CheckIcon, ClockIcon, FlameIcon, StarIcon } from '../components/Icons.tsx';
import { Card, ScreenFrame, SectionLabel } from '../components/Ui.tsx';
import { formatDuration } from '../format.ts';

export function StatsScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const back = useAppStore((store) => store.back);
  const save = useAppStore((store) => store.save);
  const levelCounts = useAppStore((store) => store.levelCounts);

  const average = averageSolveTime(save);
  const stars = totalStars(save);

  return (
    <ScreenFrame title={t('stats.title')} onBack={back} backLabel={t('common.back')}>
      {save.stats.solvedTotal === 0 ? (
        <p className="mb-4 text-sm text-slate-400">{t('stats.none')}</p>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <Tile
          icon={<CheckIcon className="h-4 w-4" />}
          tone="text-emerald-300"
          label={t('stats.solved')}
          value={String(save.stats.solvedTotal)}
        />
        <Tile
          icon={<StarIcon className="h-4 w-4" />}
          tone="text-amber-300"
          label={t('stats.stars')}
          value={String(stars)}
        />
        <Tile
          icon={<ClockIcon className="h-4 w-4" />}
          tone="text-sky-300"
          label={t('stats.averageTime')}
          value={average === null ? '—' : formatDuration(average)}
        />
        <Tile
          icon={<FlameIcon className="h-4 w-4" />}
          tone="text-orange-300"
          label={t('stats.longestStreak')}
          value={String(save.daily.longestStreak)}
        />
      </div>

      <div className="surface mt-3 flex min-h-12 items-center justify-between rounded-2xl px-4">
        <span className="flex items-center gap-2 text-sm text-slate-300">
          <BulbIcon className="h-4 w-4 text-amber-300" />
          {t('stats.hintsSpent')}
        </span>
        <span className="text-sm font-semibold text-slate-100">{save.stats.hintsSpent}</span>
      </div>

      <SectionLabel>{t('levels.title')}</SectionLabel>
      <Card className="py-2">
        {DIFFICULTIES.map((difficulty) => {
          const solved = save.stats.solvedByDifficulty[difficulty];
          const total = levelCounts[difficulty] ?? 0;
          const share = total > 0 ? Math.min(1, solved / total) : 0;
          return (
            <div key={difficulty} className="py-2.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-slate-200">{t(`difficulty.${difficulty}`)}</span>
                <span className="text-xs text-slate-400">
                  <span className="font-semibold text-slate-100">{solved}</span>
                  {total > 0 ? ` / ${String(total)}` : ''}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-teal-300"
                  style={{ width: `${String(share * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </Card>
    </ScreenFrame>
  );
}

function Tile({
  icon,
  tone,
  label,
  value,
}: {
  readonly icon: React.ReactNode;
  readonly tone: string;
  readonly label: string;
  readonly value: string;
}): React.JSX.Element {
  return (
    <div className="surface rounded-2xl px-4 py-3.5">
      <p className={`flex items-center gap-1.5 text-xs font-medium ${tone}`}>
        {icon}
        <span className="text-slate-400">{label}</span>
      </p>
      <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50">{value}</p>
    </div>
  );
}
