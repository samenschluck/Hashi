import { particleEffect } from './particles.ts';

/** „Raketen": kleine Raketen schiessen mit Feuerschweif nach oben. */
export const ROCKETS = particleEffect({
  id: 'rockets',
  durationMs: 2000,
  count: 3,
  motion: 'rise',
  size: 0.12,
  flash: true,
  paint(context, { size, index, primary, secondary, t }) {
    context.fillStyle = secondary;
    context.globalAlpha *= 0.8;
    context.beginPath();
    context.moveTo(-size * 0.3, size * 0.7);
    context.lineTo(0, size * (1.4 + Math.sin(t * 40 + index) * 0.3));
    context.lineTo(size * 0.3, size * 0.7);
    context.fill();
    context.fillStyle = index % 2 === 0 ? primary : '#e2e8f0';
    context.beginPath();
    context.moveTo(0, -size);
    context.quadraticCurveTo(size * 0.5, -size * 0.3, size * 0.35, size * 0.7);
    context.lineTo(-size * 0.35, size * 0.7);
    context.quadraticCurveTo(-size * 0.5, -size * 0.3, 0, -size);
    context.fill();
  },
});
