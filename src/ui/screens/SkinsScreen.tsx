import { useMemo, useState } from 'react';
import { SKIN_GROUPS, SKIN_SETS, type SkinGroup, type SkinTier } from '../../config/skins.ts';
import { selectionForSet, type SkinSelection } from '../../core/skins.ts';
import type { TranslationKey } from '../../i18n/index.ts';
import { useAppStore } from '../../state/appStore.ts';
import { CheckIcon, LockIcon, PlayIcon, StarIcon } from '../components/Icons.tsx';
import { SetDots, SkinSwatch } from '../components/SkinSwatch.tsx';
import { SkinPreview } from '../components/SkinPreview.tsx';
import { SkinTrialCard } from '../components/SkinTrialCard.tsx';
import { Button, ProgressBar, ScreenFrame, SectionLabel, Tabs } from '../components/Ui.tsx';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { useCampaignStars, useSkinAvailable, useSkinTrial, useSkins } from '../hooks/useSkins.ts';

type Tab = 'sets' | SkinGroup;

/** Vorschau eines noch nicht angezogenen Teils oder Sets. */
type Preview =
  | { readonly kind: 'set'; readonly id: string }
  | {
      readonly kind: 'group';
      readonly group: SkinGroup;
      readonly id: string;
    };

const TIERS: readonly SkinTier[] = ['color', 'theme'];

/**
 * Design-Menue.
 *
 * Oben steht immer eine Live-Vorschau mit dem echten Renderer. Darunter je
 * Gruppe ein Reiter, dazu „Sets" mit dem Knopf, der ein ganzes Set auf einmal
 * anzieht. Antippen eines freien Teils zieht es sofort an; ein gesperrtes Teil
 * wird nur in der Vorschau gezeigt, mit dem Weg dorthin.
 */
export function SkinsScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const chosen = useAppStore((store) => store.save.settings.skins);
  const colorblind = useAppStore((store) => store.save.settings.colorblind);
  const shown = useSkins();
  const stars = useCampaignStars();
  const available = useSkinAvailable();
  const trialSet = useSkinTrial().setId;

  // Auf niedrigen Bildschirmen — kleines Telefon, Telefon quer — bliebe unter
  // einer festen Vorschau kaum Platz fuer die Liste. Dort scrollt sie mit.
  const short = useMediaQuery('(max-height: 40rem)');

  const [tab, setTab] = useState<Tab>('sets');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [playToken, setPlayToken] = useState(0);

  const previewSkins: SkinSelection = useMemo(() => {
    if (!preview) {
      return shown;
    }
    return preview.kind === 'set'
      ? selectionForSet(preview.id)
      : { ...shown, [preview.group]: preview.id };
  }, [preview, shown]);

  const previewId = preview?.id ?? null;
  const previewLockedAt =
    previewId !== null && !available(previewId)
      ? (SKIN_SETS.find((set) => set.id === previewId)?.starsRequired ?? null)
      : null;

  const setName = (id: string): string => t(`skins.set.${id}` as TranslationKey);

  const tabs = [
    { id: 'sets' as const, label: t('skins.tab.sets') },
    ...SKIN_GROUPS.map((group) => ({ id: group, label: t(`skins.group.${group}`) })),
  ];

  const choose = (next: Preview): void => {
    setPreview(next);
    if (available(next.id)) {
      if (next.kind === 'group') {
        useAppStore.getState().equipSkin(next.group, next.id);
      }
    }
    if (next.kind === 'group' ? next.group === 'effect' : true) {
      setPlayToken((value) => value + 1);
    }
  };

  const top = (
    <div className="flex flex-col gap-3">
      <div
        data-menu-skin={previewSkins.menu}
        className="relative overflow-hidden rounded-3xl bg-(--color-board-bg) ring-1 ring-white/10"
        style={{
          backgroundImage:
            'radial-gradient(120% 70% at 50% -10%, var(--skin-glow-a), transparent 70%), radial-gradient(90% 60% at 100% 110%, var(--skin-glow-b), transparent 70%), var(--skin-bg-image)',
          backgroundSize: 'cover',
          imageRendering: 'pixelated',
        }}
      >
        <div className="flex items-center justify-between gap-2 px-4 pt-3">
          <p className="truncate text-sm font-semibold text-slate-100">
            {previewId !== null ? setName(previewId) : t('skins.preview')}
          </p>
          <button
            type="button"
            onClick={() => {
              setPlayToken((value) => value + 1);
            }}
            aria-label={t('skins.play')}
            className="accent-fill flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95"
          >
            <PlayIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="h-[clamp(7rem,22vh,12rem)] px-2 pb-2">
          <SkinPreview skins={previewSkins} colorblind={colorblind} playToken={playToken} />
        </div>
        {previewLockedAt !== null ? (
          <p className="flex items-center gap-1.5 px-4 pb-3 text-xs font-medium text-amber-200">
            <LockIcon className="h-3.5 w-3.5" />
            {t('skins.previewLocked', { need: previewLockedAt })}
          </p>
        ) : null}
      </div>
      <p className="flex items-center gap-1.5 px-1 text-sm font-semibold text-amber-300">
        <StarIcon filled className="h-4 w-4" />
        {t('skins.stars', { count: stars })}
      </p>
      <Tabs
        items={tabs}
        value={tab}
        label={t('skins.title')}
        onChange={(next) => {
          setTab(next);
          setPreview(null);
        }}
      />
    </div>
  );

  return (
    <ScreenFrame
      title={t('skins.title')}
      onBack={() => {
        useAppStore.getState().back();
      }}
      backLabel={t('game.back')}
      top={short ? undefined : top}
    >
      {short ? top : null}
      {tab === 'sets' ? (
        <SkinTrialCard
          onStarted={(setId) => {
            setPreview({ kind: 'set', id: setId });
            setPlayToken((value) => value + 1);
          }}
        />
      ) : null}
      {TIERS.map((tier) => {
        const sets = SKIN_SETS.filter((set) => set.tier === tier);
        if (sets.length === 0) {
          return null;
        }
        return (
          <section key={tier}>
            <SectionLabel>{t(`skins.tier.${tier}`)}</SectionLabel>
            {tab === 'sets' ? (
              <div className="flex flex-col gap-3">
                {sets.map((set) => {
                  const unlocked = available(set.id);
                  const wearing = SKIN_GROUPS.every((group) => chosen[group] === set.id);
                  return (
                    <div
                      key={set.id}
                      className={`surface rounded-3xl p-3 ${
                        previewId === set.id ? 'ring-2 ring-sky-400' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          choose({ kind: 'set', id: set.id });
                        }}
                        className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-1 text-left"
                      >
                        <SetDots setId={set.id} />
                        <span className="flex-1 text-[0.95rem] font-semibold text-slate-100">
                          {setName(set.id)}
                        </span>
                        {trialSet === set.id ? <TrialBadge /> : null}
                        {unlocked ? null : <LockIcon className="h-4 w-4 text-slate-400" />}
                      </button>
                      {unlocked ? (
                        <Button
                          full
                          variant={wearing ? 'ghost' : 'secondary'}
                          disabled={wearing}
                          icon={wearing ? <CheckIcon className="h-4 w-4" /> : undefined}
                          onClick={() => {
                            useAppStore.getState().equipSkinSet(set.id);
                            setPreview(null);
                          }}
                        >
                          {wearing ? t('skins.setEquipped') : t('skins.equipSet')}
                        </Button>
                      ) : (
                        <LockedProgress have={stars} need={set.starsRequired} />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 min-[30rem]:grid-cols-3">
                {sets.map((set) => {
                  const group = tab;
                  const unlocked = available(set.id);
                  const equipped = shown[group] === set.id;
                  return (
                    <button
                      key={set.id}
                      type="button"
                      aria-pressed={equipped}
                      onClick={() => {
                        choose({ kind: 'group', group, id: set.id });
                      }}
                      className={`surface flex min-h-12 flex-col gap-2 rounded-3xl p-2.5 text-left transition-transform active:scale-[0.98] ${
                        equipped ? 'ring-2 ring-sky-400' : ''
                      }`}
                    >
                      <span className={unlocked ? '' : 'opacity-70'}>
                        <SkinSwatch group={group} setId={set.id} />
                      </span>
                      <span className="flex items-center gap-1.5 px-1 text-sm font-semibold text-slate-100">
                        <span className="min-w-0 flex-1 truncate">{setName(set.id)}</span>
                        {trialSet === set.id ? <TrialBadge /> : null}
                        {equipped ? <CheckIcon className="h-4 w-4 text-sky-300" /> : null}
                        {unlocked ? null : <LockIcon className="h-4 w-4 text-slate-400" />}
                      </span>
                      {unlocked ? null : (
                        <span className="px-1 pb-1">
                          <LockedProgress have={stars} need={set.starsRequired} compact />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
      <p className="mt-6 px-1 text-xs leading-snug text-slate-400">{t('skins.starsHint')}</p>
    </ScreenFrame>
  );
}

function LockedProgress({
  have,
  need,
  compact = false,
}: {
  readonly have: number;
  readonly need: number;
  readonly compact?: boolean;
}): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  return (
    <span className={`flex flex-col gap-1.5 ${compact ? '' : 'px-1 pt-1 pb-0.5'}`}>
      <span className="flex items-center gap-1 text-xs font-medium text-slate-400">
        <StarIcon filled className="h-3.5 w-3.5 text-amber-300" />
        {t('skins.locked', { have: Math.min(have, need), need })}
      </span>
      <ProgressBar value={need === 0 ? 1 : have / need} />
    </span>
  );
}

/** Kleines Schild „Probe" an einem Set, das gerade ausprobiert wird. */
function TrialBadge(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  return (
    <span className="rounded-full bg-sky-400/15 px-2 py-0.5 text-xs font-semibold text-sky-200">
      {t('skins.trial.badge')}
    </span>
  );
}
