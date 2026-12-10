/**
 * Muster des Spielfeld-Grunds (Gruppe „Spielfeld"). Gezeichnet in den
 * zwischengespeicherten Untergrund, einmal je Brett und Groesse.
 *
 * `dots` ist das bisherige Punktraster. Alle Muster bleiben ruhig und dunkel
 * genug, dass Inseln, Bruecken und ihre Bedeutungsfarben klar davor stehen.
 */
export type BoardPattern = 'dots' | 'graph' | 'chalk' | 'blueprint' | 'wood' | 'starmap';

export interface PatternArea {
  readonly width: number;
  readonly height: number;
  /** Bildschirmlage der Zelle (0, 0) und Zellgroesse. */
  readonly originX: number;
  readonly originY: number;
  readonly cell: number;
  readonly columns: number;
  readonly rows: number;
  readonly color: string;
}

function fraction(value: number): number {
  return value - Math.floor(value);
}

/** Linien entlang des Rasters, durch die Zellmitten. */
function gridLines(context: CanvasRenderingContext2D, area: PatternArea, step: number): void {
  context.beginPath();
  for (let x = area.originX % step; x <= area.width; x += step) {
    context.moveTo(Math.round(x) + 0.5, 0);
    context.lineTo(Math.round(x) + 0.5, area.height);
  }
  for (let y = area.originY % step; y <= area.height; y += step) {
    context.moveTo(0, Math.round(y) + 0.5);
    context.lineTo(area.width, Math.round(y) + 0.5);
  }
  context.stroke();
}

/**
 * Zeichnet das Muster. `dots` zeichnet nichts: Das Punktraster zeichnet der
 * Renderer selbst, weil es Mauerzellen auslaesst.
 */
export function drawBoardPattern(
  context: CanvasRenderingContext2D,
  pattern: BoardPattern,
  area: PatternArea,
): void {
  if (pattern === 'dots' || area.cell <= 0) {
    return;
  }
  context.save();
  context.strokeStyle = area.color;
  context.fillStyle = area.color;
  context.lineWidth = 1;
  switch (pattern) {
    case 'graph':
      context.globalAlpha = 0.14;
      gridLines(context, area, area.cell / 2);
      context.globalAlpha = 0.3;
      gridLines(context, area, area.cell);
      break;
    case 'blueprint':
      context.globalAlpha = 0.18;
      gridLines(context, area, area.cell / 4);
      context.globalAlpha = 0.4;
      gridLines(context, area, area.cell);
      break;
    case 'chalk': {
      // Verwischte Kreidereste: blasse, breite Wischer.
      context.lineCap = 'round';
      for (let index = 0; index < 9; index++) {
        const x = fraction(index * 0.618) * area.width;
        const y = fraction(index * 0.381 + 0.2) * area.height;
        context.globalAlpha = 0.05 + fraction(index * 0.77) * 0.05;
        context.lineWidth = area.cell * (0.4 + fraction(index * 0.31) * 0.5);
        context.beginPath();
        context.moveTo(x - area.cell * 1.5, y);
        context.quadraticCurveTo(x, y - area.cell * 0.4, x + area.cell * 1.6, y + area.cell * 0.2);
        context.stroke();
      }
      break;
    }
    case 'wood': {
      // Maserung: sanft gewellte Linien quer ueber das Brett.
      const gap = Math.max(6, area.cell * 0.28);
      for (let y = gap / 2, row = 0; y < area.height; y += gap, row++) {
        context.globalAlpha = 0.12 + fraction(row * 0.618) * 0.12;
        context.beginPath();
        for (let x = 0; x <= area.width; x += 8) {
          const wave = Math.sin(x / (area.cell * 1.3) + row * 0.9) * gap * 0.25;
          if (x === 0) {
            context.moveTo(x, y + wave);
          } else {
            context.lineTo(x, y + wave);
          }
        }
        context.stroke();
      }
      break;
    }
    case 'starmap': {
      // Feine Hilfskreise um die Mitte und ein paar kleine Sternbilder.
      const cx = area.width / 2;
      const cy = area.height / 2;
      context.globalAlpha = 0.18;
      for (let ring = 1; ring <= 4; ring++) {
        context.beginPath();
        context.arc(cx, cy, (Math.max(area.width, area.height) / 4) * ring * 0.6, 0, Math.PI * 2);
        context.stroke();
      }
      context.globalAlpha = 0.35;
      for (let group = 0; group < 5; group++) {
        const gx = fraction(group * 0.618 + 0.1) * area.width;
        const gy = fraction(group * 0.414 + 0.3) * area.height;
        context.beginPath();
        for (let star = 0; star < 4; star++) {
          const sx = gx + Math.cos(group + star * 1.9) * area.cell * 0.8 * (star + 1) * 0.5;
          const sy = gy + Math.sin(group * 2 + star * 1.3) * area.cell * 0.6;
          if (star === 0) {
            context.moveTo(sx, sy);
          } else {
            context.lineTo(sx, sy);
          }
          context.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, 2, 2);
        }
        context.stroke();
      }
      break;
    }
  }
  context.restore();
}
