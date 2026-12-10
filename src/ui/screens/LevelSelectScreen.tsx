import { useEffect, useState } from 'react';
import { DIFFICULTIES, STARS, type Difficulty } from '../../config/game.ts';
import { levelIds } from '../../data/puzzles.ts';
import { useAppStore } from '../../state/appStore.ts';
import { ChevronLeftIcon, ChevronRightIcon, InfinityIcon, StarIcon } from '../components/Icons.tsx';
import { Button, ScreenFrame } from '../components/Ui.tsx';

/** Kapitelgroesse der Levelauswahl — eine Seite passt ohne Scrollen auf ein Telefon. */
const PAGE_SIZE = 30;

export function LevelSelectScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const back = useAppStore((store) => store.back);
  const difficulty = useAppStore((store) => store.selectedDifficulty);
  const setDifficulty = useAppStore((store) => store.setDifficulty);
  const levels = useAppStore((store) => store.save.levels);
  const startLevel = useAppStore((store) => store.startCampaignLevel);
  const startEndless = useAppStore((store) => store.startEndless);
  const busy = useAppStore((store) => store.busy);

  const [ids, setIds] = useState<string[]>([]);
  const [page, setPage] = useState(0);

  useEffect(() => {
    let active = true;
    void levelIds(difficulty).then((loaded) => {
      if (active) {
        setIds(loaded);
        setPage(0);
      }
    });
    return () => {
      active = false;
    };
  }, [difficulty]);

  const pageCount = Math.max(1, Math.ceil(ids.length / PAGE_SIZE));
  const visible = ids.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const solvedCount = ids.filter((id) => levels[id]?.solved === true).length;
  const starCount = ids.reduce((sum, id) => sum + (levels[id]?.stars ?? 0), 0);
  const starTotal = ids.length * STARS.max;
  // Das erste ungeloeste Level wird hervorgehoben: Dort geht es weiter.
  const nextIndex = ids.findIndex((id) => levels[id]?.solved !== true);

  return (
    <ScreenFrame title={t('levels.title')} onBack={back} backLabel={t('common.back')}>
      <div className="surface mb-4 grid grid-cols-4 gap-1 rounded-2xl p-1">
        {DIFFICULTIES.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setDifficulty(value);
            }}
            className={`min-h-11 rounded-xl px-1 text-xs font-semibold transition-colors ${
              value === difficulty ? 'accent-fill' : 'text-slate-300 active:bg-white/5'
            }`}
          >
            {t(`difficulty.${value}` as const)}
          </button>
        ))}
      </div>

      <div className="mb-4 px-1">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-slate-400">
            {t('levels.solvedOf', { solved: solvedCount, total: ids.length })}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
            <StarIcon className="h-3.5 w-3.5" />
            {t('levels.stars', { earned: starCount, total: starTotal })}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-400 transition-[width] duration-500"
            style={{ width: `${String(starTotal > 0 ? (starCount / starTotal) * 100 : 0)}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {visible.map((id, offset) => {
          const index = page * PAGE_SIZE + offset;
          const progress = levels[id];
          const solved = progress?.solved === true;
          const isNext = index === nextIndex;
          return (
            <button
              key={id}
              type="button"
              disabled={busy}
              onClick={() => {
                void startLevel(difficulty, index);
              }}
              className={`flex h-14 flex-col items-center justify-center gap-1 rounded-2xl text-base font-semibold transition-transform duration-150 active:scale-95 ${
                solved
                  ? 'bg-emerald-400/12 text-emerald-50 ring-1 ring-emerald-300/25'
                  : isNext
                    ? 'bg-sky-400/15 text-white ring-2 ring-sky-400'
                    : 'surface text-slate-300'
              }`}
            >
              <span>{index + 1}</span>
              {solved ? (
                <span aria-hidden="true" className="flex gap-px">
                  {[0, 1, 2].map((star) => (
                    <StarIcon
                      key={star}
                      filled={star < progress.stars}
                      className={`h-2.5 w-2.5 ${
                        star < progress.stars ? 'text-amber-300' : 'text-slate-500'
                      }`}
                    />
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {pageCount > 1 ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <PageButton
            label="‹"
            disabled={page === 0}
            onClick={() => {
              setPage((value) => Math.max(0, value - 1));
            }}
          >
            <ChevronLeftIcon />
          </PageButton>
          <span className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: pageCount }, (_, index) => (
              <span
                key={index}
                className={`h-1.5 rounded-full transition-all ${
                  index === page ? 'w-5 bg-sky-400' : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </span>
          <span className="sr-only">{t('levels.page', { page: page + 1, total: pageCount })}</span>
          <PageButton
            label="›"
            disabled={page >= pageCount - 1}
            onClick={() => {
              setPage((value) => Math.min(pageCount - 1, value + 1));
            }}
          >
            <ChevronRightIcon />
          </PageButton>
        </div>
      ) : null}

      <div className="mt-6">
        <Button
          full
          disabled={busy}
          icon={<InfinityIcon className="h-5 w-5 text-sky-300" />}
          onClick={() => {
            void startEndless(difficulty);
          }}
        >
          {t('menu.endless')}
        </Button>
      </div>
    </ScreenFrame>
  );
}

function PageButton({
  label,
  onClick,
  disabled,
  children,
}: {
  readonly label: string;
  readonly onClick: () => void;
  readonly disabled: boolean;
  readonly children: React.ReactNode;
}): React.JSX.Element {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="surface flex h-12 w-12 items-center justify-center rounded-full text-slate-200 transition-transform active:scale-95 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/** Nur zur Typsicherheit der Uebersetzungsschluessel oben. */
export type DifficultyKey = `difficulty.${Difficulty}`;
