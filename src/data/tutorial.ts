import { parseBoard } from '../core/parse.ts';
import { solve } from '../core/solver.ts';
import type { Board, BridgeCount, Cell, PuzzleDefinition } from '../core/types.ts';

/**
 * Das gefuehrte Tutorial: ein festes, kleines Brett und eine Folge von
 * Schritten, die jeweils eine Regel zeigen.
 *
 * Das Brett ist so gewaehlt, dass jede Regel an einer Stelle *zwingend* wird:
 *
 * ```
 * 2 . 4 . 2      Die 1 unten rechts hat nur einen Nachbarn: erste Bruecke.
 * . . . . .      Die 2 oben rechts kommt wegen der Mauer nicht nach unten:
 * 2 # 2 . #      sie braucht eine Doppelbruecke zur 4.
 * . . . . .      Das „?" in der Mitte unten ist eine verborgene 4.
 * 3 . ? . 1
 * ```
 *
 * Eindeutig loesbar — ein Test prueft das mit dem Loeser der App.
 */
const TUTORIAL_TEXT = `
  2.4.2
  .....
  2#2.#
  .....
  3.d.1
`;

export const TUTORIAL_BOARD: Board = parseBoard(TUTORIAL_TEXT);

/** Die Loesung, vom Loeser der App bestimmt statt von Hand eingetragen. */
function solveTutorial(): BridgeCount[] {
  const solution = solve(TUTORIAL_BOARD).solutions[0];
  if (!solution) {
    throw new Error('Tutorial-Brett ist nicht loesbar');
  }
  return Array.from(solution, (count) => count as BridgeCount);
}

function wallCells(board: Board): Cell[] {
  const cells: Cell[] = [];
  for (let y = 0; y < board.height; y++) {
    for (let x = 0; x < board.width; x++) {
      if (board.blocked[y * board.width + x] === 1) {
        cells.push({ x, y });
      }
    }
  }
  return cells;
}

export const TUTORIAL_PUZZLE: PuzzleDefinition = {
  id: 'tutorial',
  seed: 'tutorial',
  difficulty: 'easy',
  width: TUTORIAL_BOARD.width,
  height: TUTORIAL_BOARD.height,
  islands: TUTORIAL_BOARD.islands,
  solution: solveTutorial(),
  blocked: wallCells(TUTORIAL_BOARD),
};

type Point = readonly [x: number, y: number];

/**
 * Ein Schritt des Tutorials.
 *
 * Positionen stehen als Koordinaten, nicht als Insel- oder Kanten-Nummern:
 * So bleibt der Ablauf lesbar und haengt nicht an der internen Nummerierung.
 */
export interface TutorialStep {
  /** Uebersetzungsschluessel des Erklaertexts. */
  readonly text:
    | 'tutorial.welcome'
    | 'tutorial.firstBridge'
    | 'tutorial.numbers'
    | 'tutorial.double'
    | 'tutorial.walls'
    | 'tutorial.hidden'
    | 'tutorial.finish';
  /** Hervorgehobene Inseln. */
  readonly islands?: readonly Point[];
  /** Hervorgehobene Mauern. */
  readonly walls?: readonly Point[];
  /** Ziel-Bruecke dieses Schritts, als gestrichelte Fuehrungslinie gezeigt. */
  readonly bridge?: readonly [Point, Point];
  /**
   * Wann es weitergeht: `next` mit dem Weiter-Knopf, `bridge` sobald auf der
   * Ziel-Bruecke `count` Bruecken liegen, `solved` mit dem geloesten Brett.
   */
  readonly until:
    | { readonly kind: 'next' }
    | { readonly kind: 'bridge'; readonly count: 1 | 2 }
    | { readonly kind: 'solved' };
}

export const TUTORIAL_STEPS: readonly TutorialStep[] = [
  { text: 'tutorial.welcome', until: { kind: 'next' } },
  {
    text: 'tutorial.firstBridge',
    islands: [
      [4, 4],
      [2, 4],
    ],
    bridge: [
      [4, 4],
      [2, 4],
    ],
    until: { kind: 'bridge', count: 1 },
  },
  { text: 'tutorial.numbers', islands: [[4, 4]], until: { kind: 'next' } },
  {
    text: 'tutorial.double',
    islands: [
      [4, 0],
      [2, 0],
    ],
    bridge: [
      [4, 0],
      [2, 0],
    ],
    until: { kind: 'bridge', count: 2 },
  },
  {
    text: 'tutorial.walls',
    walls: [
      [4, 2],
      [1, 2],
    ],
    until: { kind: 'next' },
  },
  { text: 'tutorial.hidden', islands: [[2, 4]], until: { kind: 'next' } },
  { text: 'tutorial.finish', until: { kind: 'solved' } },
];

/** Insel-Nummer an einer Koordinate, `null` wenn dort keine Insel liegt. */
export function islandAt(board: Board, [x, y]: Point): number | null {
  return board.islands.find((island) => island.x === x && island.y === y)?.id ?? null;
}

/** Kanten-Nummer zwischen zwei Koordinaten, `null` wenn es keine Kante gibt. */
export function edgeBetween(board: Board, from: Point, to: Point): number | null {
  const a = islandAt(board, from);
  const b = islandAt(board, to);
  if (a === null || b === null) {
    return null;
  }
  return (
    board.edges.find((edge) => (edge.a === a && edge.b === b) || (edge.a === b && edge.b === a))
      ?.id ?? null
  );
}

/** Ist die Bedingung eines Schritts erfuellt? (`next` nie — dafuer gibt es den Knopf.) */
export function stepComplete(
  step: TutorialStep,
  board: Board,
  counts: ArrayLike<number>,
  solved: boolean,
): boolean {
  const { until } = step;
  if (until.kind === 'next') {
    return false;
  }
  if (until.kind === 'solved') {
    return solved;
  }
  if (!step.bridge) {
    return false;
  }
  const edge = edgeBetween(board, step.bridge[0], step.bridge[1]);
  return edge !== null && (counts[edge] ?? 0) >= until.count;
}

/**
 * Naechste Hilfe im Tutorial: eine Kante, die von der Loesung abweicht.
 * Falsch gesetzte Bruecken zuerst — sie koennten sonst eine richtige blockieren.
 */
export function nextTutorialFix(
  solution: readonly number[],
  counts: ArrayLike<number>,
): { edge: number; count: BridgeCount } | null {
  for (let edge = 0; edge < solution.length; edge++) {
    if ((counts[edge] ?? 0) > 0 && solution[edge] === 0) {
      return { edge, count: 0 };
    }
  }
  for (let edge = 0; edge < solution.length; edge++) {
    if ((counts[edge] ?? 0) !== solution[edge]) {
      return { edge, count: solution[edge] as BridgeCount };
    }
  }
  return null;
}
