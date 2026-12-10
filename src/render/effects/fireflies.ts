import { particleEffect } from './particles.ts';

/** „Gluehwuermchen": warme Lichtpunkte schweben langsam um jede Insel. */
export const FIREFLIES = particleEffect({
  id: 'fireflies',
  durationMs: 2600,
  count: 6,
  motion: 'float',
  size: 0.06,
  paint(context, { size, index, primary, secondary, t }) {
    const pulse = 0.6 + 0.4 * Math.sin(t * Math.PI * 6 + index * 1.7);
    context.fillStyle = index % 2 === 0 ? secondary : primary;
    context.globalAlpha *= 0.3 * pulse;
    context.beginPath();
    context.arc(0, 0, size * 2.4, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha /= 0.3;
    context.beginPath();
    context.arc(0, 0, size * 0.8, 0, Math.PI * 2);
    context.fill();
  },
});
