import { easeOutCubic, localProgress, type SolveEffect } from './types.ts';

/** Sternschnuppen je Insel. */
const STREAKS = 3;

/**
 * „Sternschnuppen" — Animation des Weltall-Sets.
 *
 * Jede Insel leuchtet der Reihe nach als vierzackiger Stern auf, und von ihr
 * schiessen kurze Sternschnuppen schraeg nach oben davon. Wie bei allen
 * Animationen ohne Zufall: Richtungen und Laengen folgen aus dem Index.
 */
export const SHOOTING_STARS: SolveEffect = {
  id: 'shooting-stars',
  durationMs: 2000,
  draw({ context, theme, progress, cell, islands }) {
    const spread = 0.6;
    context.lineCap = 'round';
    islands.forEach((island, islandIndex) => {
      const t = localProgress(progress, island.delay, spread, 0.38);
      if (t <= 0 || t >= 1) {
        return;
      }
      const glow = Math.sin(t * Math.PI);

      // Vierzackiger Funkelstern ueber der Insel.
      const size = island.radius * (1.1 + 0.9 * glow);
      context.globalAlpha = glow * 0.9;
      context.fillStyle = theme.hint;
      drawSparkle(context, island.x, island.y, size, size * 0.18);

      // Sternschnuppen: helle Spitze, ausduennender Schweif.
      const travel = easeOutCubic(t) * cell * 1.4;
      for (let streak = 0; streak < STREAKS; streak++) {
        const angle = -Math.PI / 4 + (streak - 1) * 0.55 + (islandIndex % 3) * 0.2;
        const head = island.radius * 0.6 + travel * (1 - streak * 0.18);
        const tail = Math.max(0, head - cell * 0.6 * (1 - t));
        const hx = island.x + Math.cos(angle) * head;
        const hy = island.y + Math.sin(angle) * head;
        const tx = island.x + Math.cos(angle) * tail;
        const ty = island.y + Math.sin(angle) * tail;

        const gradient = context.createLinearGradient(tx, ty, hx, hy);
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, theme.selection);
        context.globalAlpha = 1 - t * t;
        context.strokeStyle = gradient;
        context.lineWidth = Math.max(1.5, cell * 0.06 * (1 - t * 0.5));
        context.beginPath();
        context.moveTo(tx, ty);
        context.lineTo(hx, hy);
        context.stroke();

        context.fillStyle = theme.hint;
        context.beginPath();
        context.arc(hx, hy, Math.max(1.2, cell * 0.05), 0, Math.PI * 2);
        context.fill();
      }
    });
    context.globalAlpha = 1;
  },
};

function drawSparkle(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  outer: number,
  inner: number,
): void {
  context.beginPath();
  for (let point = 0; point < 8; point++) {
    const angle = (point / 8) * Math.PI * 2 - Math.PI / 2;
    const radius = point % 2 === 0 ? outer : inner;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (point === 0) {
      context.moveTo(px, py);
    } else {
      context.lineTo(px, py);
    }
  }
  context.closePath();
  context.fill();
}
