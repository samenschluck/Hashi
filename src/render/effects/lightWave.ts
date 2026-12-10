import { easeOutCubic, localProgress, type SolveEffect } from './types.ts';

/**
 * „Lichtwelle" — die Standard-Animation.
 *
 * Von der Insel, an der die letzte Bruecke gesetzt wurde, laeuft ein Licht
 * durch das geloeste Netz: Jede Bruecke leuchtet auf, wenn die Welle sie
 * erreicht, jede Insel sendet einen Ring aus. Am Ende glimmt das ganze Netz
 * kurz nach.
 */
export const LIGHT_WAVE: SolveEffect = {
  id: 'light-wave',
  durationMs: 1700,
  draw({ context, theme, progress, cell, islands, bridges }) {
    // Die Welle braucht die ersten 60 % der Zeit, um das Netz zu durchlaufen.
    const spread = 0.6;

    context.lineCap = 'round';
    for (const bridge of bridges) {
      const t = localProgress(progress, bridge.delay, spread, 0.3);
      if (t <= 0) {
        continue;
      }
      // Erst ein heller Blitz, dann ein ruhiges Nachleuchten.
      const flash = Math.sin(Math.min(1, t) * Math.PI);
      const glow = 0.25 * t;
      context.strokeStyle = theme.selection;
      context.globalAlpha = Math.min(0.9, flash * 0.8 + glow);
      context.lineWidth = cell * (bridge.count === 2 ? 0.42 : 0.26);
      context.beginPath();
      context.moveTo(bridge.ax, bridge.ay);
      context.lineTo(bridge.bx, bridge.by);
      context.stroke();
    }

    for (const island of islands) {
      const t = localProgress(progress, island.delay, spread, 0.4);
      if (t <= 0) {
        continue;
      }
      const ring = easeOutCubic(t);
      context.globalAlpha = (1 - t) * 0.9;
      context.strokeStyle = theme.selection;
      context.lineWidth = Math.max(1.5, island.radius * 0.16 * (1 - t) + 1);
      context.beginPath();
      context.arc(island.x, island.y, island.radius * (1 + 1.3 * ring), 0, Math.PI * 2);
      context.stroke();

      context.globalAlpha = Math.sin(t * Math.PI) * 0.35;
      context.fillStyle = '#ffffff';
      context.beginPath();
      context.arc(island.x, island.y, island.radius, 0, Math.PI * 2);
      context.fill();
    }

    // Nachglimmen des ganzen Netzes.
    const tail = localProgress(progress, 1, 0.7, 0.3);
    if (tail > 0) {
      context.globalAlpha = Math.sin(tail * Math.PI) * 0.22;
      context.fillStyle = theme.selection;
      for (const island of islands) {
        context.beginPath();
        context.arc(island.x, island.y, island.radius * 1.45, 0, Math.PI * 2);
        context.fill();
      }
    }

    context.globalAlpha = 1;
  },
};
