import { useEffect, useMemo, useRef } from 'react';
import { parseBoard } from '../../core/parse.ts';
import type { SkinSelection } from '../../core/skins.ts';
import type { Board } from '../../core/types.ts';
import type { BoardArt } from '../../render/art.ts';
import { BoardRenderer } from '../../render/boardRenderer.ts';
import { solveEffectForSet } from '../../render/effects/index.ts';
import { composeBoardTheme, effectColors, type BoardTheme } from '../../render/theme.ts';
import type { BoardView } from '../../render/view.ts';
import { useBoardArt } from '../hooks/useBoardArt.ts';
import { useElementSize, type ElementSize } from '../hooks/useElementSize.ts';

/**
 * Kleines Beispielbrett, das alle Zustaende auf einmal zeigt:
 *
 * ```
 * 3 . 2 . # . 1     3 = fertig (Doppel- und Einzelbruecke), 2 = fertig
 * . . . . . . .     # = Mauer
 * 2 . ? . 1 . 2     1 unten = zu viel, ? = verborgene Zahl
 * ```
 *
 * Die Bruecke rechts zwischen 1 und 2 ist als Tipp hervorgehoben. So sieht man
 * bei jedem Design sofort, ob fertig, zu viel, Tipp und „?" lesbar bleiben.
 */
const PREVIEW_BOARD: Board = parseBoard(`
  3.2.#.1
  .......
  2.c.1.2
`);

function edgeBetween(board: Board, a: [number, number], b: [number, number]): number {
  const island = (x: number, y: number): number =>
    board.islands.find((entry) => entry.x === x && entry.y === y)?.id ?? -1;
  const ia = island(...a);
  const ib = island(...b);
  return (
    board.edges.find((edge) => (edge.a === ia && edge.b === ib) || (edge.a === ib && edge.b === ia))
      ?.id ?? -1
  );
}

const PREVIEW_COUNTS: Uint8Array = (() => {
  const counts = new Uint8Array(PREVIEW_BOARD.edges.length);
  const put = (a: [number, number], b: [number, number], count: number): void => {
    const id = edgeBetween(PREVIEW_BOARD, a, b);
    if (id >= 0) {
      counts[id] = count;
    }
  };
  put([0, 0], [2, 0], 2);
  put([0, 0], [0, 2], 1);
  put([2, 2], [4, 2], 1);
  put([4, 2], [6, 2], 1);
  return counts;
})();

const PREVIEW_HINT = edgeBetween(PREVIEW_BOARD, [6, 0], [6, 2]);

export interface SkinPreviewProps {
  readonly skins: SkinSelection;
  readonly colorblind: boolean;
  /** Erhoehen, um die Loesungs-Animation abzuspielen. */
  readonly playToken: number;
}

/**
 * Live-Vorschau im Design-Menue. Zeichnet mit demselben Renderer wie das
 * Spiel, also genau so, wie es spaeter aussieht — nur ohne Eingabe.
 */
export function SkinPreview({ skins, colorblind, playToken }: SkinPreviewProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useElementSize(containerRef);
  const theme = useMemo(() => composeBoardTheme(skins), [skins]);
  const art = useBoardArt(skins);

  /** Renderer, Zeichenschleife und die jeweils neuesten Werte. */
  const stateRef = useRef<PreviewState | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const state: PreviewState = {
      renderer: canvas ? new BoardRenderer(canvas) : null,
      frame: null,
      theme,
      art,
      size,
      colorblind,
    };
    stateRef.current = state;
    return () => {
      if (state.frame !== null) {
        cancelAnimationFrame(state.frame);
      }
      stateRef.current = null;
    };
    // Nur einmal anlegen; die Werte folgen im naechsten Effekt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Neueste Werte uebernehmen und ein Bild anfordern.
  useEffect(() => {
    const state = stateRef.current;
    if (!state) {
      return;
    }
    state.theme = theme;
    state.art = art;
    state.size = size;
    state.colorblind = colorblind;
    requestFrame(state);
  }, [theme, art, size, colorblind]);

  // Loesungs-Animation abspielen.
  const effectSet = skins.effect;
  useEffect(() => {
    const state = stateRef.current;
    if (!state?.renderer || playToken === 0) {
      return;
    }
    state.renderer.startEffect(
      solveEffectForSet(effectSet),
      effectColors(effectSet),
      PREVIEW_BOARD,
      PREVIEW_COUNTS,
      0,
    );
    requestFrame(state);
    // Nur auf den Ausloeser reagieren: Ein Wechsel des Sets ohne Abspielen
    // soll keine Animation starten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playToken]);

  return (
    <div ref={containerRef} className="h-full w-full" aria-hidden="true">
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}

interface PreviewState {
  renderer: BoardRenderer | null;
  frame: number | null;
  theme: BoardTheme;
  art: BoardArt;
  size: ElementSize;
  colorblind: boolean;
}

function requestFrame(state: PreviewState): void {
  if (state.frame === null) {
    state.frame = requestAnimationFrame(() => {
      state.frame = null;
      drawPreview(state);
    });
  }
}

function drawPreview(state: PreviewState): void {
  const { renderer, size } = state;
  if (!renderer || size.width <= 0 || size.height <= 0) {
    return;
  }
  const board = PREVIEW_BOARD;
  // Eigenes Blickfeld statt `computeView`: Das Brett ist breit und flach und
  // soll die Flaeche in beide Richtungen ausnutzen.
  const cell = Math.min(size.width / board.width, size.height / board.height);
  const view: BoardView = {
    cell,
    originX: (size.width - cell * board.width) / 2 + cell / 2,
    originY: (size.height - cell * board.height) / 2 + cell / 2,
    zoom: 1,
    panX: 0,
    panY: 0,
  };
  renderer.setTheme(state.theme);
  renderer.setArt(state.art);
  renderer.resize(size.width, size.height, window.devicePixelRatio);
  renderer.setView(view);
  renderer.draw({
    board,
    counts: PREVIEW_COUNTS,
    selectedIsland: null,
    previewEdge: null,
    hintEdge: PREVIEW_HINT,
    colorblind: state.colorblind,
  });
  if (renderer.hasActiveAnimations()) {
    requestFrame(state);
  }
}
