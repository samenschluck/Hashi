import { easeOutCubic, localProgress, type SolveEffect } from './types.ts';

/** Funken je Insel. */
const SPARKS = 10;

/**
 * „Funkenregen" — jede Insel versprueht nacheinander goldene und blaue Funken.
 *
 * Die Richtungen sind fest aus dem Index berechnet, nicht zufaellig: Dieselbe
 * Loesung sieht jedes Mal gleich aus, und es gibt keinen Zustand zwischen zwei
 * Bildern.
 */
export const SPARKLE_BURST: SolveEffect = {
  id: 'sparkle-burst',
  durationMs: 1800,
  draw({ context, theme, progress, cell, islands }) {
    const spread = 0.6;
    islands.forEach((island, islandIndex) => {
      const t = localProgress(progress, island.delay, spread, 0.32);
      if (t <= 0 || t >= 1) {
        return;
      }
      // Kurzes Aufleuchten der Insel selbst.
      context.globalAlpha = Math.sin(t * Math.PI) * 0.4;
      context.fillStyle = theme.hint;
      context.beginPath();
      context.arc(island.x, island.y, island.radius * 1.2, 0, Math.PI * 2);
      context.fill();

      const travel = easeOutCubic(t) * cell * 0.75;
      for (let spark = 0; spark < SPARKS; spark++) {
        // Gleichmaessig im Kreis, je Insel leicht gedreht.
        const angle = (spark / SPARKS) * Math.PI * 2 + islandIndex * 0.7;
        const reach = island.radius + travel * (spark % 2 === 0 ? 1 : 0.65);
        const x = island.x + Math.cos(angle) * reach;
        const y = island.y + Math.sin(angle) * reach;
        const size = Math.max(1.2, cell * 0.085 * (1 - t * 0.7));
        context.globalAlpha = 1 - t * t;
        context.fillStyle = spark % 2 === 0 ? theme.hint : theme.selection;
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
      }
    });
    context.globalAlpha = 1;
  },
};
