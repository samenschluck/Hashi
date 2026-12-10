import { particleEffect } from './particles.ts';

/** „Konfetti": bunte Streifen fliegen drehend aus jeder Insel. */
export const CONFETTI = particleEffect({
  id: 'confetti',
  durationMs: 2000,
  count: 10,
  motion: 'burst',
  size: 0.09,
  paint(context, { size, index, primary, secondary, t }) {
    context.fillStyle = index % 3 === 0 ? primary : index % 3 === 1 ? secondary : '#ffffff';
    const flip = Math.abs(Math.cos(t * Math.PI * 4 + index));
    context.fillRect(-size, (-size * 0.45 * flip) / 1, size * 2, size * 0.9 * flip + 0.5);
  },
});
