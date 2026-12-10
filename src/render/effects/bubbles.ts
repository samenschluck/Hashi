import { easeOutCubic, localProgress, type SolveEffect } from './types.ts';

/** Blasen je Insel. */
const BUBBLES = 6;

/**
 * „Luftblasen" — Animation des Unterwasser-Sets.
 *
 * Von jeder Insel steigen der Reihe nach Luftblasen auf, wackeln leicht und
 * platzen oben. Ohne Zufall: Lage, Groesse und Tempo folgen aus dem Index.
 */
export const BUBBLES_EFFECT: SolveEffect = {
  id: 'bubbles',
  durationMs: 2200,
  draw({ context, theme, progress, cell, islands }) {
    const spread = 0.6;
    islands.forEach((island, islandIndex) => {
      const t = localProgress(progress, island.delay, spread, 0.42);
      if (t <= 0 || t >= 1) {
        return;
      }
      // Weicher Lichtschein unter der Insel.
      context.globalAlpha = Math.sin(t * Math.PI) * 0.35;
      context.fillStyle = theme.selection;
      context.beginPath();
      context.arc(island.x, island.y, island.radius * 1.25, 0, Math.PI * 2);
      context.fill();

      for (let bubble = 0; bubble < BUBBLES; bubble++) {
        const start = bubble / (BUBBLES * 1.6);
        const local = (t - start) / (1 - start);
        if (local <= 0) {
          continue;
        }
        const rise = easeOutCubic(local) * cell * (0.9 + (bubble % 3) * 0.25);
        const wobble = Math.sin(local * Math.PI * 3 + bubble + islandIndex) * cell * 0.06;
        const x = island.x + ((bubble % 3) - 1) * island.radius * 0.55 + wobble;
        const y = island.y - island.radius * 0.4 - rise;
        const radius = Math.max(1.5, cell * (0.04 + (bubble % 3) * 0.018));
        context.globalAlpha = (1 - local) * 0.9;
        context.strokeStyle = theme.selection;
        context.lineWidth = Math.max(1, radius * 0.35);
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.stroke();
        // Glanzpunkt.
        context.fillStyle = theme.hint;
        context.beginPath();
        context.arc(x - radius * 0.35, y - radius * 0.35, radius * 0.28, 0, Math.PI * 2);
        context.fill();
      }
    });
    context.globalAlpha = 1;
  },
};
