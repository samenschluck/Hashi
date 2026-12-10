import { particleEffect } from './particles.ts';

/** „Herbstlaub": Blaetter fallen drehend aus jeder Insel. */
export const LEAVES = particleEffect({
  id: 'leaves',
  durationMs: 2400,
  count: 5,
  motion: 'fall',
  size: 0.11,
  flash: true,
  paint(context, { size, index, primary, secondary }) {
    context.fillStyle = index % 2 === 0 ? primary : secondary;
    context.beginPath();
    context.moveTo(0, -size);
    context.quadraticCurveTo(size * 0.9, 0, 0, size);
    context.quadraticCurveTo(-size * 0.9, 0, 0, -size);
    context.fill();
  },
});
