import { useCallback, useEffect, useState } from 'react';
import { useAdStore } from '../../state/adStore.ts';
import { useAppStore } from '../../state/appStore.ts';
import { useGameStore } from '../../state/gameStore.ts';
import { BoardCanvas } from '../components/BoardCanvas.tsx';
import {
  BulbIcon,
  ChevronLeftIcon,
  ClearIcon,
  ClockIcon,
  RedoIcon,
  UndoIcon,
} from '../components/Icons.tsx';
import { RewardDialog } from '../components/RewardDialog.tsx';
import { IconButton } from '../components/Ui.tsx';
import { formatDuration } from '../format.ts';

/**
 * Spielbildschirm.
 *
 * Es gibt hier bewusst keine Verlierbedingung: die Zeit laeuft nur hoch, ein
 * falsch gesetzter Zug wird markiert statt bestraft, und der Spieler kann
 * beliebig lange nachdenken.
 */
export function GameScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const active = useAppStore((store) => store.active);
  const elapsedMs = useAppStore((store) => store.elapsedMs);
  const hintsLeft = useAppStore((store) => store.save.hints.balance);
  const hint = useAppStore((store) => store.hint);
  const leftHanded = useAppStore((store) => store.save.settings.leftHanded);
  const colorblind = useAppStore((store) => store.save.settings.colorblind);
  const solveEffect = useAppStore((store) => store.save.settings.solveEffect);
  const celebrating = useAppStore((store) => store.celebrating);

  const counts = useGameStore((store) => store.counts);
  const solved = useGameStore((store) => store.solved);
  const canUndo = useGameStore((store) => store.canUndo);
  const canRedo = useGameStore((store) => store.canRedo);

  const [showHintDialog, setShowHintDialog] = useState(false);

  // Sekundentakt fuer die Anzeige. Ohne laufende Partie tickt nichts.
  useEffect(() => {
    const timer = setInterval(() => {
      useAppStore.getState().tick();
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, []);

  // Beim Levelstart schon einmal ein Video vorladen, damit der Tipp-Knopf
  // spaeter nicht ins Leere laeuft.
  useEffect(() => {
    useAdStore.getState().preload();
  }, [active?.levelId]);

  // Zwischenstand nach jedem Zug sichern — der Fortschritt ueberlebt damit auch
  // ein hartes Beenden durch Android.
  useEffect(() => {
    useAppStore.getState().persistProgress();
  }, [counts]);

  useEffect(() => {
    if (solved) {
      useAppStore.getState().handleSolved();
      // Wer in Android „Animationen entfernen" gewaehlt hat, sieht das Ergebnis sofort.
      if (prefersReducedMotion()) {
        useAppStore.getState().finishCelebration();
      }
    }
  }, [solved]);

  // Nach der Animation einen Augenblick stehen lassen, dann zum Ergebnis.
  const onCelebrationEnd = useCallback(() => {
    setTimeout(() => {
      useAppStore.getState().finishCelebration();
    }, CELEBRATION_HOLD_MS);
  }, []);

  const requestHint = (): void => {
    const outcome = useAppStore.getState().requestHint();
    if (outcome === 'empty') {
      setShowHintDialog(true);
    }
  };

  const toolbar = (
    <>
      <ToolButton
        icon={<UndoIcon />}
        label={t('game.undo')}
        disabled={!canUndo}
        onClick={() => {
          useGameStore.getState().undo();
        }}
      />
      <ToolButton
        icon={<RedoIcon />}
        label={t('game.redo')}
        disabled={!canRedo}
        onClick={() => {
          useGameStore.getState().redo();
        }}
      />
      <ToolButton
        icon={<ClearIcon />}
        label={t('game.reset')}
        disabled={counts.every((value) => value === 0)}
        onClick={() => {
          useGameStore.getState().reset();
        }}
      />
      <ToolButton
        icon={<BulbIcon />}
        label={t('game.hint')}
        badge={hintsLeft}
        accent
        onClick={requestHint}
      />
    </>
  );

  return (
    <div className="animate-screen-in flex h-full flex-col">
      <header className="screen-column flex items-center justify-between gap-3 px-4 pt-3 pb-1">
        <IconButton
          label={t('game.back')}
          onClick={() => {
            useAppStore.getState().pauseTimer();
            useAppStore.getState().back();
          }}
        >
          <ChevronLeftIcon className="h-6 w-6" />
        </IconButton>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-[0.7rem] font-semibold tracking-[0.16em] text-sky-300/90 uppercase">
            {active ? t(`difficulty.${active.difficulty}`) : ''}
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-lg font-semibold text-slate-100">
            <ClockIcon className="h-4 w-4 text-slate-400" />
            {formatDuration(elapsedMs)}
          </p>
        </div>
        <span className="surface inline-flex h-12 min-w-12 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold text-amber-200">
          <BulbIcon className="h-4 w-4 text-amber-300" />
          <span>{hintsLeft}</span>
          <span className="sr-only">{t('game.hintsLeft', { count: hintsLeft })}</span>
        </span>
      </header>

      <main className="relative min-h-0 flex-1 px-2">
        <BoardCanvas
          colorblind={colorblind}
          celebrate={celebrating ? solveEffect : null}
          onCelebrationEnd={onCelebrationEnd}
        />
        {celebrating ? (
          // Ein Tipp ueberspringt die Animation. Die Flaeche faengt zugleich alle
          // Gesten ab: Ein geloestes Brett soll nicht mehr veraendert werden.
          <button
            type="button"
            aria-label={t('result.title')}
            className="absolute inset-0 z-10 cursor-pointer"
            onClick={() => {
              useAppStore.getState().finishCelebration();
            }}
          />
        ) : null}
      </main>

      {hint ? (
        <div className="screen-column animate-screen-in px-4 pb-2">
          <p className="flex items-start gap-2.5 rounded-2xl bg-amber-400/10 px-3.5 py-3 text-[0.8rem] leading-snug text-amber-100 ring-1 ring-amber-300/25">
            <BulbIcon className="mt-0.5 h-4 w-4 text-amber-300" />
            <span>{t(hint.messageKey as 'hint.generic')}</span>
          </p>
        </div>
      ) : null}

      <nav
        className={`screen-column flex items-stretch gap-2 px-3 pt-2 pb-3 transition-opacity ${leftHanded ? 'flex-row-reverse' : ''} ${celebrating ? 'pointer-events-none opacity-40' : ''}`}
      >
        {toolbar}
      </nav>

      {showHintDialog ? (
        <RewardDialog
          onClose={() => {
            setShowHintDialog(false);
          }}
        />
      ) : null}
    </div>
  );
}

/** Wie lange das leuchtende Netz nach der Animation stehen bleibt. */
const CELEBRATION_HOLD_MS = 350;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function ToolButton({
  icon,
  label,
  onClick,
  disabled = false,
  badge,
  accent = false,
}: {
  readonly icon: React.ReactNode;
  readonly label: string;
  readonly onClick: () => void;
  readonly disabled?: boolean;
  /** Kleine Zahl am Symbol, z. B. verbleibende Tipps. */
  readonly badge?: number;
  readonly accent?: boolean;
}): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-xs font-semibold transition-[transform,opacity] duration-150 active:scale-95 disabled:opacity-35 ${
        accent
          ? 'bg-amber-400/12 text-amber-200 ring-1 ring-amber-300/25'
          : 'surface text-slate-200'
      }`}
    >
      <span className="relative">
        {icon}
        {badge !== undefined ? (
          <span className="absolute -top-2 -right-3 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-amber-300 px-1 text-[0.65rem] leading-none font-bold text-amber-950">
            {badge}
          </span>
        ) : null}
      </span>
      <span className="max-w-full truncate">{label}</span>
    </button>
  );
}
