import { describe, expect, it } from 'vitest';
import { SKIN_SETS } from '../config/skins.ts';
import { selectionForSet } from '../core/skins.ts';
import { colorDistance, contrastRatio, oklch } from './color.ts';
import { composeBoardTheme, DARK_THEME, SKIN_PALETTES } from './theme.ts';

/**
 * Feste Regel aus ROADMAP.md: Kein Skin darf das Spiel schwerer lesbar machen.
 * Fuer jedes Set wird geprueft, dass Zahlen lesbar sind und die Bedeutungen
 * fertig, zu viel und Tipp sich klar vom normalen Aussehen abheben.
 */
describe('Lesbarkeit jedes Skin-Sets', () => {
  it('hat zu jedem Set eine Palette', () => {
    for (const set of SKIN_SETS) {
      expect(SKIN_PALETTES[set.id], set.id).toBeDefined();
    }
  });

  for (const set of SKIN_SETS) {
    describe(set.id, () => {
      const theme = composeBoardTheme(selectionForSet(set.id));

      it('Zahlen auf Inseln sind gut lesbar', () => {
        expect(contrastRatio(theme.islandText, theme.island)).toBeGreaterThanOrEqual(7);
        expect(contrastRatio(theme.islandUnknownText, theme.island)).toBeGreaterThanOrEqual(4.5);
      });

      it('„fertig" und „zu viel" heben sich von der normalen Insel ab', () => {
        expect(colorDistance(theme.island, theme.islandSatisfied)).toBeGreaterThan(0.12);
        expect(colorDistance(theme.island, theme.islandError)).toBeGreaterThan(0.12);
        expect(colorDistance(theme.islandBorder, theme.islandSatisfiedBorder)).toBeGreaterThan(0.1);
        expect(colorDistance(theme.islandBorder, theme.islandErrorBorder)).toBeGreaterThan(0.1);
      });

      it('der Tipp hebt sich von normalen Bruecken ab', () => {
        expect(colorDistance(theme.bridge, theme.hint)).toBeGreaterThan(0.12);
      });

      it('Bedeutungsfarben sind in jedem Set dieselben', () => {
        expect(theme.islandSatisfied).toBe(DARK_THEME.islandSatisfied);
        expect(theme.islandError).toBe(DARK_THEME.islandError);
        expect(theme.hint).toBe(DARK_THEME.hint);
        expect(theme.islandUnknownText).toBe(DARK_THEME.islandUnknownText);
      });

      it('Mauern und Bruecken sind vor dem Grund sichtbar', () => {
        expect(contrastRatio(theme.bridge, '#0f172a')).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(theme.wallBorder, '#0f172a')).toBeGreaterThanOrEqual(2.5);
      });
    });
  }

  it('rechnet OKLCH richtig nach sRGB um', () => {
    expect(oklch(1, 0, 0)).toBe('#ffffff');
    expect(oklch(0, 0, 0)).toBe('#000000');
  });
});

describe('Themen-Sets', () => {
  it('haben Grafiken fuer Inseln und Mauern', async () => {
    const { SKIN_ART } = await import('./skinArt.ts');
    const withArt = SKIN_SETS.filter(
      (entry) => entry.tier === 'theme' || entry.tier === 'streak' || entry.tier === 'achievement',
    );
    for (const set of withArt) {
      const art = SKIN_ART[set.id];
      expect(art?.islands?.length, set.id).toBeGreaterThanOrEqual(4);
      expect(art?.walls?.length, set.id).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('Einzelteile', () => {
  it('Insel- und Mauer-Teile haben Grafiken', async () => {
    const { SKIN_ART } = await import('./skinArt.ts');
    for (const set of SKIN_SETS.filter((entry) => entry.tier === 'item')) {
      const groups = set.groups ?? [];
      if (groups.includes('islands')) {
        expect(SKIN_ART[set.id]?.islands?.length, set.id).toBeGreaterThanOrEqual(4);
      }
      if (groups.includes('walls')) {
        expect(SKIN_ART[set.id]?.walls?.length, set.id).toBeGreaterThanOrEqual(1);
      }
    }
  });
});
