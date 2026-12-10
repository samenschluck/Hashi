import { STARS } from '../../config/game.ts';
import type { TranslationKey } from '../../i18n/index.ts';
import { skinSetById } from '../../core/skins.ts';
import { useAppStore } from '../../state/appStore.ts';
import { ClockIcon, PaletteIcon, TrophyIcon } from '../components/Icons.tsx';
import { Button, Stars } from '../components/Ui.tsx';
import { formatDuration } from '../format.ts';

/**
 * Begruendung zur Sternezahl. Als feste Zuordnung statt zusammengesetztem
 * Schluessel, damit fehlende Uebersetzungen beim Typcheck auffallen.
 */
const STAR_MESSAGES: Readonly<Record<number, TranslationKey>> = {
  1: 'result.stars1',
  2: 'result.stars2',
  3: 'result.stars3',
};

export function ResultScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const result = useAppStore((store) => store.result);
  const active = useAppStore((store) => store.active);
  const levels = useAppStore((store) => store.save.levels);
  const busy = useAppStore((store) => store.busy);

  const best = active ? levels[active.levelId]?.bestTimeMs : null;

  return (
    <div className="screen-column animate-screen-in flex h-full flex-col justify-between overflow-y-auto px-6 pt-12 pb-6 text-center">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-sky-300/90 uppercase">
          {active ? t(`difficulty.${active.difficulty}`) : ''}
        </p>
        <h2 className="brand-text mt-2 text-4xl font-extrabold tracking-tight">
          {t('result.title')}
        </h2>
        {result ? (
          <>
            <div className="mt-8 flex justify-center">
              <Stars
                earned={result.stars}
                size="h-14 w-14"
                animated
                label={t('result.starsLabel', { count: result.stars, max: STARS.max })}
              />
            </div>
            <p className="mt-4 text-sm text-slate-300">
              {t(STAR_MESSAGES[result.stars] ?? 'result.stars1')}
            </p>
            {result.isNewBestStars ? (
              <p className="mt-2 inline-flex rounded-full bg-amber-400/12 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/25">
                {t('result.newBestStars')}
              </p>
            ) : null}

            <div className="mt-8 grid grid-cols-2 gap-3 text-left">
              <Stat
                icon={<ClockIcon className="h-4 w-4" />}
                label={t('result.time')}
                value={formatDuration(result.timeMs)}
                note={result.isNewBest ? t('result.newBest') : null}
              />
              <Stat
                icon={<TrophyIcon className="h-4 w-4" />}
                label={t('result.bestTime')}
                value={best !== null && best !== undefined ? formatDuration(best) : '—'}
                note={null}
              />
            </div>
            {result.achievements.map((id) => (
              <div
                key={id}
                className="animate-pop-in mt-6 flex items-center gap-3 rounded-3xl bg-amber-300/10 py-2 pr-2 pl-4 text-left ring-2 ring-amber-300/60"
              >
                <TrophyIcon className="h-6 w-6 shrink-0 text-amber-300" />
                <p className="flex-1 text-sm font-semibold text-slate-100">
                  {t('achievements.new', {
                    name: t(`achievements.name.${id}` as TranslationKey),
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    useAppStore.getState().navigate('achievements');
                  }}
                  className="accent-fill min-h-12 rounded-2xl px-4 text-sm font-semibold"
                >
                  {t('skins.show')}
                </button>
              </div>
            ))}
            {result.unlockedSets.map((id) => (
              // Freischalt-Moment: direkt hier zeigen, was neu ist, und den Weg
              // ins Design-Menue anbieten. Einzelteile ohne eigene Oberflaeche
              // behalten die aktuelle.
              <div
                key={id}
                data-menu-skin={
                  skinSetById(id)?.groups?.includes('menu') === false ? undefined : id
                }
                className="animate-pop-in mt-6 flex items-center gap-3 rounded-3xl bg-(--color-board-bg) py-2 pr-2 pl-4 text-left ring-2 ring-sky-400/60"
              >
                <PaletteIcon className="h-6 w-6 text-sky-300" />
                <p className="flex-1 text-sm font-semibold text-slate-100">
                  {t('skins.unlocked', { name: t(`skins.set.${id}` as TranslationKey) })}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    useAppStore.getState().navigate('skins');
                  }}
                  className="accent-fill min-h-12 rounded-2xl px-4 text-sm font-semibold"
                >
                  {t('skins.show')}
                </button>
              </div>
            ))}
            {result.hintsUsed > 0 ? (
              <p className="mt-4 text-xs text-slate-400">
                {t('result.hintsUsed', { count: result.hintsUsed })}
              </p>
            ) : null}
          </>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <Button
          variant="primary"
          full
          large
          disabled={busy}
          onClick={() => {
            void useAppStore.getState().startNextLevel();
          }}
        >
          {t('result.next')}
        </Button>
        <Button
          full
          disabled={busy}
          onClick={() => {
            useAppStore.getState().replayLevel();
          }}
        >
          {t('result.replay')}
        </Button>
        <Button
          variant="ghost"
          full
          onClick={() => {
            useAppStore.getState().back();
          }}
        >
          {t('result.toLevels')}
        </Button>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  note,
}: {
  readonly icon: React.ReactNode;
  readonly label: string;
  readonly value: string;
  readonly note: string | null;
}): React.JSX.Element {
  return (
    <div className="surface rounded-2xl px-4 py-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-slate-50">{value}</p>
      {note ? <p className="mt-0.5 text-xs font-semibold text-emerald-300">{note}</p> : null}
    </div>
  );
}
