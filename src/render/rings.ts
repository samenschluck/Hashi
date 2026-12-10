/**
 * Zustandsringe um Grafik-Inseln (Themen-Sets).
 *
 * Bei Themen-Sets faerbt sich das Bild einer Insel nicht. Ob sie ausgewaehlt,
 * fertig oder ueberfuellt ist, zeigt deshalb ein Ring in der Bedeutungsfarbe
 * (gruen, rot, Auswahl). Er liegt **um** die ganze Grafik herum, nicht quer
 * durch sie, und hat je Set eine eigene Form — die Farbe bleibt immer die
 * Bedeutungsfarbe, damit „fertig" und „zu viel" sofort erkennbar sind.
 *
 * Reine Zeichenfunktion ohne Zustand.
 */
export type RingStyle = 'plain' | 'orbit' | 'frost' | 'wave' | 'double' | 'pixel';

export interface RingOptions {
  readonly style: RingStyle;
  readonly x: number;
  readonly y: number;
  /** Radius des Rings (Mitte der Linie). */
  readonly radius: number;
  readonly lineWidth: number;
  readonly color: string;
  /** Gestrichelt — die Form fuer „zu viel" im Farbenblind-Modus. */
  readonly dashed: boolean;
}

export function drawStateRing(context: CanvasRenderingContext2D, options: RingOptions): void {
  const { style, x, y, radius, lineWidth, color, dashed } = options;
  context.save();
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = lineWidth;
  context.lineCap = 'round';
  if (dashed && style !== 'pixel') {
    context.setLineDash([radius * 0.3, radius * 0.22]);
  }

  switch (style) {
    case 'pixel':
      drawPixelRing(context, x, y, radius, lineWidth, dashed);
      break;
    case 'wave':
      drawWave(context, x, y, radius, lineWidth);
      break;
    case 'double':
      circle(context, x, y, radius);
      context.lineWidth = lineWidth * 0.5;
      circle(context, x, y, radius - lineWidth * 1.4);
      break;
    case 'frost':
      circle(context, x, y, radius);
      drawSpikes(context, x, y, radius, lineWidth);
      break;
    case 'orbit':
      circle(context, x, y, radius);
      drawMoons(context, x, y, radius, lineWidth);
      break;
    case 'plain':
      circle(context, x, y, radius);
      break;
  }
  context.restore();
}

function circle(context: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();
}

/** Wellenlinie im Kreis — Unterwasser. */
function drawWave(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lineWidth: number,
): void {
  const waves = 9;
  const amplitude = Math.max(lineWidth * 0.8, radius * 0.06);
  const steps = 108;
  context.beginPath();
  for (let step = 0; step <= steps; step++) {
    const angle = (step / steps) * Math.PI * 2;
    const r = radius + Math.sin(angle * waves) * amplitude;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (step === 0) {
      context.moveTo(px, py);
    } else {
      context.lineTo(px, py);
    }
  }
  context.closePath();
  context.stroke();
}

/** Kurze Eiszacken nach aussen — Winter. */
function drawSpikes(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lineWidth: number,
): void {
  const length = radius * 0.16;
  context.setLineDash([]);
  context.lineWidth = lineWidth * 0.8;
  context.beginPath();
  for (let spike = 0; spike < 8; spike++) {
    const angle = (spike / 8) * Math.PI * 2 + Math.PI / 8;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    context.moveTo(x + cos * radius, y + sin * radius);
    context.lineTo(x + cos * (radius + length), y + sin * (radius + length));
  }
  context.stroke();
}

/** Zwei kleine Monde auf der Bahn — Weltall. */
function drawMoons(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lineWidth: number,
): void {
  for (const angle of [-Math.PI / 4, (Math.PI * 3) / 4]) {
    context.beginPath();
    context.arc(
      x + Math.cos(angle) * radius,
      y + Math.sin(angle) * radius,
      lineWidth * 1.3,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
}

/** Kreis aus groben Pixeln wie auf einem alten Bildschirm — Retro. */
function drawPixelRing(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lineWidth: number,
  dashed: boolean,
): void {
  const pixel = Math.max(2, Math.round(lineWidth * 1.1));
  const seen = new Set<string>();
  const steps = Math.max(24, Math.ceil((Math.PI * 2 * radius) / pixel) * 2);
  let index = 0;
  for (let step = 0; step < steps; step++) {
    const angle = (step / steps) * Math.PI * 2;
    const cx = Math.round((Math.cos(angle) * radius) / pixel);
    const cy = Math.round((Math.sin(angle) * radius) / pixel);
    const key = `${String(cx)},${String(cy)}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    index++;
    // Gestrichelt: immer zwei Pixel an, einer aus.
    if (dashed && index % 3 === 0) {
      continue;
    }
    context.fillRect(
      Math.round(x + cx * pixel - pixel / 2),
      Math.round(y + cy * pixel - pixel / 2),
      pixel,
      pixel,
    );
  }
}
