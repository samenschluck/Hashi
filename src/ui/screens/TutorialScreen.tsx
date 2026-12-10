import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  edgeBetween,
  islandAt,
  nextTutorialFix,
  stepComplete,
  TUTORIAL_PUZZLE,
  TUTORIAL_STEPS,
} from '../../data/tutorial.ts';
import type { BoardGuide } from '../../render/boardRenderer.ts';
import { useAppStore } from '../../state/appStore.ts';
import { useGameStore } from '../../state/gameStore.ts';
import { BoardCanvas } from '../components/BoardCanvas.tsx';
import { useSkins } from '../hooks/useSkins.ts';
import {
  BookIcon,
  BulbIcon,
  CapIcon,
  CheckIcon,
  ChevronLeftIcon,
  ClearIcon,
  PlayIcon,
  UndoIcon,
} from '../components/Icons.tsx';
import { Button, IconButton, ToolButton } from '../components/Ui.tsx';
import { prefersReducedMotion } from '../motion.ts';

/**
 * Gefuehrtes Tutorial auf einem festen, kleinen Brett.
 *
 * Bewusst getrennt vom normalen Spielbildschirm: Hier laeuft keine Uhr, es gibt
 * keine Sterne, keine Statistik und keinen Zwischenstand — und Hilfe kostet
 * keine Tipps. Geteilt werden nur Spielfeld, Gesten und die Loesungs-Animation.
 */
export function TutorialScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const back = useAppStore((store) => store.back);
  const skins = useSkins();
  const colorblind = useAppStore((store) => store.save.settings.colorblind);

  const board = useGameStore((store) => store.board);
  const counts = useGameStore((store) => store.counts);
  const canUndo = useGameStore((store) => store.canUndo);

  const [stepIndex, setStepIndex] = useState(0);
  const [phase, setPhase] = useState<'playing' | 'celebrating' | 'finished'>('playing');
  const celebrating = phase === 'celebrating';
  const finished = phase === 'finished';

  const lastStep = TUTORIAL_STEPS.length - 1;
  const step = TUTORIAL_STEPS[Math.min(stepIndex, lastStep)]!;

  // Ist die Aufgabe des Schritts erledigt, geht es von selbst weiter. Geprueft
  // wird bei jeder Aenderung am Spielfeld, wie beim Zeichnen.
  useEffect(
    () =>
      useGameStore.subscribe((state) => {
        const current = state.board;
        if (!current) {
          return;
        }
        // Wer das Brett vorzeitig loest, muss die restlichen Schritte nicht abarbeiten.
        if (state.solved) {
          setStepIndex(lastStep);
          setPhase((value) =>
            value === 'playing' ? (prefersReducedMotion() ? 'finished' : 'celebrating') : value,
          );
          return;
        }
        setStepIndex((index) => {
          const active = TUTORIAL_STEPS[index];
          return active && stepComplete(active, current, state.counts, false)
            ? Math.min(index + 1, lastStep)
            : index;
        });
      }),
    [lastStep],
  );

  const guide = useMemo<BoardGuide | null>(() => {
    if (!board || phase !== 'playing') {
      return null;
    }
    const islands = (step.islands ?? [])
      .map((point) => islandAt(board, point))
      .filter((id): id is number => id !== null);
    const walls = (step.walls ?? []).map(([x, y]) => ({ x, y }));
    const edge = step.bridge ? edgeBetween(board, step.bridge[0], step.bridge[1]) : null;
    return { islands, walls, edge };
  }, [board, step, phase]);

  // Erfolg „Erste Schritte": zaehlt, sobald das Brett geloest ist.
  useEffect(() => {
    if (phase !== 'playing') {
      useAppStore.getState().completeTutorial();
    }
  }, [phase]);

  const onCelebrationEnd = useCallback(() => {
    setTimeout(() => {
      setPhase('finished');
    }, 350);
  }, []);

  const help = (): void => {
    const fix = nextTutorialFix(TUTORIAL_PUZZLE.solution, useGameStore.getState().counts);
    if (fix) {
      useGameStore.getState().setEdge(fix.edge, fix.count);
    }
  };

  const restart = (): void => {
    setStepIndex(0);
    setPhase('playing');
    useGameStore.getState().loadPuzzle(TUTORIAL_PUZZLE);
  };

  const total = TUTORIAL_STEPS.length;

  return (
    <div className="animate-screen-in flex h-full flex-col">
      <header className="screen-column flex items-center gap-3 px-4 pt-3 pb-1">
        <IconButton label={t('common.back')} onClick={back}>
          <ChevronLeftIcon className="h-6 w-6" />
        </IconButton>
        <h2 className="flex-1 text-2xl font-bold tracking-tight">{t('tutorial.title')}</h2>
        <span className="flex items-center gap-1.5" aria-hidden="true">
          {TUTORIAL_STEPS.map((_, index) => (
            <span
              key={index}
              className={`h-1.5 rounded-full transition-all ${
                index === stepIndex
                  ? 'w-5 bg-sky-400'
                  : index < stepIndex
                    ? 'w-1.5 bg-sky-400/60'
                    : 'w-1.5 bg-white/20'
              }`}
            />
          ))}
        </span>
        <span className="sr-only">{t('tutorial.step', { step: stepIndex + 1, total })}</span>
      </header>

      {finished ? null : (
        <section
          key={stepIndex}
          className="screen-column animate-screen-in px-4 pt-2"
          aria-live="polite"
        >
          <div className="surface-strong flex flex-col gap-3 rounded-3xl p-4">
            <p className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-slate-100">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-400/15 text-sky-300">
                <CapIcon className="h-4.5 w-4.5" />
              </span>
              <span>{t(step.text)}</span>
            </p>
            {step.until.kind === 'next' ? (
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  onClick={() => {
                    setStepIndex((index) => Math.min(index + 1, total - 1));
                  }}
                >
                  {t('tutorial.next')}
                </Button>
              </div>
            ) : null}
          </div>
        </section>
      )}

      <main className="relative min-h-0 flex-1 px-2">
        <BoardCanvas
          colorblind={colorblind}
          guide={guide}
          skins={skins}
          celebrate={celebrating}
          onCelebrationEnd={onCelebrationEnd}
        />
        {celebrating && !finished ? (
          <button
            type="button"
            aria-label={t('tutorial.doneTitle')}
            className="absolute inset-0 z-10"
            onClick={() => {
              setPhase('finished');
            }}
          />
        ) : null}
        {finished ? <DoneCard onRestart={restart} /> : null}
      </main>

      <nav
        className={`screen-column flex items-stretch gap-2 px-3 pt-2 pb-3 transition-opacity ${
          celebrating || finished ? 'pointer-events-none opacity-40' : ''
        }`}
      >
        <ToolButton
          icon={<UndoIcon />}
          label={t('game.undo')}
          disabled={!canUndo}
          onClick={() => {
            useGameStore.getState().undo();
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
        <ToolButton icon={<BulbIcon />} label={t('tutorial.help')} accent onClick={help} />
      </nav>
    </div>
  );
}

function DoneCard({ onRestart }: { readonly onRestart: () => void }): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  return (
    <div className="animate-fade-in absolute inset-0 z-20 flex items-center justify-center bg-slate-950/60 px-6">
      <div className="animate-screen-in w-full max-w-sm rounded-[1.75rem] bg-[#111c31] p-6 text-center shadow-2xl ring-1 ring-white/10">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
          <CheckIcon className="h-7 w-7" />
        </div>
        <h3 className="brand-text text-2xl font-extrabold tracking-tight">
          {t('tutorial.doneTitle')}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{t('tutorial.doneBody')}</p>
        <div className="mt-6 flex flex-col gap-2">
          <Button
            variant="primary"
            full
            large
            icon={<PlayIcon className="h-4 w-4" />}
            onClick={() => {
              useAppStore.getState().setDifficulty('easy');
              useAppStore.setState({ screen: 'levels', stack: ['menu'] });
            }}
          >
            {t('tutorial.play')}
          </Button>
          <Button
            full
            icon={<BookIcon className="h-4 w-4 text-sky-300" />}
            onClick={() => {
              // Das Tutorial nicht im Verlauf lassen: Zurueck fuehrt ins Menue,
              // nicht in ein bereits geloestes Tutorial.
              useAppStore.setState({ screen: 'rules', stack: ['menu'] });
            }}
          >
            {t('tutorial.rules')}
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" full onClick={onRestart}>
              {t('result.replay')}
            </Button>
            <Button
              variant="ghost"
              full
              onClick={() => {
                useAppStore.setState({ screen: 'menu', stack: [] });
              }}
            >
              {t('tutorial.toMenu')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
