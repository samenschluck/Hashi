import type { SkinSelection } from '../core/skins.ts';
import type { RingStyle } from './rings.ts';
import { SKIN_ART } from './skinArt.ts';

/**
 * Grafiken eines Themen-Sets (Pixel-Art aus PixelLab).
 *
 * Farb-Sets kommen ohne Grafiken aus; dort sind alle Felder `null`, und der
 * Renderer zeichnet Kreise und Bloecke wie bisher. Themen-Sets ersetzen
 * Inseln und Mauern durch Bilder. Der Grund des Spielfelds bleibt gezeichnet
 * (siehe `BoardTheme.stars`): Ein Bild darunter laege sonst doppelt und
 * versetzt ueber dem Bild der Oberflaeche. Die Bedeutungen
 * (fertig, zu viel, Tipp, „?") zeichnet der Renderer immer selbst darueber.
 *
 * Alle Bilder liegen in der App (`src/assets/skins/`), nichts wird aus dem
 * Netz geladen: Bridgelet laeuft offline.
 */
export interface BoardArt {
  /** Mehrere Varianten; welche Insel welche bekommt, folgt aus ihrer Lage. */
  readonly islands: readonly HTMLImageElement[] | null;
  readonly walls: readonly HTMLImageElement[] | null;
  /** Form des Zustandsrings um Grafik-Inseln (`rings.ts`). */
  readonly ring: RingStyle;
}

export const NO_ART: BoardArt = { islands: null, walls: null, ring: 'plain' };

/** Bildadressen eines Sets, je Gruppe. */
export interface SkinArtSources {
  readonly islands?: readonly string[];
  readonly walls?: readonly string[];
  /** Form des Zustandsrings um die Inseln dieses Sets. */
  readonly ring?: RingStyle;
}

const cache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(url: string): Promise<HTMLImageElement> {
  let pending = cache.get(url);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        resolve(image);
      };
      image.onerror = () => {
        cache.delete(url);
        reject(new Error(`Bild nicht ladbar: ${url}`));
      };
      image.src = url;
    });
    cache.set(url, pending);
  }
  return pending;
}

async function loadAll(urls: readonly string[] | undefined): Promise<HTMLImageElement[] | null> {
  if (!urls || urls.length === 0) {
    return null;
  }
  return Promise.all(urls.map(loadImage));
}

/** Gibt es fuer diese Wahl ueberhaupt Grafiken? Dann lohnt das Laden. */
export function hasArt(selection: SkinSelection): boolean {
  return (
    SKIN_ART[selection.islands]?.islands !== undefined ||
    SKIN_ART[selection.walls]?.walls !== undefined
  );
}

/**
 * Laedt die Grafiken fuer die Wahl je Gruppe. Ein Bild, das nicht laedt,
 * laesst seine Gruppe auf die gezeichnete Form zurueckfallen, statt das Spiel
 * zu stoeren.
 */
export async function loadBoardArt(selection: SkinSelection): Promise<BoardArt> {
  const safe = async <T>(task: Promise<T>): Promise<T | null> => {
    try {
      return await task;
    } catch {
      return null;
    }
  };
  const [islands, walls] = await Promise.all([
    safe(loadAll(SKIN_ART[selection.islands]?.islands)),
    safe(loadAll(SKIN_ART[selection.walls]?.walls)),
  ]);
  return { islands, walls, ring: SKIN_ART[selection.islands]?.ring ?? 'plain' };
}

/**
 * Feste, aber gut gemischte Variante je Zelle. Dieselbe Insel hat so bei
 * jedem Start dasselbe Bild, Nachbarn bekommen meist verschiedene.
 */
export function variantFor(x: number, y: number, count: number): number {
  let hash = Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return (((hash >>> 0) % count) + count) % count;
}
