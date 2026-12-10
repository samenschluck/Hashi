import type { SkinGroup } from '../../config/skins.ts';
import { SKIN_ART } from '../../render/skinArt.ts';
import { DARK_THEME, SKIN_PALETTES } from '../../render/theme.ts';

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
        <span
          className={frame}
          style={{
            backgroundColor: 'rgb(255 255 255 / 0.03)',
            backgroundImage: `radial-gradient(70% 70% at 50% 50%, ${
              palette.board.backgroundGlow ?? 'transparent'
            }, transparent), radial-gradient(circle, ${palette.board.grid} 1.6px, transparent 2px)`,
            backgroundSize: '100% 100%, 14px 14px',
            backgroundPosition: 'center, center',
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
        <span className={`${frame} flex-col gap-1.5 px-4`}>
          {[0, 1].map((index) => (
            <span
              key={index}
              className="block h-1.5 w-full rounded-full"
              style={{
                backgroundColor: palette.bridges.bridge,
                boxShadow: `0 0 8px 3px ${palette.bridges.bridgeGlow}`,
              }}
            />
          ))}
        </span>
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
