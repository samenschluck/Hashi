import { useMemo } from 'react';
import { campaignStars, effectiveSkins, type SkinSelection } from '../../core/skins.ts';
import { useAppStore } from '../../state/appStore.ts';

/** Sterne aus der Kampagne, die fuer Freischaltungen zaehlen. */
export function useCampaignStars(): number {
  const levels = useAppStore((store) => store.save.levels);
  return useMemo(() => campaignStars(levels), [levels]);
}

/**
 * Angezeigtes Aussehen je Gruppe. Eine gespeicherte Wahl, die nicht (mehr)
 * frei ist, faellt dabei auf „Nachtmeer" zurueck.
 */
export function useSkins(): SkinSelection {
  const chosen = useAppStore((store) => store.save.settings.skins);
  const stars = useCampaignStars();
  return useMemo(() => effectiveSkins(chosen, stars), [chosen, stars]);
}
