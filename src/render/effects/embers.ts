import { particleEffect } from './particles.ts';

/** „Glut": gluehende Funken steigen flackernd auf. */
export const EMBERS = particleEffect({
  id: 'embers',
  durationMs: 2000,
  count: 8,
  motion: 'rise',
  size: 0.05,
  flash: true,
  paint(context, { size, t, index, primary, secondary }) {
    const flicker = 0.6 + 0.4 * Math.sin(t * 30 + index * 2.1);
    context.fillStyle = index % 2 === 0 ? secondary : primary;
    context.globalAlpha *= flicker;
    context.fillRect(-size, -size, size * 2, size * 2);
  },
});
