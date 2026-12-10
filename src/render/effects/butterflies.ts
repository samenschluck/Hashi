import { particleEffect } from './particles.ts';

/** „Schmetterlinge": flatternde Fluegel kreisen von jeder Insel davon. */
export const BUTTERFLIES = particleEffect({
  id: 'butterflies',
  durationMs: 2400,
  count: 4,
  motion: 'float',
  size: 0.1,
  paint(context, { size, index, primary, secondary, t }) {
    const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 10 + index));
    context.fillStyle = index % 2 === 0 ? primary : secondary;
    for (const side of [-1, 1]) {
      context.beginPath();
      context.ellipse(
        side * size * 0.55 * flap,
        -size * 0.25,
        size * 0.6 * flap,
        size * 0.75,
        side * 0.5,
        0,
        Math.PI * 2,
      );
      context.fill();
      context.beginPath();
      context.ellipse(
        side * size * 0.4 * flap,
        size * 0.45,
        size * 0.4 * flap,
        size * 0.5,
        side * -0.4,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.fillStyle = '#1e1b2e';
    context.fillRect(-size * 0.08, -size * 0.7, size * 0.16, size * 1.4);
  },
});
