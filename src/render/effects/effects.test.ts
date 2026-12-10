import { skinGroupsOf } from '../../core/skins.ts';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../core/progression.ts';
import { parseBoard } from '../../core/parse.ts';
import { DARK_THEME } from '../theme.ts';
import { SKIN_SETS } from '../../config/skins.ts';
import {
  DEFAULT_SOLVE_EFFECT,
  EFFECT_FOR_SET,
  networkDelays,
  SOLVE_EFFECTS,
  solveEffectById,
  solveEffectForSet,
} from './index.ts';
import type { EffectFrame } from './types.ts';

// Eine Kette aus drei Inseln in einer Zeile: 1 — 2 — 1.
const chain = parseBoard(`
  1.2.1
`);

/** Bruecken je Kante: alle Kanten der Kette mit einer Bruecke belegt. */
function allBridges(board: typeof chain): Uint8Array {
  return new Uint8Array(board.edges.length).fill(1);
}

describe('networkDelays', () => {
  it('folgt dem Netz von der Startinsel aus', () => {
    const delays = networkDelays(chain, allBridges(chain), 0);
    expect(Array.from(delays)).toEqual([0, 0.5, 1]);
  });

  it('beginnt an jeder Insel, die man ihm gibt', () => {
    const delays = networkDelays(chain, allBridges(chain), 1);
    expect(Array.from(delays)).toEqual([1, 0, 1]);
  });

  it('gibt nicht erreichten Inseln den spaetesten Zeitpunkt', () => {
    const delays = networkDelays(chain, new Uint8Array(chain.edges.length), 0);
    expect(Array.from(delays)).toEqual([0, 1, 1]);
  });

  it('kommt mit einer ungueltigen Startinsel zurecht', () => {
    expect(Array.from(networkDelays(chain, allBridges(chain), 99))).toEqual([1, 1, 1]);
  });
});

describe('SOLVE_EFFECTS', () => {
  it('hat eindeutige Kennungen und eine sinnvolle Dauer', () => {
    const ids = SOLVE_EFFECTS.map((effect) => effect.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const effect of SOLVE_EFFECTS) {
      expect(effect.durationMs).toBeGreaterThan(300);
      expect(effect.durationMs).toBeLessThan(4000);
    }
  });

  it('hat fuer jedes Skin-Set eine vorhandene Animation', () => {
    for (const set of SKIN_SETS.filter((entry) => skinGroupsOf(entry).includes('effect'))) {
      const id = EFFECT_FOR_SET[set.id];
      expect(id, set.id).toBeDefined();
      expect(SOLVE_EFFECTS.some((effect) => effect.id === id)).toBe(true);
    }
    // Das Standard-Set startet mit der Standard-Animation.
    expect(solveEffectForSet(DEFAULT_SETTINGS.skins.effect)).toBe(DEFAULT_SOLVE_EFFECT);
  });

  it('faellt bei unbekannter Kennung auf die Standard-Animation zurueck', () => {
    expect(solveEffectById('gibt-es-nicht')).toBe(DEFAULT_SOLVE_EFFECT);
    for (const effect of SOLVE_EFFECTS) {
      expect(solveEffectById(effect.id)).toBe(effect);
    }
  });

  it('zeichnet jede Animation von Anfang bis Ende ohne Fehler', () => {
    // Ein Ersatz fuer den Canvas-Kontext, der jeden Aufruf annimmt. Verlaeufe
    // (`createLinearGradient`) liefern ein Objekt, das ebenfalls alles annimmt.
    const gradient = { addColorStop: () => undefined };
    const context = new Proxy(
      {},
      {
        get: () => () => gradient,
        set: () => true,
      },
    ) as unknown as CanvasRenderingContext2D;

    const frame = (progress: number): EffectFrame => ({
      context,
      theme: DARK_THEME,
      progress,
      cell: 40,
      width: 400,
      height: 300,
      islands: [
        { x: 20, y: 20, radius: 15, delay: 0 },
        { x: 100, y: 20, radius: 15, delay: 1 },
      ],
      bridges: [{ ax: 20, ay: 20, bx: 100, by: 20, count: 2, horizontal: true, delay: 0.5 }],
      originX: 20,
      originY: 20,
    });

    for (const effect of SOLVE_EFFECTS) {
      for (const progress of [0, 0.1, 0.33, 0.5, 0.75, 0.99, 1]) {
        expect(() => {
          effect.draw(frame(progress));
        }).not.toThrow();
      }
    }
  });
});
