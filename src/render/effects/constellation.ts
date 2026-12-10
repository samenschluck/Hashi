import { starPath } from './particles.ts';
import { clamp01, localProgress, type SolveEffect } from './types.ts';

/**
 * „Sternbild" — Animation des Sternbilder-Sets. Entlang der Bruecken werden
 * feine Linien gezogen, an jeder Insel funkelt ein Stern auf: Das geloeste
 * Netz wird zum Sternbild.
 */
export const CONSTELLATION: SolveEffect = {
  id: 'constellation',
  durationMs: 2400,
  draw({ context, theme, progress, cell, islands, bridges }) {
    const fade = progress > 0.8 ? 1 - (progress - 0.8) / 0.2 : 1;
    context.strokeStyle = theme.selection;
    context.lineWidth = Math.max(1, cell * 0.03);
    context.lineCap = 'round';
    for (const bridge of bridges) {
      const t = clamp01((progress - bridge.delay * 0.5) / 0.3);
      if (t <= 0) {
        continue;
      }
      context.globalAlpha = 0.85 * fade;
      context.beginPath();
      context.moveTo(bridge.ax, bridge.ay);
      context.lineTo(
        bridge.ax + (bridge.bx - bridge.ax) * t,
        bridge.ay + (bridge.by - bridge.ay) * t,
      );
      context.stroke();
    }
    for (const island of islands) {
      const t = localProgress(progress, island.delay, 0.5, 0.45);
      if (t <= 0 || t >= 1) {
        continue;
      }
      context.globalAlpha = Math.sin(t * Math.PI);
      context.fillStyle = theme.hint;
      context.save();
      context.translate(island.x, island.y - island.radius * 1.1);
      context.rotate(t * Math.PI);
      starPath(context, Math.max(2, cell * 0.13 * Math.sin(t * Math.PI)));
      context.fill();
      context.restore();
    }
    context.globalAlpha = 1;
  },
};
