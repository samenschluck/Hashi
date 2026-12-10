import { particleEffect } from './particles.ts';

/** „Sandwirbel": feine Koerner kreisen um jede Insel und verwehen. */
export const SAND_SWIRL = particleEffect({
  id: 'sand-swirl',
  durationMs: 2200,
  count: 14,
  motion: 'float',
  size: 0.035,
  paint(context, { size, index, primary, secondary }) {
    context.fillStyle = index % 3 === 0 ? primary : secondary;
    context.fillRect(-size, -size, size * 2, size * 2);
  },
});
