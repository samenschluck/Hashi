import { useEffect, useRef } from 'react';
import type { SkinGroup } from '../../config/skins.ts';
import { DEFAULT_SKINS } from '../../core/skins.ts';
import { drawBoardPattern } from '../../render/boardPatterns.ts';
import { drawBridgeStroke } from '../../render/bridgeStyles.ts';
import { SKIN_ART } from '../../render/skinArt.ts';
import { composeBoardTheme, DARK_THEME, SKIN_PALETTES } from '../../render/theme.ts';

/**
 * Kleines Musterbild eines Sets fuer eine Gruppe — eine Insel, eine
 * Doppelbruecke, eine Mauer und so weiter. Die Farben kommen aus den Paletten
 * in `theme.ts` bzw. fuer die Oberflaeche aus `index.css` (ueber
 * `data-menu-skin`), dieses Bauteil legt keine eigenen fest.
 */
export function SkinSwatch({
  group,
  setId,
}: {
  readonly group: SkinGroup;
  readonly setId: string;
}): React.JSX.Element {
  const palette = SKIN_PALETTES[setId] ?? SKIN_PALETTES['night-sea'];
  if (!palette) {
    return <span />;
  }
  const frame = 'flex h-16 w-full items-center justify-center overflow-hidden rounded-2xl';
  const art = SKIN_ART[setId];
  const pixel = { imageRendering: 'pixelated' } as const;

  // Themen-Sets zeigen ihre Grafiken statt gezeichneter Formen.
  if (group === 'islands' && art?.islands) {
    return (
      <span className={`${frame} gap-1`}>
        {[art.islands[0], art.islands.at(-1)].map((url, index) => (
          <img key={index} src={url} alt="" className="h-12 w-12" style={pixel} />
        ))}
      </span>
    );
  }
  if (group === 'walls' && art?.walls?.[0] !== undefined) {
    return (
      <span className={frame}>
        <img src={art.walls[0]} alt="" className="h-12 w-12" style={pixel} />
      </span>
    );
  }

  switch (group) {
    case 'menu':
      return (
        <span
          data-menu-skin={setId}
          className={`${frame} flex-col gap-1.5 bg-(--color-board-bg) px-3`}
          style={{
            backgroundImage:
              'radial-gradient(120% 90% at 50% -10%, var(--skin-glow-a), transparent 70%), var(--skin-bg-image)',
            backgroundSize: 'cover',
            imageRendering: 'pixelated',
          }}
        >
          <span className="accent-fill block h-4 w-full rounded-md" />
          <span className="surface flex h-4 w-full items-center gap-1 rounded-md px-1.5">
            <span className="block h-1.5 w-1.5 rounded-full bg-sky-300" />
            <span className="block h-1 w-8 rounded-full bg-slate-400/60" />
          </span>
        </span>
      );
    case 'board':
      return (
        <CanvasSwatch
          className={frame}
          draw={(context, width, height) => {
            const theme = composeBoardTheme({ ...DEFAULT_SKINS, board: setId });
            context.fillStyle = theme.background ?? 'rgba(255, 255, 255, 0.03)';
            context.fillRect(0, 0, width, height);
            const cell = 14;
            drawBoardPattern(context, theme.boardPattern, {
              width,
              height,
              originX: cell / 2,
              originY: cell / 2,
              cell,
              columns: Math.ceil(width / cell),
              rows: Math.ceil(height / cell),
              color: theme.grid,
            });
            context.fillStyle = theme.grid;
            for (let y = cell / 2; y < height; y += cell) {
              for (let x = cell / 2; x < width; x += cell) {
                context.beginPath();
                context.arc(x, y, 1.6, 0, Math.PI * 2);
                context.fill();
              }
            }
          }}
        />
      );
    case 'islands':
      return (
        <span className={frame}>
          <span
            className="flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${palette.islands.islandHighlight}, ${palette.islands.island})`,
              boxShadow: `inset 0 0 0 2px ${palette.islands.islandBorder}`,
              color: palette.islands.islandText,
            }}
          >
            3
          </span>
        </span>
      );
    case 'bridges':
      return (
        <CanvasSwatch
          className={frame}
          draw={(context, width, height) => {
            const theme = composeBoardTheme({ ...DEFAULT_SKINS, bridges: setId });
            context.lineCap = 'round';
            [height * 0.36, height * 0.64].forEach((y, index) => {
              context.strokeStyle = theme.bridgeGlow;
              context.lineWidth = 12;
              context.beginPath();
              context.moveTo(14, y);
              context.lineTo(width - 14, y);
              context.stroke();
              drawBridgeStroke(context, theme.bridgeStyle, {
                x1: 14,
                y1: y,
                x2: width - 14,
                y2: y,
                width: 5,
                color: theme.bridge,
                accent: theme.bridgeAccent,
                seed: index,
              });
            });
          }}
        />
      );
    case 'walls':
      return (
        <span className={frame}>
          <span
            className="block h-10 w-10 rounded-lg"
            style={{
              background: `linear-gradient(180deg, ${palette.walls.wallHighlight}, ${palette.walls.wall})`,
              boxShadow: `inset 0 0 0 1.5px ${palette.walls.wallBorder}`,
            }}
          />
        </span>
      );
    case 'effect':
      return (
        <span className={frame}>
          <svg viewBox="0 0 64 40" className="h-12 w-20" aria-hidden="true" focusable="false">
            <circle
              cx="32"
              cy="20"
              r="15"
              fill="none"
              stroke={palette.effect.primary}
              strokeWidth="2"
              opacity="0.5"
            />
            <circle
              cx="32"
              cy="20"
              r="8"
              fill="none"
              stroke={palette.effect.primary}
              strokeWidth="2.5"
            />
            {[
              [12, 8],
              [52, 10],
              [10, 32],
              [54, 30],
              [32, 3],
            ].map(([x, y], index) => (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="2"
                fill={index % 2 === 0 ? palette.effect.secondary : palette.effect.primary}
              />
            ))}
          </svg>
        </span>
      );
  }
}

/** Drei Farbpunkte als Kurzbild eines ganzen Sets. */
export function SetDots({ setId }: { readonly setId: string }): React.JSX.Element {
  const palette = SKIN_PALETTES[setId];
  const colors = palette
    ? [palette.islands.selection, palette.bridges.bridge, palette.walls.wallBorder]
    : [DARK_THEME.selection];
  return (
    <span className="flex gap-1">
      {colors.map((color, index) => (
        <span
          key={index}
          className="block h-3.5 w-3.5 rounded-full ring-1 ring-white/15"
          style={{ backgroundColor: color }}
        />
      ))}
    </span>
  );
}

/**
 * Kleines Musterbild, gezeichnet mit denselben Funktionen wie das Spielfeld.
 * So sieht die Vorschau einer Brueckenart genau aus wie im Spiel.
 */
function CanvasSwatch({
  className,
  draw,
}: {
  readonly className: string;
  readonly draw: (context: CanvasRenderingContext2D, width: number, height: number) => void;
}): React.JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return;
    }
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    draw(context, width, height);
  });
  return (
    <span className={className}>
      <canvas ref={ref} aria-hidden="true" className="h-full w-full" />
    </span>
  );
}
