import { RENDER } from '../config/game.ts';
import type { Board, Cell } from '../core/types.ts';
import { cellToScreen, islandRadius, type BoardView } from './view.ts';
import { DARK_THEME, type BoardTheme, type EffectColors } from './theme.ts';
import { networkDelays, type SolveEffect } from './effects/index.ts';
import { drawStateRing } from './rings.ts';
import { NO_ART, variantFor, type BoardArt } from './art.ts';
import { drawBoardPattern } from './boardPatterns.ts';
import { drawBridgeStroke } from './bridgeStyles.ts';
import type { EffectBridge, EffectIsland } from './effects/types.ts';

export interface RenderState {
  readonly board: Board;
  /** Gesetzte Bruecken je Kante. */
  readonly counts: ArrayLike<number>;
  /** Angetippte Insel bei der Tipp-Tipp-Bedienung. */
  readonly selectedIsland: number | null;
  /** Kante unter dem Finger waehrend des Ziehens. */
  readonly previewEdge: number | null;
  /** Vom Tipp-System hervorgehobene Kante. */
  readonly hintEdge: number | null;
  /** Farbenblind-Modus: Zustaende zusaetzlich ueber Formen kennzeichnen. */
  readonly colorblind?: boolean;
  /** Fuehrung im Tutorial: hervorgehobene Inseln, Mauern und eine Ziel-Bruecke. */
  readonly guide?: BoardGuide | null;
}

export interface BoardGuide {
  readonly islands: readonly number[];
  readonly walls: readonly Cell[];
  /** Kante, die gezogen werden soll — als gestrichelte Linie gezeigt. */
  readonly edge: number | null;
}

/** Ein Puls der Fuehrungsringe in Millisekunden. */
const GUIDE_PULSE_MS = 1400;

/**
 * Zeichnet das Spielfeld auf ein Canvas.
 *
 * Zwei Eigenschaften sind hier wichtiger als alles andere:
 *
 * 1. **Kein Dauerlauf.** Gezeichnet wird nur, wenn sich etwas geaendert hat.
 *    Die Animationsschleife laeuft ausschliesslich, solange eine Bruecke
 *    einschnappt, und haelt danach von selbst an.
 * 2. **Der statische Untergrund wird zwischengespeichert.** Hintergrund und
 *    Rasterpunkte aendern sich nur bei Groessen-, Zoom- oder Themenwechsel und
 *    landen in einem Offscreen-Canvas, das pro Bild nur noch kopiert wird.
 */
export class BoardRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly backdrop: HTMLCanvasElement;
  private readonly backdropContext: CanvasRenderingContext2D;

  private theme: BoardTheme = DARK_THEME;
  private art: BoardArt = NO_ART;
  private view: BoardView = { cell: 0, originX: 0, originY: 0, zoom: 1, panX: 0, panY: 0 };
  private cssWidth = 0;
  private cssHeight = 0;
  private pixelRatio = 1;
  private backdropDirty = true;

  /** Startzeitpunkt der Einschnapp-Animation je Kante. */
  private readonly animations = new Map<number, number>();

  /** Liegt eine Fuehrung an? Dann pulsieren ihre Ringe, die Schleife laeuft weiter. */
  private guideActive = false;

  /** Laufende Loesungs-Animation samt der einmal berechneten Netz-Reihenfolge. */
  private effect: {
    readonly effect: SolveEffect;
    readonly colors: EffectColors;
    readonly start: number;
    readonly startIsland: number;
    readonly delays: Float32Array;
  } | null = null;

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('2D-Kontext nicht verfuegbar');
    }
    this.canvas = canvas;
    this.context = context;

    const backdrop = document.createElement('canvas');
    const backdropContext = backdrop.getContext('2d');
    if (!backdropContext) {
      throw new Error('2D-Kontext fuer den Hintergrund nicht verfuegbar');
    }
    this.backdrop = backdrop;
    this.backdropContext = backdropContext;
  }

  setTheme(theme: BoardTheme): void {
    if (this.theme !== theme) {
      this.theme = theme;
      this.backdropDirty = true;
    }
  }

  /** Grafiken eines Themen-Sets; `NO_ART` fuer gezeichnete Formen. */
  setArt(art: BoardArt): void {
    if (this.art !== art) {
      this.art = art;
      this.backdropDirty = true;
    }
  }

  /**
   * Passt die Zeichenflaeche an. Der Backing-Store wird mit dem
   * Geraete-Pixelverhaeltnis skaliert, damit nichts unscharf wirkt — gedeckelt,
   * damit sehr hohe Aufloesungen nicht die Bildrate kosten.
   */
  resize(cssWidth: number, cssHeight: number, devicePixelRatio: number): void {
    const ratio = Math.min(RENDER.maxDevicePixelRatio, Math.max(1, devicePixelRatio));
    const pixelWidth = Math.round(cssWidth * ratio);
    const pixelHeight = Math.round(cssHeight * ratio);

    if (
      this.cssWidth === cssWidth &&
      this.cssHeight === cssHeight &&
      this.pixelRatio === ratio &&
      this.canvas.width === pixelWidth
    ) {
      return;
    }

    this.cssWidth = cssWidth;
    this.cssHeight = cssHeight;
    this.pixelRatio = ratio;

    this.canvas.width = pixelWidth;
    this.canvas.height = pixelHeight;
    this.canvas.style.width = `${String(cssWidth)}px`;
    this.canvas.style.height = `${String(cssHeight)}px`;

    this.backdrop.width = pixelWidth;
    this.backdrop.height = pixelHeight;

    this.backdropDirty = true;
  }

  setView(view: BoardView): void {
    if (
      this.view.cell !== view.cell ||
      this.view.originX !== view.originX ||
      this.view.originY !== view.originY
    ) {
      this.backdropDirty = true;
    }
    this.view = view;
  }

  /** Startet die kurze Einschnapp-Animation fuer eine Kante. */
  animateEdge(edgeId: number, now = performance.now()): void {
    this.animations.set(edgeId, now);
  }

  /**
   * Startet eine Loesungs-Animation. Die Reihenfolge im Netz wird hier einmal
   * berechnet; pro Bild werden nur noch Positionen umgerechnet.
   */
  startEffect(
    effect: SolveEffect,
    colors: EffectColors,
    board: Board,
    counts: ArrayLike<number>,
    startIsland: number,
    now = performance.now(),
  ): void {
    this.effect = {
      effect,
      colors,
      start: now,
      startIsland,
      delays: networkDelays(board, counts, startIsland),
    };
  }

  stopEffect(): void {
    this.effect = null;
  }

  /** Fortschritt der Loesungs-Animation, `null` ohne Animation. */
  effectProgress(now = performance.now()): number | null {
    if (!this.effect) {
      return null;
    }
    return Math.min(1, (now - this.effect.start) / this.effect.effect.durationMs);
  }

  /** Laeuft gerade eine Animation? Nur dann braucht es die rAF-Schleife. */
  hasActiveAnimations(now = performance.now()): boolean {
    const effect = this.effectProgress(now);
    if (effect !== null && effect < 1) {
      return true;
    }
    if (this.guideActive) {
      return true;
    }
    for (const start of this.animations.values()) {
      if (now - start < RENDER.bridgeAnimationMs) {
        return true;
      }
    }
    return false;
  }

  draw(state: RenderState, now = performance.now()): void {
    const { context } = this;

    if (this.backdropDirty) {
      this.drawBackdrop(state.board);
      this.backdropDirty = false;
    }

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    context.drawImage(this.backdrop, 0, 0);
    context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);

    this.guideActive = hasGuide(state.guide);
    if (state.guide) {
      this.drawGuideEdge(state, state.guide);
    }
    this.drawBridges(state, now);
    this.drawIslands(state);
    if (state.guide) {
      this.drawGuideRings(state, state.guide, now);
    }
    this.drawEffect(state, now);

    // Abgelaufene Animationen aufraeumen, damit die Schleife wirklich anhaelt.
    for (const [edgeId, start] of this.animations) {
      if (now - start >= RENDER.bridgeAnimationMs) {
        this.animations.delete(edgeId);
      }
    }
  }

  // ---------------------------------------------------------------------------

  /** Gestrichelte Linie dort, wo die naechste Bruecke hin soll. */
  private drawGuideEdge(state: RenderState, guide: BoardGuide): void {
    if (guide.edge === null) {
      return;
    }
    const edge = state.board.edges[guide.edge];
    if (!edge) {
      return;
    }
    const { context, view } = this;
    const from = state.board.islands[edge.a]!;
    const to = state.board.islands[edge.b]!;
    const start = cellToScreen(view, from.x, from.y);
    const end = cellToScreen(view, to.x, to.y);
    context.save();
    context.strokeStyle = this.theme.selection;
    context.globalAlpha = 0.6;
    context.lineWidth = Math.max(2, view.cell * 0.06);
    context.lineCap = 'round';
    context.setLineDash([view.cell * 0.14, view.cell * 0.16]);
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    context.restore();
  }

  /** Pulsierende Ringe um die Inseln und Mauern, um die es gerade geht. */
  private drawGuideRings(state: RenderState, guide: BoardGuide, now: number): void {
    const { context, view } = this;
    // Pulsieren ueber Helligkeit und Strichstaerke, nicht ueber die Groesse:
    // Ein wachsender Ring wuerde an Inseln am Brettrand abgeschnitten.
    const pulse = 0.5 + 0.5 * Math.sin((now / GUIDE_PULSE_MS) * Math.PI * 2);
    const radius = islandRadius(view);
    const points = [
      ...guide.islands.flatMap((id) => {
        const island = state.board.islands[id];
        return island ? [{ x: island.x, y: island.y, ring: radius * 1.18 }] : [];
      }),
      // Eine Mauer ist 0,62 Zellen breit; der Ring bleibt innerhalb der Zelle.
      ...guide.walls.map((cell) => ({ x: cell.x, y: cell.y, ring: view.cell * 0.43 })),
    ];

    context.save();
    context.strokeStyle = this.theme.selection;
    for (const point of points) {
      const center = cellToScreen(view, point.x, point.y);
      context.globalAlpha = 0.55 + 0.45 * pulse;
      context.lineWidth = Math.max(2, view.cell * (0.035 + 0.035 * pulse));
      context.beginPath();
      context.arc(center.x, center.y, point.ring, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  }

  private drawEffect(state: RenderState, now: number): void {
    const progress = this.effectProgress(now);
    if (progress === null || !this.effect) {
      return;
    }
    const { view, context } = this;
    const { board } = state;
    const { delays } = this.effect;
    const radius = islandRadius(view);

    const islands: EffectIsland[] = board.islands.map((island) => {
      const point = cellToScreen(view, island.x, island.y);
      return { x: point.x, y: point.y, radius, delay: delays[island.id] ?? 1 };
    });
    const bridges: EffectBridge[] = [];
    for (const edge of board.edges) {
      const count = state.counts[edge.id] ?? 0;
      if (count === 0) {
        continue;
      }
      const a = islands[edge.a]!;
      const b = islands[edge.b]!;
      bridges.push({
        ax: a.x,
        ay: a.y,
        bx: b.x,
        by: b.y,
        count,
        horizontal: edge.horizontal,
        delay: (a.delay + b.delay) / 2,
      });
    }
    const origin = islands[this.effect.startIsland] ?? islands[0];

    context.save();
    this.effect.effect.draw({
      context,
      // Die Animation gehoert zu ihrem eigenen Set: Ihre Farben kommen von
      // dort, nicht von den Inseln. Animationen zeichnen mit `selection` und
      // `hint`, also werden genau diese beiden ersetzt.
      theme: {
        ...this.theme,
        selection: this.effect.colors.primary,
        hint: this.effect.colors.secondary,
      },
      progress,
      cell: view.cell,
      width: this.cssWidth,
      height: this.cssHeight,
      islands,
      bridges,
      originX: origin?.x ?? this.cssWidth / 2,
      originY: origin?.y ?? this.cssHeight / 2,
    });
    context.restore();
  }

  private drawBackdrop(board: Board): void {
    const context = this.backdropContext;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, this.backdrop.width, this.backdrop.height);
    context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);

    // Ohne eigenen Grund bleibt die Flaeche durchsichtig: Der Lichtschein des
    // App-Hintergrunds laeuft dann ohne Kante unter dem Brett weiter.
    if (this.theme.background !== null) {
      context.fillStyle = this.theme.background;
      context.fillRect(0, 0, this.cssWidth, this.cssHeight);
    }
    if (this.theme.stars !== null) {
      this.drawStars(this.theme.stars);
    }
    if (this.theme.backgroundGlow !== null) {
      const radius = Math.max(this.cssWidth, this.cssHeight) * 0.6;
      const glow = context.createRadialGradient(
        this.cssWidth / 2,
        this.cssHeight / 2,
        0,
        this.cssWidth / 2,
        this.cssHeight / 2,
        radius,
      );
      glow.addColorStop(0, this.theme.backgroundGlow);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, this.cssWidth, this.cssHeight);
    }

    if (this.view.cell <= 0) {
      return;
    }

    const origin = cellToScreen(this.view, 0, 0);
    drawBoardPattern(context, this.theme.boardPattern, {
      width: this.cssWidth,
      height: this.cssHeight,
      originX: origin.x,
      originY: origin.y,
      cell: this.view.cell,
      columns: board.width,
      rows: board.height,
      color: this.theme.grid,
    });

    const dotRadius = Math.max(0.75, this.view.cell * 0.035);

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const point = cellToScreen(this.view, x, y);
        if (board.blocked[y * board.width + x] === 1) {
          continue; // Mauern werden unten als Block gezeichnet, nicht als Punkt
        }
        context.fillStyle = this.theme.grid;
        context.beginPath();
        context.arc(point.x, point.y, dotRadius, 0, Math.PI * 2);
        context.fill();
      }
    }

    this.drawWalls(board);
  }

  /**
   * Mauern gehoeren in den zwischengespeicherten Untergrund: sie aendern sich
   * waehrend einer Partie nie.
   *
   * Bewusst als kompakter Block mit deutlicher Kante gezeichnet und nicht nur
   * eingefaerbt — die Mauer muss auch bei hellem Thema und in der Sonne als
   * „hier geht nichts durch" lesbar sein, ohne dass man Farben unterscheiden
   * muss.
   */
  private drawWalls(board: Board): void {
    const context = this.backdropContext;
    const size = this.view.cell * 0.62;
    const radius = Math.max(1, size * 0.22);

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        if (board.blocked[y * board.width + x] !== 1) {
          continue;
        }
        const point = cellToScreen(this.view, x, y);
        const sprites = this.art.walls;
        if (sprites !== null && sprites.length > 0) {
          // Grafik-Mauer: etwas groesser als der Block, Pixel bleiben scharf.
          const sprite = sprites[variantFor(x, y, sprites.length)]!;
          const spriteSize = this.view.cell * 0.86;
          context.imageSmoothingEnabled = false;
          context.drawImage(
            sprite,
            point.x - spriteSize / 2,
            point.y - spriteSize / 2,
            spriteSize,
            spriteSize,
          );
          context.imageSmoothingEnabled = true;
          continue;
        }
        const left = point.x - size / 2;
        const top = point.y - size / 2;

        // Von oben beleuchtet: oben heller, unten der Grundton. Liest sich als
        // Block, nicht als flaches Quadrat.
        const shade = context.createLinearGradient(0, top, 0, top + size);
        shade.addColorStop(0, this.theme.wallHighlight);
        shade.addColorStop(1, this.theme.wall);
        context.fillStyle = shade;
        context.beginPath();
        context.roundRect(left, top, size, size, radius);
        context.fill();

        context.strokeStyle = this.theme.wallBorder;
        context.lineWidth = Math.max(1, this.view.cell * 0.03);
        context.stroke();
      }
    }
  }

  /**
   * Ruhiges Sternenfeld fuer den Grund eines Themen-Sets. Lage und Groesse
   * folgen fest aus einem Zaehler, nicht aus dem Zufall: Das Feld sieht bei
   * jedem Zeichnen gleich aus und liegt im zwischengespeicherten Untergrund.
   */
  private drawStars(color: string): void {
    const context = this.backdropContext;
    const count = Math.round((this.cssWidth * this.cssHeight) / 1400);
    context.fillStyle = color;
    for (let index = 0; index < count; index++) {
      const x = fraction(index * 0.7548776662) * this.cssWidth;
      const y = fraction(index * 0.569840291) * this.cssHeight;
      const kind = fraction(index * 0.1234567);
      context.globalAlpha = 0.25 + 0.5 * kind;
      const size = kind > 0.93 ? 2 : 1;
      context.fillRect(Math.round(x), Math.round(y), size, size);
      if (kind > 0.985) {
        // Ein paar groessere Funkelsterne als kleines Kreuz.
        context.globalAlpha = 0.5;
        context.fillRect(Math.round(x) - 2, Math.round(y), 6, 1);
        context.fillRect(Math.round(x) + 0.5, Math.round(y) - 2.5, 1, 6);
      }
    }
    context.globalAlpha = 1;
  }

  private drawBridges(state: RenderState, now: number): void {
    const { context, view } = this;
    const { board } = state;
    const lineWidth = Math.max(2, view.cell * 0.075);
    const gap = view.cell * 0.13;

    context.lineCap = 'round';

    for (const edge of board.edges) {
      const count = state.counts[edge.id] ?? 0;
      const isPreview = state.previewEdge === edge.id;
      const isHint = state.hintEdge === edge.id;

      if (count === 0 && !isPreview && !isHint) {
        continue;
      }

      const from = board.islands[edge.a]!;
      const to = board.islands[edge.b]!;
      const start = cellToScreen(view, from.x, from.y);
      const end = cellToScreen(view, to.x, to.y);

      const drawnCount = count === 0 ? 1 : count;
      const animationStart = this.animations.get(edge.id);
      const progress =
        animationStart === undefined
          ? 1
          : Math.min(1, (now - animationStart) / RENDER.bridgeAnimationMs);

      const color = isHint
        ? this.theme.hint
        : isPreview
          ? this.theme.bridgePreview
          : this.theme.bridge;
      const width = lineWidth * (0.6 + 0.4 * progress);

      // Zuerst ein breiter, schwacher Schein unter der ganzen Bruecke, dann die
      // Linien darueber. Ein Tipp leuchtet kraeftiger, damit er sofort auffaellt.
      context.strokeStyle = isHint || isPreview ? color : this.theme.bridgeGlow;
      context.globalAlpha = isHint ? 0.28 : isPreview ? 0.18 : 1;
      context.lineWidth = drawnCount === 2 ? width * 2 + gap * 2.2 : width * 3.2;
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.stroke();

      context.strokeStyle = color;
      context.globalAlpha = count === 0 ? 0.5 : 0.4 + 0.6 * progress;
      context.lineWidth = width;

      for (let index = 0; index < drawnCount; index++) {
        // Doppelbruecken laufen parallel links und rechts der Mittellinie.
        const offset = drawnCount === 1 ? 0 : (index === 0 ? -1 : 1) * gap;
        const shiftX = edge.horizontal ? 0 : offset;
        const shiftY = edge.horizontal ? offset : 0;

        // Tipp und Vorschau bleiben einfache Linien, in jedem Set gleich.
        drawBridgeStroke(
          context,
          count === 0 || isHint || isPreview ? 'line' : this.theme.bridgeStyle,
          {
            x1: start.x + shiftX,
            y1: start.y + shiftY,
            x2: end.x + shiftX,
            y2: end.y + shiftY,
            width,
            color,
            accent: this.theme.bridgeAccent,
            seed: edge.id + index,
          },
        );
      }

      context.globalAlpha = 1;
    }
  }

  private drawIslands(state: RenderState): void {
    const { context, view } = this;
    const { board } = state;
    const radius = islandRadius(view);
    if (radius <= 0) {
      return;
    }

    const degrees = new Int32Array(board.islands.length);
    for (const edge of board.edges) {
      const count = state.counts[edge.id] ?? 0;
      if (count > 0) {
        degrees[edge.a] = degrees[edge.a]! + count;
        degrees[edge.b] = degrees[edge.b]! + count;
      }
    }

    context.font = `700 ${String(Math.round(radius * 1.05))}px system-ui, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    for (const island of board.islands) {
      const center = cellToScreen(view, island.x, island.y);
      const degree = degrees[island.id]!;

      const { theme } = this;
      let fill = theme.island;
      let highlight = theme.islandHighlight;
      let border = theme.islandBorder;
      let text = theme.islandText;
      // Eine verborgene Insel faerbt sich nie ein: „voll" oder „zu voll" waere
      // bereits ein Hinweis auf ihre Zahl.
      const overfull = !island.hidden && degree > island.required;
      const satisfied = !island.hidden && degree === island.required;
      if (overfull) {
        fill = theme.islandError;
        highlight = theme.islandErrorHighlight;
        border = theme.islandErrorBorder;
        text = theme.islandErrorText;
      } else if (satisfied) {
        fill = theme.islandSatisfied;
        highlight = theme.islandSatisfiedHighlight;
        border = theme.islandSatisfiedBorder;
        text = theme.islandSatisfiedText;
      }
      const selected = state.selectedIsland === island.id;

      // Schatten und Leuchten als einfache Kreise statt `shadowBlur`: Der
      // Weichzeichner kostet auf schwaecheren Telefonen spuerbar Bildrate.
      context.fillStyle = 'rgba(2, 6, 18, 0.45)';
      context.beginPath();
      context.arc(center.x, center.y + radius * 0.12, radius * 1.04, 0, Math.PI * 2);
      context.fill();

      if (selected || satisfied || overfull) {
        context.globalAlpha = selected ? 0.3 : 0.16;
        context.fillStyle = selected ? theme.selection : border;
        context.beginPath();
        context.arc(center.x, center.y, radius * (selected ? 1.36 : 1.24), 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 1;
      }

      const sprites = this.art.islands;
      if (sprites !== null && sprites.length > 0) {
        // Grafik-Insel. Der Zustand steht als kraeftiger Ring darum, denn das
        // Bild selbst faerbt sich nicht: Gruen und Rot muessen trotzdem sofort
        // auffallen.
        const sprite = sprites[variantFor(island.x, island.y, sprites.length)]!;
        // Etwas kleiner als die Zelle, damit der Ring darum herum Platz hat.
        const spriteSize = radius * 2.3;
        context.imageSmoothingEnabled = false;
        context.drawImage(
          sprite,
          center.x - spriteSize / 2,
          center.y - spriteSize / 2,
          spriteSize,
          spriteSize,
        );
        context.imageSmoothingEnabled = true;
        if (selected || satisfied || overfull) {
          drawStateRing(context, {
            style: this.art.ring,
            x: center.x,
            y: center.y,
            radius: radius * 1.24,
            lineWidth: Math.max(2, radius * 0.11),
            color: selected ? theme.selection : border,
            dashed: overfull && state.colorblind === true,
          });
        }
        // Dunkle Scheibe und Kontur hinter der Ziffer: lesbar auf hellen
        // Sonnen genauso wie auf dunklen Planeten.
        context.globalAlpha = 0.55;
        context.fillStyle = theme.badgeOutline;
        context.beginPath();
        context.arc(center.x, center.y, radius * 0.58, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 1;
        context.lineWidth = Math.max(2, radius * 0.3);
        context.lineJoin = 'round';
        context.strokeStyle = theme.badgeOutline;
        context.strokeText(
          island.hidden ? '?' : String(island.required),
          center.x,
          center.y + radius * 0.04,
        );
        context.lineJoin = 'miter';
      } else {
        // Koerper: Glanz oben links, zum Rand hin der Grundton.
        const body = context.createRadialGradient(
          center.x - radius * 0.35,
          center.y - radius * 0.4,
          radius * 0.1,
          center.x,
          center.y,
          radius,
        );
        body.addColorStop(0, highlight);
        body.addColorStop(1, fill);
        context.beginPath();
        context.arc(center.x, center.y, radius, 0, Math.PI * 2);
        context.fillStyle = body;
        context.fill();

        context.lineWidth = selected ? Math.max(2, radius * 0.16) : Math.max(1.25, radius * 0.08);
        context.strokeStyle = selected ? theme.selection : border;
        // Rot und Gruen allein trennen die Zustaende nicht: Bei Rot-Gruen-Schwaeche
        // sehen „fertig" und „zu viele Bruecken" gleich aus. Im Farbenblind-Modus
        // traegt deshalb jeder Zustand zusaetzlich eine Form — ein gestrichelter,
        // kraeftiger Rand fuer „zu viel", ein Haekchen fuer „fertig". Im normalen
        // Modus bleibt das Spielfeld bewusst ohne diese Zeichen.
        if (overfull && state.colorblind === true) {
          context.lineWidth = Math.max(2, radius * 0.18);
          if (!selected) {
            context.strokeStyle = theme.islandErrorText;
          }
          context.setLineDash([radius * 0.35, radius * 0.25]);
        }
        context.stroke();
        context.setLineDash([]);
      }

      context.fillStyle = island.hidden ? theme.islandUnknownText : text;
      // Ein Hauch unter der Mitte wirkt optisch zentriert — Ziffern haben keine
      // Unterlaenge, rein rechnerisch saessen sie zu hoch.
      context.fillText(
        island.hidden ? '?' : String(island.required),
        center.x,
        center.y + radius * 0.04,
      );

      if (satisfied && state.colorblind === true) {
        this.drawCheckBadge(center.x, center.y, radius);
      }
    }
  }

  /** Kleines Haekchen unten rechts am Inselrand — das Formsignal fuer „fertig". */
  private drawCheckBadge(cx: number, cy: number, radius: number): void {
    // Unterhalb dieser Groesse waere das Haekchen nur noch ein Fleck.
    if (radius < 9) {
      return;
    }
    const { context, theme } = this;
    const offset = radius * 0.72;
    const x = cx + offset;
    const y = cy + offset;
    const r = radius * 0.38;

    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fillStyle = theme.islandSatisfiedText;
    context.fill();
    context.lineWidth = Math.max(1, radius * 0.07);
    context.strokeStyle = theme.badgeOutline;
    context.stroke();

    context.beginPath();
    context.moveTo(x - r * 0.5, y + r * 0.02);
    context.lineTo(x - r * 0.12, y + r * 0.42);
    context.lineTo(x + r * 0.52, y - r * 0.38);
    context.lineWidth = Math.max(1.5, r * 0.3);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = theme.islandSatisfied;
    context.stroke();
    context.lineCap = 'butt';
    context.lineJoin = 'miter';
  }
}

function hasGuide(guide: BoardGuide | null | undefined): boolean {
  return (
    guide !== null &&
    guide !== undefined &&
    (guide.islands.length > 0 || guide.walls.length > 0 || guide.edge !== null)
  );
}

/** Nachkommaanteil, fuer gleichmaessig gestreute feste Punkte. */
function fraction(value: number): number {
  return value - Math.floor(value);
}
