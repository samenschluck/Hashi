import { particleEffect } from './particles.ts';

/** „Musiknoten": Achtelnoten schweben aus jeder Insel nach oben. */
export const MUSIC_NOTES = particleEffect({
  id: 'music-notes',
  durationMs: 2200,
  count: 4,
  motion: 'rise',
  size: 0.12,
  flash: true,
  paint(context, { size, index, primary, secondary }) {
    const color = index % 2 === 0 ? primary : secondary;
    context.fillStyle = color;
    context.strokeStyle = color;
    context.lineWidth = Math.max(1, size * 0.18);
    context.beginPath();
    context.ellipse(0, size * 0.6, size * 0.42, size * 0.3, -0.4, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(size * 0.36, size * 0.5);
    context.lineTo(size * 0.36, -size * 0.9);
    context.quadraticCurveTo(size * 0.9, -size * 0.6, size * 0.8, -size * 0.1);
    context.stroke();
  },
});
