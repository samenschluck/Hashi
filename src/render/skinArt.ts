import type { SkinArtSources } from './art.ts';

/**
 * Grafiken der Themen-Sets. Vite bindet die Dateien beim Bauen ein und
 * liefert hier ihre Adressen — alles liegt in der App, nichts im Netz.
 *
 * Erstellt mit PixelLab (Pixel-Art). Bewusst ohne rote und gruene Planeten
 * und Kometen: Rot und Gruen bedeuten auf dem Brett „zu viel" und „fertig".
 */
const space = import.meta.glob<string>('../assets/skins/space/*.png', {
  eager: true,
  import: 'default',
  query: '?url',
});

function pick(files: Readonly<Record<string, string>>, prefix: string): string[] {
  return Object.keys(files)
    .filter((path) => path.split('/').at(-1)?.startsWith(prefix) === true)
    .sort()
    .map((path) => files[path]!);
}

export const SKIN_ART: Readonly<Record<string, SkinArtSources>> = {
  space: {
    // Sterne und Planeten gemischt, Variante je Insel fest aus ihrer Lage.
    islands: [...pick(space, 'star-'), ...pick(space, 'planet-')],
    walls: pick(space, 'comet-'),
  },
};
