import { starPath } from './particles.ts';
import { easeOutCubic, localProgress, type SolveEffect } from './types.ts';

const RAYS = 14;

/**
 * „Feuerwerk" — Belohnung fuer alle Kapitel. Ueber jeder Insel steigt der
 * Reihe nach eine Rakete auf und zerplatzt in einen Sternenkranz.
 */
export const FIREWORKS: SolveEffect = {
  id: 'fireworks',
  durationMs: 2800,
  draw({ context, theme, progress, cell, islands }) {
    islands.forEach((island, islandIndex) => {
      const t = localProgress(progress, island.delay, 0.6, 0.4);
      if (t <= 0 || t >= 1) {
        return;
      }
      const top = island.y - cell * 0.9;
      if (t < 0.3) {
        // Aufstieg
        const climb = t / 0.3;
        context.globalAlpha = 1;
        context.fillStyle = theme.hint;
        context.beginPath();
        context.arc(
          island.x,
          island.y - (island.y - top) * climb,
          Math.max(1.5, cell * 0.04),
          0,
          Math.PI * 2,
        );
        context.fill();
        return;
      }
      const burst = (t - 0.3) / 0.7;
      const reach = easeOutCubic(burst) * cell * 0.85;
      context.globalAlpha = 1 - burst * burst;
      for (let ray = 0; ray < RAYS; ray++) {
        const angle = (ray / RAYS) * Math.PI * 2 + islandIndex * 0.5;
        const x = island.x + Math.cos(angle) * reach;
        const y = top + Math.sin(angle) * reach + burst * burst * cell * 0.3;
        context.fillStyle =
          ray % 3 === 0 ? '#ffffff' : ray % 2 === 0 ? theme.selection : theme.hint;
        context.save();
        context.translate(x, y);
        starPath(context, Math.max(1.5, cell * 0.06 * (1 - burst * 0.5)));
        context.fill();
        context.restore();
      }
    });
    context.globalAlpha = 1;
  },
};
