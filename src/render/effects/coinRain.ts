import { particleEffect } from './particles.ts';

/** „Muenzregen": goldene Muenzen drehen sich und fallen. Immer golden. */
export const COIN_RAIN = particleEffect({
  id: 'coin-rain',
  durationMs: 2200,
  count: 6,
  motion: 'fall',
  size: 0.1,
  upright: true,
  paint(context, { size, index, t }) {
    const turn = Math.abs(Math.cos(t * Math.PI * 4 + index));
    context.fillStyle = '#f6c945';
    context.strokeStyle = '#a8701b';
    context.lineWidth = Math.max(1, size * 0.18);
    context.beginPath();
    context.ellipse(0, 0, size * Math.max(0.15, turn), size, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  },
});
