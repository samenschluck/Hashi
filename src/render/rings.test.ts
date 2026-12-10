import { describe, expect, it } from 'vitest';

import { SKIN_SETS } from '../config/skins.ts';
import { drawStateRing, type RingStyle } from './rings.ts';
import { SKIN_ART } from './skinArt.ts';

const STYLES: readonly RingStyle[] = ['plain', 'orbit', 'frost', 'wave', 'double', 'pixel'];

/** Leiser Zeichenkontext: zaehlt nur, ob ueberhaupt gezeichnet wurde. */
function fakeContext(): { context: CanvasRenderingContext2D; drawn: () => number } {
  let drawn = 0;
  const target: Record<string, unknown> = {};
  const context = new Proxy(target, {
    get(store, key: string) {
      if (key in store) {
        return store[key];
      }
      return (..._args: unknown[]) => {
        if (key === 'stroke' || key === 'fill' || key === 'fillRect') {
          drawn++;
        }
      };
    },
    set(store, key: string, value: unknown) {
      store[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { context, drawn: () => drawn };
}

describe('Zustandsringe', () => {
  it.each(STYLES)('zeichnet die Form %s, auch gestrichelt', (style) => {
    for (const dashed of [false, true]) {
      const { context, drawn } = fakeContext();
      drawStateRing(context, {
        style,
        x: 50,
        y: 50,
        radius: 20,
        lineWidth: 2,
        color: '#22c55e',
        dashed,
      });
      expect(drawn()).toBeGreaterThan(0);
    }
  });

  it('jedes Themen-Set hat eine eigene Ringform', () => {
    const themes = SKIN_SETS.filter((set) => set.tier === 'theme');
    const rings = themes.map((set) => SKIN_ART[set.id]?.ring);
    expect(rings.every((ring) => ring !== undefined)).toBe(true);
    expect(new Set(rings).size).toBe(themes.length);
  });
});
