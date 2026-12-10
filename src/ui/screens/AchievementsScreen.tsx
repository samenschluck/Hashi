import { ACHIEVEMENTS, type AchievementDefinition } from '../../config/achievements.ts';
import { SKIN_SETS } from '../../config/skins.ts';
import { achievementProgress } from '../../core/achievements.ts';
import type { TranslationKey } from '../../i18n/index.ts';
import { useAppStore } from '../../state/appStore.ts';
import { CheckIcon, PaletteIcon, TrophyIcon } from '../components/Icons.tsx';
import { ProgressBar, ScreenFrame } from '../components/Ui.tsx';
import { formatDuration } from '../format.ts';
import { useAchievementMetrics } from '../hooks/useSkins.ts';

/**
 * Erfolge: jeder mit Beschreibung, Fortschritt und dem Design, das er
 * freischaltet. Die Reihenfolge ist die des Katalogs (`config/achievements.ts`).
 */
export function AchievementsScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const back = useAppStore((store) => store.back);
  const locale = useAppStore((store) => store.save.settings.locale);
  const metrics = useAchievementMetrics();

  const entries = ACHIEVEMENTS.map((definition) => ({
    definition,
    progress: achievementProgress(definition, metrics),
  }));
  const doneCount = entries.filter((entry) => entry.progress.done).length;
  const number = (value: number): string => value.toLocaleString(locale);

  const describe = (definition: AchievementDefinition): string =>
    definition.metric === 'fastest'
      ? t('achievements.metric.fastest', {
          chapter: t(`difficulty.${definition.chapter ?? 'easy'}`),
          time: formatDuration(definition.target),
        })
      : t(`achievements.metric.${definition.metric}`, { target: number(definition.target) });

  return (
    <ScreenFrame title={t('achievements.title')} onBack={back} backLabel={t('common.back')}>
      <div className="surface mb-4 flex flex-col gap-2 rounded-3xl p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-amber-300">
          <TrophyIcon className="h-5 w-5" />
          {t('achievements.count', { done: doneCount, total: entries.length })}
        </p>
        <ProgressBar value={doneCount / entries.length} />
      </div>
      <ul className="flex flex-col gap-3">
        {entries.map(({ definition, progress }) => {
          const rewards = SKIN_SETS.filter(
            (set) => set.unlock.kind === 'achievement' && set.unlock.achievement === definition.id,
          );
          const status =
            definition.metric === 'fastest'
              ? progress.value === null
                ? t('achievements.noTime', { target: formatDuration(definition.target) })
                : t('achievements.bestTime', {
                    time: formatDuration(progress.value),
                    target: formatDuration(definition.target),
                  })
              : `${number(progress.value ?? 0)} / ${number(definition.target)}`;
          return (
            <li
              key={definition.id}
              className={`surface flex gap-3 rounded-3xl p-3.5 ${
                progress.done ? 'ring-1 ring-amber-300/40' : ''
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  progress.done ? 'bg-amber-300/20 text-amber-300' : 'bg-white/5 text-slate-500'
                }`}
              >
                <TrophyIcon className="h-5 w-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-1.5 text-[0.95rem] font-semibold text-slate-100">
                  <span className="min-w-0 flex-1">
                    {t(`achievements.name.${definition.id}` as TranslationKey)}
                  </span>
                  {progress.done ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-300">
                      <CheckIcon className="h-3.5 w-3.5" />
                      {t('achievements.done')}
                    </span>
                  ) : null}
                </span>
                <span className="text-xs leading-snug text-slate-300">{describe(definition)}</span>
                {progress.done ? null : (
                  <span className="mt-1 flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-400">{status}</span>
                    <ProgressBar value={progress.fraction} />
                  </span>
                )}
                {rewards.map((set) => (
                  <span
                    key={set.id}
                    className="mt-1 flex items-center gap-1.5 text-xs font-medium text-sky-200"
                  >
                    <PaletteIcon className="h-3.5 w-3.5 shrink-0" />
                    {t('achievements.reward', {
                      name: t(`skins.set.${set.id}` as TranslationKey),
                    })}
                  </span>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </ScreenFrame>
  );
}
