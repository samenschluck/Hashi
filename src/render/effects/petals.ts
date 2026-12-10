import { easeOutCubic, localProgress, type SolveEffect } from './types.ts';

/** Blueten je Insel. */
const PETALS = 6;

/**
 * „Bluetenblaetter" — Animation des Japan-Sets.
 *
 * Jede Insel leuchtet der Reihe nach warm auf, und Bluetenblaetter wehen
 * drehend zur Seite und nach unten. Ohne Zufall: Richtung, Drehung und Weg
 * folgen aus dem Index.
 */
export const PETALS_EFFECT: SolveEffect = {
  id: 'petals',
  durationMs: 2200,
  draw({ context, theme, progress, cell, islands }) {
    const spread = 0.6;
    islands.forEach((island, islandIndex) => {
      const t = localProgress(progress, island.delay, spread, 0.42);
      if (t <= 0 || t >= 1) {
        return;
      }
      context.globalAlpha = Math.sin(t * Math.PI) * 0.4;
      context.fillStyle = theme.hint;
      context.beginPath();
      context.arc(island.x, island.y, island.radius * 1.2, 0, Math.PI * 2);
      context.fill();

      const drift = easeOutCubic(t) * cell;
      for (let petal = 0; petal < PETALS; petal++) {
        const angle = (petal / PETALS) * Math.PI * 2 + islandIndex * 0.9;
        const x = island.x + Math.cos(angle) * (island.radius + drift * 0.7) + drift * 0.35;
        const y = island.y + Math.sin(angle) * (island.radius + drift * 0.5) + drift * 0.45;
        const size = Math.max(2, cell * 0.09 * (1 - t * 0.4));
        context.globalAlpha = 1 - t * t;
        context.fillStyle = petal % 2 === 0 ? theme.selection : theme.hint;
        context.save();
        context.translate(x, y);
        context.rotate(angle + t * Math.PI * 2);
        context.beginPath();
        context.ellipse(0, 0, size, size * 0.5, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }
    });
    context.globalAlpha = 1;
  },
};
