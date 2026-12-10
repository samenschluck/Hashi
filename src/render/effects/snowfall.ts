import { easeOutCubic, localProgress, type SolveEffect } from './types.ts';

/** Flocken je Insel. */
const FLAKES = 7;

/**
 * „Schneefall" — Animation des Winter-Sets.
 *
 * Jede Insel friert der Reihe nach kurz hell auf, und von ihr rieseln
 * Schneeflocken sanft pendelnd nach unten. Ohne Zufall: Lage, Pendeln und
 * Groesse folgen aus dem Index.
 */
export const SNOWFALL: SolveEffect = {
  id: 'snowfall',
  durationMs: 2200,
  draw({ context, theme, progress, cell, islands }) {
    const spread = 0.6;
    islands.forEach((island, islandIndex) => {
      const t = localProgress(progress, island.delay, spread, 0.4);
      if (t <= 0 || t >= 1) {
        return;
      }
      const glow = Math.sin(t * Math.PI);

      // Frostiger Ring um die Insel.
      context.globalAlpha = glow * 0.7;
      context.strokeStyle = theme.selection;
      context.lineWidth = Math.max(1.5, cell * 0.05);
      context.beginPath();
      context.arc(island.x, island.y, island.radius * (1.05 + 0.35 * t), 0, Math.PI * 2);
      context.stroke();

      const fall = easeOutCubic(t) * cell * 1.1;
      for (let flake = 0; flake < FLAKES; flake++) {
        const offset = ((flake / (FLAKES - 1)) * 2 - 1) * island.radius * 1.3;
        const sway = Math.sin(t * Math.PI * 2 + flake + islandIndex) * cell * 0.08;
        const x = island.x + offset + sway;
        const y = island.y - island.radius * 0.6 + fall * (0.6 + (flake % 3) * 0.2);
        const size = Math.max(1.5, cell * (flake % 2 === 0 ? 0.07 : 0.05));
        context.globalAlpha = (1 - t) * 0.95;
        context.strokeStyle = flake % 3 === 0 ? theme.selection : theme.hint;
        drawFlake(context, x, y, size, t * 1.5 + flake);
      }
    });
    context.globalAlpha = 1;
  },
};

/** Sechsstrahlige Flocke aus drei Strichen. */
function drawFlake(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  turn: number,
): void {
  context.lineWidth = Math.max(1, size * 0.35);
  context.lineCap = 'round';
  context.beginPath();
  for (let arm = 0; arm < 3; arm++) {
    const angle = turn + (arm / 3) * Math.PI;
    const dx = Math.cos(angle) * size;
    const dy = Math.sin(angle) * size;
    context.moveTo(x - dx, y - dy);
    context.lineTo(x + dx, y + dy);
  }
  context.stroke();
}
