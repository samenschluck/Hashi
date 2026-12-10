import { easeOutCubic, localProgress, type SolveEffect } from './types.ts';

/** Bloecke je Insel. */
const BLOCKS = 8;

/**
 * „Pixel-Explosion" — Animation des Retro-Sets.
 *
 * Jede Insel blinkt der Reihe nach wie in alten Automatenspielen auf, und
 * eckige Pixelbloecke fliegen in acht Richtungen davon. Die Bloecke rasten auf
 * ein grobes Raster ein, damit es nach 8-Bit aussieht. Ohne Zufall.
 */
export const PIXEL_BURST: SolveEffect = {
  id: 'pixel-burst',
  durationMs: 1800,
  draw({ context, theme, progress, cell, islands }) {
    const spread = 0.6;
    const grid = Math.max(2, Math.round(cell * 0.06));
    const snap = (value: number): number => Math.round(value / grid) * grid;
    islands.forEach((island, islandIndex) => {
      const t = localProgress(progress, island.delay, spread, 0.34);
      if (t <= 0 || t >= 1) {
        return;
      }
      // Hartes Blinken statt weichem Leuchten.
      if (Math.floor(t * 6) % 2 === 0) {
        context.globalAlpha = 0.5;
        context.strokeStyle = theme.hint;
        context.lineWidth = grid;
        const box = snap(island.radius * 1.25);
        context.strokeRect(snap(island.x) - box, snap(island.y) - box, box * 2, box * 2);
      }

      const travel = easeOutCubic(t) * cell * 0.85;
      for (let block = 0; block < BLOCKS; block++) {
        const angle = (block / BLOCKS) * Math.PI * 2 + (islandIndex % 2) * (Math.PI / BLOCKS);
        const reach = island.radius + travel * (block % 2 === 0 ? 1 : 0.7);
        const size = snap(Math.max(grid, cell * 0.1 * (1 - t * 0.6)));
        const x = snap(island.x + Math.cos(angle) * reach) - size / 2;
        const y = snap(island.y + Math.sin(angle) * reach) - size / 2;
        context.globalAlpha = 1 - t * t;
        context.fillStyle = block % 2 === 0 ? theme.selection : theme.hint;
        context.fillRect(x, y, size, size);
      }
    });
    context.globalAlpha = 1;
  },
};
