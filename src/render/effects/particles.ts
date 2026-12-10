import { easeOutCubic, localProgress, type EffectFrame, type SolveEffect } from './types.ts';

/** Wie sich die Teilchen einer Insel bewegen. */
export type ParticleMotion = 'burst' | 'rise' | 'fall' | 'float';

/** Ein Teilchen in einem Bild: Lage, Drehung, Groesse, Deckkraft. */
export interface Particle {
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly size: number;
  /** Lokaler Fortschritt dieses Teilchens, 0 bis 1. */
  readonly t: number;
  /** Laufende Nummer innerhalb der Insel; waehlt etwa die Farbe. */
  readonly index: number;
  /** Erste und zweite Farbe des Sets (`effectColors`). */
  readonly primary: string;
  readonly secondary: string;
}

interface ParticleOptions {
  readonly id: string;
  readonly durationMs: number;
  readonly count: number;
  readonly motion: ParticleMotion;
  /** Groesse relativ zur Zelle. */
  readonly size: number;
  /** Kurzes Aufleuchten der Insel, bevor die Teilchen kommen. */
  readonly flash?: boolean;
  /** Teilchen bleiben aufrecht statt sich zu drehen. */
  readonly upright?: boolean;
  /** Zeichnet ein Teilchen, Ursprung bei (0, 0), schon verschoben und gedreht. */
  readonly paint: (context: CanvasRenderingContext2D, particle: Particle) => void;
}

/**
 * Baukasten fuer Teilchen-Animationen: Jede Insel gibt der Reihe nach ein paar
 * Teilchen ab, die nach einem festen Muster fliegen. Ohne Zufall und ohne
 * Zustand — Richtung und Weg folgen aus dem Index.
 */
export function particleEffect(options: ParticleOptions): SolveEffect {
  return {
    id: options.id,
    durationMs: options.durationMs,
    draw(frame: EffectFrame) {
      const { context, theme, progress, cell, islands } = frame;
      islands.forEach((island, islandIndex) => {
        const t = localProgress(progress, island.delay, 0.6, 0.42);
        if (t <= 0 || t >= 1) {
          return;
        }
        if (options.flash === true) {
          context.globalAlpha = Math.sin(t * Math.PI) * 0.35;
          context.fillStyle = theme.hint;
          context.beginPath();
          context.arc(island.x, island.y, island.radius * 1.2, 0, Math.PI * 2);
          context.fill();
        }
        const eased = easeOutCubic(t);
        for (let index = 0; index < options.count; index++) {
          const angle = (index / options.count) * Math.PI * 2 + islandIndex * 0.8;
          const swing = Math.sin(t * Math.PI * 3 + index) * cell * 0.12;
          let x = island.x;
          let y = island.y;
          switch (options.motion) {
            case 'burst': {
              const reach = island.radius + eased * cell * (index % 2 === 0 ? 0.8 : 0.55);
              x += Math.cos(angle) * reach;
              y += Math.sin(angle) * reach;
              break;
            }
            case 'rise':
              x += Math.cos(angle) * island.radius * 0.9 + swing;
              y -= island.radius * 0.3 + eased * cell * (0.7 + (index % 3) * 0.2);
              break;
            case 'fall':
              x += Math.cos(angle) * (island.radius + eased * cell * 0.35) + swing;
              y +=
                Math.sin(angle) * island.radius * 0.6 + eased * cell * (0.6 + (index % 3) * 0.15);
              break;
            case 'float': {
              const reach = island.radius * 1.1 + eased * cell * 0.4;
              x += Math.cos(angle + t * 1.5) * reach;
              y += Math.sin(angle + t * 1.5) * reach - eased * cell * 0.25;
              break;
            }
          }
          context.globalAlpha = Math.min(1, (1 - t) * 1.6) * Math.min(1, t * 8);
          context.save();
          context.translate(x, y);
          if (options.motion !== 'rise' && options.upright !== true) {
            context.rotate(angle + t * Math.PI * 1.5);
          }
          options.paint(context, {
            x,
            y,
            rotation: angle,
            size: Math.max(2, cell * options.size),
            t,
            index,
            primary: theme.selection,
            secondary: theme.hint,
          });
          context.restore();
        }
      });
      context.globalAlpha = 1;
    },
  };
}

/** Herzform, Mitte im Ursprung. */
export function heartPath(context: CanvasRenderingContext2D, size: number): void {
  const s = size;
  context.beginPath();
  context.moveTo(0, s * 0.35);
  context.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.45);
  context.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
  context.closePath();
}

/** Fuenfzackiger Stern, Mitte im Ursprung. */
export function starPath(context: CanvasRenderingContext2D, size: number): void {
  context.beginPath();
  for (let point = 0; point < 10; point++) {
    const radius = point % 2 === 0 ? size : size * 0.45;
    const angle = (point / 10) * Math.PI * 2 - Math.PI / 2;
    context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  context.closePath();
}
