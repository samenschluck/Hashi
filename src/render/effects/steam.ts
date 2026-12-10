import { particleEffect } from './particles.ts';

/** „Dampf": weiche Dampfwolken steigen aus jeder Insel. */
export const STEAM = particleEffect({
  id: 'steam',
  durationMs: 2200,
  count: 4,
  motion: 'rise',
  size: 0.12,
  flash: true,
  paint(context, { size, t, index, secondary }) {
    context.fillStyle = index % 2 === 0 ? '#e2e8f0' : secondary;
    context.globalAlpha *= 0.55;
    const grow = 0.6 + t * 1.2;
    for (const [dx, dy, r] of [
      [0, 0, 1],
      [0.7, 0.2, 0.7],
      [-0.6, 0.25, 0.65],
    ] as const) {
      context.beginPath();
      context.arc(dx * size * grow, dy * size * grow, r * size * grow, 0, Math.PI * 2);
      context.fill();
    }
  },
});
