import type { SkinUnlock } from '../../config/skins.ts';
import { achievementById, achievementProgress } from '../../core/achievements.ts';
import { unlockProgress } from '../../core/skins.ts';
import type { TranslationKey } from '../../i18n/index.ts';
import { useAppStore } from '../../state/appStore.ts';
import { useAchievementMetrics, useUnlockContext } from './useSkins.ts';

/** Text und Fortschritt fuer den Weg zu einem gesperrten Design. */
export function useUnlockHint(): (unlock: SkinUnlock) => {
  readonly text: string;
  readonly fraction: number;
} {
  const t = useAppStore((store) => store.t);
  const context = useUnlockContext();
  const metrics = useAchievementMetrics();
  return (unlock) => {
    if (unlock.kind === 'achievement') {
      const definition = achievementById(unlock.achievement);
      const name = t(`achievements.name.${unlock.achievement}` as TranslationKey);
      return {
        text: t('skins.unlock.achievement', { name }),
        fraction: definition ? achievementProgress(definition, metrics).fraction : 0,
      };
    }
    const { have, need } = unlockProgress(unlock, context);
    const fraction = need === 0 ? 1 : have / need;
    switch (unlock.kind) {
      case 'stars':
        return { text: t('skins.locked', { have, need }), fraction };
      case 'streak':
        return { text: t('skins.unlock.streak', { have, need }), fraction };
      case 'chapter':
        return {
          text: t(
            unlock.perfect === true ? 'skins.unlock.chapterPerfect' : 'skins.unlock.chapter',
            {
              chapter: t(`difficulty.${unlock.chapter}`),
              have,
              need,
            },
          ),
          fraction,
        };
      case 'anyPerfectChapter':
        return { text: t('skins.unlock.anyPerfectChapter', { have, need }), fraction };
      case 'allChapters':
        return { text: t('skins.unlock.allChapters', { have, need }), fraction };
    }
  };
}
