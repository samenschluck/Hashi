import { useState, type ReactNode } from 'react';
import { useAppStore } from '../../state/appStore.ts';
import {
  BrandMark,
  BulbIcon,
  CapIcon,
  CalendarIcon,
  ChartIcon,
  ChevronRightIcon,
  GearIcon,
  PaletteIcon,
  PlayIcon,
  TrophyIcon,
} from '../components/Icons.tsx';
import { SplitFlag } from '../components/LanguageSwitch.tsx';
import { RewardDialog } from '../components/RewardDialog.tsx';
import { Button, NewDot } from '../components/Ui.tsx';
import { useNewSkins } from '../hooks/useSkins.ts';

export function MenuScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const hasNewSkins = useNewSkins().size > 0;
  const navigate = useAppStore((store) => store.navigate);
  const hints = useAppStore((store) => store.save.hints.balance);
  const busy = useAppStore((store) => store.busy);
  const [showRefill, setShowRefill] = useState(false);

  // `overflow-y-auto`: Auf sehr niedrigen Bildschirmen wird es knapp. Da
  // `justify-between` den oberen Rand stehen laesst, ist der Inhalt dann
  // schiebbar statt abgeschnitten.
  return (
    <div className="screen-column animate-screen-in flex h-full flex-col justify-between gap-6 overflow-y-auto px-6 pt-10 pb-6">
      <div className="flex flex-col items-center text-center">
        <BrandMark className="h-14 w-28 drop-shadow-[0_8px_24px_var(--skin-accent-shadow)]" />
        <h1 className="brand-text mt-4 text-5xl font-extrabold tracking-tight">{t('app.name')}</h1>
        <p className="mt-2 text-sm font-medium tracking-wide text-slate-400">{t('app.tagline')}</p>
      </div>

      <nav className="flex flex-col gap-3">
        <Button
          variant="primary"
          full
          large
          icon={<PlayIcon className="h-5 w-5" />}
          onClick={() => {
            navigate('levels');
          }}
        >
          {t('menu.play')}
        </Button>
        <div className="surface mt-1 flex flex-col overflow-hidden rounded-3xl">
          <MenuRow
            icon={<CalendarIcon />}
            label={t('menu.daily')}
            disabled={busy}
            onClick={() => {
              navigate('daily');
            }}
          />
          <MenuRow
            icon={<PaletteIcon />}
            label={t('menu.skins')}
            trailing={hasNewSkins ? <NewDot label={t('skins.new')} /> : undefined}
            onClick={() => {
              navigate('skins');
            }}
          />
          <MenuRow
            icon={<TrophyIcon />}
            label={t('menu.achievements')}
            onClick={() => {
              navigate('achievements');
            }}
          />
          <MenuRow
            icon={<ChartIcon />}
            label={t('menu.stats')}
            onClick={() => {
              navigate('stats');
            }}
          />
          {/* Statt eines Regeltexts ein gefuehrtes Tutorial-Level. Die Regeln zum
              Nachlesen sind von dessen Abschluss aus erreichbar. */}
          <MenuRow
            icon={<CapIcon />}
            label={t('menu.tutorial')}
            onClick={() => {
              useAppStore.getState().startTutorial();
            }}
          />
          {/* Die geteilte Flagge zeigt auch ohne Sprachkenntnis, dass hier die
              Sprachwahl steckt. */}
          <MenuRow
            icon={<GearIcon />}
            label={t('menu.settings')}
            trailing={<SplitFlag />}
            onClick={() => {
              navigate('settings');
            }}
          />
        </div>
      </nav>

      <div className="surface flex items-center gap-3 rounded-3xl py-2 pr-2 pl-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400/12 text-amber-300">
          <BulbIcon className="h-5 w-5" />
        </span>
        <p className="flex-1 text-sm font-medium text-slate-200">
          {t('game.hintsLeft', { count: hints })}
        </p>
        <button
          type="button"
          onClick={() => {
            setShowRefill(true);
          }}
          className="min-h-11 rounded-2xl px-4 text-sm font-semibold text-sky-300 transition-colors active:bg-sky-400/10"
        >
          {t('menu.refillHints')}
        </button>
      </div>

      {showRefill ? (
        <RewardDialog
          onClose={() => {
            setShowRefill(false);
          }}
        />
      ) : null}
    </div>
  );
}

/** Eine Zeile der Menueliste: Symbol, Beschriftung, Pfeil. */
function MenuRow({
  icon,
  label,
  onClick,
  trailing,
  disabled = false,
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly onClick: () => void;
  readonly trailing?: ReactNode;
  readonly disabled?: boolean;
}): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-14 items-center gap-3.5 border-b border-white/[0.06] px-4 text-left text-[0.95rem] font-medium text-slate-100 transition-colors last:border-b-0 active:bg-white/5 disabled:opacity-40"
    >
      <span className="text-sky-300">{icon}</span>
      <span className="flex flex-1 items-center gap-2.5">
        {label}
        {trailing}
      </span>
      <ChevronRightIcon className="h-4 w-4 text-slate-500" />
    </button>
  );
}
