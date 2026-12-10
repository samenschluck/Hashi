import { heartPath, particleEffect } from './particles.ts';

/** „Herzen": kleine Herzen steigen sanft aus jeder Insel auf. */
export const HEARTS = particleEffect({
  id: 'hearts',
  durationMs: 2200,
  count: 5,
  motion: 'rise',
  size: 0.11,
  flash: true,
  paint(context, { size, index, primary, secondary }) {
    context.fillStyle = index % 2 === 0 ? primary : secondary;
    heartPath(context, size);
    context.fill();
  },
});
