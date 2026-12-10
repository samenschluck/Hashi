import { describe, expect, it } from 'vitest';
import { countSolutions, isValidSolution } from '../core/solver.ts';
import {
  edgeBetween,
  islandAt,
  nextTutorialFix,
  stepComplete,
  TUTORIAL_BOARD,
  TUTORIAL_PUZZLE,
  TUTORIAL_STEPS,
} from './tutorial.ts';

describe('Tutorial-Brett', () => {
  it('ist eindeutig loesbar', () => {
    expect(countSolutions(TUTORIAL_BOARD, 2)).toBe(1);
    expect(isValidSolution(TUTORIAL_BOARD, TUTORIAL_PUZZLE.solution)).toBe(true);
  });

  it('enthaelt Mauern und eine verborgene Zahl, wie die Schritte sie zeigen', () => {
    expect(TUTORIAL_PUZZLE.blocked.length).toBeGreaterThan(0);
    expect(TUTORIAL_BOARD.islands.some((island) => island.hidden)).toBe(true);
  });

  it('verweist in jedem Schritt nur auf Felder, die es gibt', () => {
    for (const step of TUTORIAL_STEPS) {
      for (const point of step.islands ?? []) {
        expect(islandAt(TUTORIAL_BOARD, point)).not.toBeNull();
      }
      for (const [x, y] of step.walls ?? []) {
        expect(TUTORIAL_BOARD.blocked[y * TUTORIAL_BOARD.width + x]).toBe(1);
      }
      if (step.bridge) {
        expect(edgeBetween(TUTORIAL_BOARD, step.bridge[0], step.bridge[1])).not.toBeNull();
      }
    }
  });

  it('verlangt in den gefuehrten Schritten genau das, was die Loesung braucht', () => {
    // Sonst wuerde das Tutorial zu einem Zug anleiten, den man spaeter
    // zuruecknehmen muss.
    for (const step of TUTORIAL_STEPS) {
      if (step.bridge && step.until.kind === 'bridge') {
        const edge = edgeBetween(TUTORIAL_BOARD, step.bridge[0], step.bridge[1])!;
        expect(TUTORIAL_PUZZLE.solution[edge]).toBe(step.until.count);
      }
    }
  });

  it('endet mit dem selbst geloesten Brett', () => {
    expect(TUTORIAL_STEPS.at(-1)?.until.kind).toBe('solved');
  });
});

describe('stepComplete', () => {
  const firstBridge = TUTORIAL_STEPS.find((step) => step.until.kind === 'bridge')!;
  const edge = edgeBetween(TUTORIAL_BOARD, firstBridge.bridge![0], firstBridge.bridge![1])!;

  it('erkennt die gesetzte Ziel-Bruecke', () => {
    const counts = new Uint8Array(TUTORIAL_BOARD.edges.length);
    expect(stepComplete(firstBridge, TUTORIAL_BOARD, counts, false)).toBe(false);
    counts[edge] = 1;
    expect(stepComplete(firstBridge, TUTORIAL_BOARD, counts, false)).toBe(true);
  });

  it('geht bei Info-Schritten nie von selbst weiter', () => {
    const info = TUTORIAL_STEPS.find((step) => step.until.kind === 'next')!;
    const counts = new Uint8Array(TUTORIAL_BOARD.edges.length);
    expect(stepComplete(info, TUTORIAL_BOARD, counts, true)).toBe(false);
  });
});

describe('nextTutorialFix', () => {
  it('nimmt Bruecken an Stellen ohne Bruecke in der Loesung zuerst weg', () => {
    const solution = [1, 0, 2];
    expect(nextTutorialFix(solution, [1, 1, 2])).toEqual({ edge: 1, count: 0 });
    expect(nextTutorialFix(solution, [0, 0, 2])).toEqual({ edge: 0, count: 1 });
    expect(nextTutorialFix(solution, [1, 0, 2])).toBeNull();
  });

  it('fuehrt von einem beliebigen Stand zur Loesung des Tutorials', () => {
    const solution = TUTORIAL_PUZZLE.solution;
    // Falsch belegt: ueberall eine Doppelbruecke.
    const state = new Uint8Array(solution.length).fill(2);
    for (let guard = 0; guard < 50; guard++) {
      const fix = nextTutorialFix(solution, state);
      if (!fix) {
        break;
      }
      state[fix.edge] = fix.count;
    }
    expect(Array.from(state)).toEqual(Array.from(solution));
  });
});
