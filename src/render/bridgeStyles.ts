/**
 * Arten, eine Bruecke zu zeichnen (Gruppe „Bruecken").
 *
 * Jede Art zeichnet eine einzelne Linie von A nach B in ihrer Breite. Tipp und
 * Vorschau bleiben immer die einfache Linie, damit sie in jedem Set gleich
 * aussehen und sofort erkennbar sind. Kein Zustand, keine Zufallszahlen: Der
 * Blitz knickt an festen Stellen, die aus `seed` folgen.
 */
export type BridgeStyle =
  'line' | 'dots' | 'rope' | 'planks' | 'chains' | 'rainbow' | 'lightning' | 'lava' | 'gold';

export interface BridgeStroke {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly width: number;
  readonly color: string;
  /** Zweite Farbe der Art, etwa die Fugen der Planken. */
  readonly accent: string;
  /** Feste Zahl je Bruecke, fuer Muster ohne Zufall. */
  readonly seed: number;
}

/** Pastell-Regenbogen ohne kraeftiges Rot und Gruen (Bedeutungsfarben). */
const RAINBOW = ['#c4b5fd', '#93c5fd', '#67e8f9', '#fde68a', '#f9a8d4'];

export function drawBridgeStroke(
  context: CanvasRenderingContext2D,
  style: BridgeStyle,
  stroke: BridgeStroke,
): void {
  const { x1, y1, x2, y2, width, color, accent } = stroke;
  const line = (lineWidth: number, strokeStyle: string | CanvasGradient): void => {
    context.strokeStyle = strokeStyle;
    context.lineWidth = lineWidth;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  };

  switch (style) {
    case 'line':
      line(width, color);
      return;
    case 'dots':
      context.setLineDash([0.01, width * 2.1]);
      line(width * 1.25, color);
      context.setLineDash([]);
      return;
    case 'rope':
      line(width * 1.15, color);
      // Schraege Kerben wie bei gedrehtem Seil.
      context.setLineDash([width * 0.45, width * 0.75]);
      context.lineCap = 'butt';
      line(width * 1.15, accent);
      context.lineCap = 'round';
      context.setLineDash([]);
      return;
    case 'planks':
      context.lineCap = 'butt';
      line(width * 1.7, accent);
      context.setLineDash([width * 1.1, width * 0.32]);
      line(width * 1.45, color);
      context.setLineDash([]);
      context.lineCap = 'round';
      return;
    case 'chains':
      context.lineCap = 'butt';
      context.setLineDash([width * 1.5, width * 0.45]);
      line(width * 1.35, color);
      // Loch in jedem Glied.
      context.lineDashOffset = -width * 0.35;
      context.setLineDash([width * 0.8, width * 1.15]);
      line(width * 0.5, accent);
      context.lineDashOffset = 0;
      context.setLineDash([]);
      context.lineCap = 'round';
      return;
    case 'rainbow': {
      const gradient = context.createLinearGradient(x1, y1, x2, y2);
      RAINBOW.forEach((tone, index) => {
        gradient.addColorStop(index / (RAINBOW.length - 1), tone);
      });
      line(width * 1.2, gradient);
      return;
    }
    case 'lava': {
      line(width * 1.3, color);
      context.globalAlpha *= 0.9;
      line(width * 0.5, accent);
      context.globalAlpha /= 0.9;
      return;
    }
    case 'gold':
      line(width * 1.15, color);
      context.globalAlpha *= 0.85;
      line(width * 0.35, accent);
      context.globalAlpha /= 0.85;
      return;
    case 'lightning': {
      const length = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(2, Math.round(length / (width * 4)));
      const nx = -(y2 - y1) / (length || 1);
      const ny = (x2 - x1) / (length || 1);
      context.strokeStyle = color;
      context.lineWidth = width * 0.8;
      context.lineJoin = 'miter';
      context.beginPath();
      context.moveTo(x1, y1);
      for (let step = 1; step < steps; step++) {
        const along = step / steps;
        const side = ((step + stroke.seed) % 2 === 0 ? 1 : -1) * width * 1.1;
        context.lineTo(x1 + (x2 - x1) * along + nx * side, y1 + (y2 - y1) * along + ny * side);
      }
      context.lineTo(x2, y2);
      context.stroke();
      context.lineJoin = 'round';
      return;
    }
  }
}
