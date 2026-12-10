import { useMemo, useState } from 'react';
import {
  SKIN_GROUPS,
  SKIN_SETS,
  type SkinGroup,
  type SkinSetDefinition,
  type SkinTier,
} from '../../config/skins.ts';
import { isFullSet, selectionForSet, skinGroupsOf, type SkinSelection } from '../../core/skins.ts';
import type { TranslationKey } from '../../i18n/index.ts';
import { useAppStore } from '../../state/appStore.ts';
import { CheckIcon, LockIcon, PlayIcon, StarIcon } from '../components/Icons.tsx';
import { SetDots, SkinSwatch } from '../components/SkinSwatch.tsx';
import { SkinPreview } from '../components/SkinPreview.tsx';
import { SkinTrialCard } from '../components/SkinTrialCard.tsx';
import { Button, NewBadge, ScreenFrame, SectionLabel, Tabs } from '../components/Ui.tsx';
import { UnlockHint } from '../components/UnlockHint.tsx';
import { useUnlockHint } from '../hooks/useUnlockHint.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import {
  useCampaignStars,
  useNewSkins,
  useSkinAvailable,
  useSkinTrial,
  useSkins,
} from '../hooks/useSkins.ts';

type Tab = 'sets' | SkinGroup;

/** Vorschau eines noch nicht angezogenen Teils oder Sets. */
type Preview =
  | { readonly kind: 'set'; readonly id: string }
  | {
      readonly kind: 'group';
      readonly group: SkinGroup;
      readonly id: string;
    };

const TIERS: readonly SkinTier[] = ['color', 'theme', 'streak', 'achievement', 'item'];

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
  const fresh = useNewSkins();
  const ownedOnly = useAppStore((store) => store.save.settings.skinsOwnedOnly);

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
  const unlockHint = useUnlockHint();
  const previewSet = previewId !== null ? SKIN_SETS.find((set) => set.id === previewId) : undefined;
  const previewLocked =
    previewSet !== undefined && !available(previewSet.id)
      ? unlockHint(previewSet.unlock).text
      : null;

  const setName = (id: string): string => t(`skins.set.${id}` as TranslationKey);

  // Reiter mit frisch freigeschalteten Designs bekommen einen Punkt.
  const tabs = (['sets', ...SKIN_GROUPS] as const).map((id) => ({
    id,
    label: id === 'sets' ? t('skins.tab.sets') : t(`skins.group.${id}`),
    ...(SKIN_SETS.some((set) => fresh.has(set.id) && inTab(set, id))
      ? { badge: t('skins.new') }
      : {}),
  }));

  const listed = (tier: SkinTier): readonly SkinSetDefinition[] =>
    SKIN_SETS.filter(
      (set) => set.tier === tier && inTab(set, tab) && (!ownedOnly || available(set.id)),
    );
  const nothingListed = TIERS.every((tier) => listed(tier).length === 0);

  const choose = (next: Preview): void => {
    setPreview(next);
    if (fresh.has(next.id)) {
      useAppStore.getState().markSkinsSeen([next.id]);
    }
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
        {previewLocked !== null ? (
          <p className="flex items-start gap-1.5 px-4 pb-3 text-xs leading-snug font-medium text-amber-200">
            <LockIcon className="mt-px h-3.5 w-3.5 shrink-0" />
            {previewLocked}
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
      <OwnedOnlyToggle
        checked={ownedOnly}
        label={t('skins.ownedOnly')}
        onChange={(value) => {
          useAppStore.getState().updateSettings({ skinsOwnedOnly: value });
        }}
      />
      {tab === 'sets' ? (
        <SkinTrialCard
          onStarted={(setId) => {
            setPreview({ kind: 'set', id: setId });
            setPlayToken((value) => value + 1);
          }}
        />
      ) : null}
      {TIERS.map((tier) => {
        const sets = listed(tier);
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
                        {fresh.has(set.id) ? <NewBadge label={t('skins.new')} /> : null}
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
                        <UnlockHint unlock={set.unlock} />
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
                        {fresh.has(set.id) ? <NewBadge label={t('skins.new')} /> : null}
                        {trialSet === set.id ? <TrialBadge /> : null}
                        {equipped ? <CheckIcon className="h-4 w-4 text-sky-300" /> : null}
                        {unlocked ? null : <LockIcon className="h-4 w-4 text-slate-400" />}
                      </span>
                      {unlocked ? null : (
                        <span className="px-1 pb-1">
                          <UnlockHint unlock={set.unlock} compact />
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
      {ownedOnly && nothingListed ? (
        <p className="px-1 py-6 text-center text-sm text-slate-400">{t('skins.ownedEmpty')}</p>
      ) : null}
      <p className="mt-6 px-1 text-xs leading-snug text-slate-400">{t('skins.starsHint')}</p>
    </ScreenFrame>
  );
}

/** Steht ein Set im Reiter? „Sets" zeigt nur ganze Sets, Gruppen auch Einzelteile. */
function inTab(set: SkinSetDefinition, tab: Tab): boolean {
  return tab === 'sets' ? isFullSet(set) : skinGroupsOf(set).includes(tab);
}

/** Feld zum Anhaken: nur freigeschaltete Designs zeigen. */
function OwnedOnlyToggle({
  checked,
  label,
  onChange,
}: {
  readonly checked: boolean;
  readonly label: string;
  readonly onChange: (value: boolean) => void;
}): React.JSX.Element {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => {
        onChange(!checked);
      }}
      className="surface mb-3 flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-left text-sm font-medium text-slate-200 active:bg-white/10"
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
          checked ? 'accent-fill' : 'ring-2 ring-slate-500 ring-inset'
        }`}
      >
        {checked ? <CheckIcon className="h-3.5 w-3.5" /> : null}
      </span>
      {label}
    </button>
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
