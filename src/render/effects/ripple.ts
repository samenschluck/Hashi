import { clamp01, type SolveEffect } from './types.ts';

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

/**
 * „Wellenringe" — von der letzten Bruecke laufen drei Ringe ueber das ganze
 * Brett, wie ein Stein, der ins Wasser faellt. Jede Insel blitzt auf, wenn ein
 * Ring sie erreicht. Anders als die Lichtwelle folgt sie der Luftlinie, nicht
 * dem Netz.
 */
export const RIPPLE: SolveEffect = {
  id: 'ripple',
  durationMs: 1700,
  draw({ context, theme, progress, cell, islands, originX, originY }) {
    // Reichweite bis zur entferntesten Insel, nicht bis zur Bildschirmecke —
    // sonst laeuft der Ring ueber leere Flaeche und ist die halbe Zeit unsichtbar.
    let farthest = 0;
    for (const island of islands) {
      farthest = Math.max(farthest, Math.hypot(island.x - originX, island.y - originY));
    }
    const reach = farthest + cell * 1.2;
    const rings = [0, 0.16, 0.32];
    const length = 0.62;

    context.strokeStyle = theme.selection;
    for (const offset of rings) {
      const t = clamp01((progress - offset) / length);
      if (t <= 0 || t >= 1) {
        continue;
      }
      context.globalAlpha = (1 - t) * 0.7;
      context.lineWidth = Math.max(2, cell * 0.12 * (1 - t) + 1.5);
      context.beginPath();
      context.arc(originX, originY, easeOutQuad(t) * reach, 0, Math.PI * 2);
      context.stroke();
    }

    // Jede Insel blitzt auf, wenn ein Ring sie erreicht.
    for (const offset of rings) {
      const t = clamp01((progress - offset) / length);
      if (t <= 0 || t >= 1) {
        continue;
      }
      const front = easeOutQuad(t) * reach;
      for (const island of islands) {
        const distance = Math.hypot(island.x - originX, island.y - originY);
        const passed = (front - distance) / (cell * 1.4);
        if (passed <= 0 || passed >= 1) {
          continue;
        }
        context.globalAlpha = Math.sin(passed * Math.PI) * (offset === 0 ? 0.55 : 0.3);
        context.fillStyle = theme.selection;
        context.beginPath();
        context.arc(island.x, island.y, island.radius * 1.25, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  },
};
