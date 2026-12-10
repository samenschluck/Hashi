import type { SkinArtSources } from './art.ts';

/**
 * Grafiken der Themen-Sets. Vite bindet die Dateien beim Bauen ein und
 * liefert hier ihre Adressen — alles liegt in der App, nichts im Netz.
 *
 * Erstellt mit PixelLab (Pixel-Art). Bewusst ohne rote und gruene Inseln
 * und Mauern: Rot und Gruen bedeuten auf dem Brett „zu viel" und „fertig".
 */
const files = import.meta.glob<string>('../assets/skins/*/*.png', {
  eager: true,
  import: 'default',
  query: '?url',
});

/** Alle Bilder eines Sets, deren Dateiname mit `prefix` beginnt, sortiert. */
function pick(set: string, prefix: string): string[] {
  return Object.keys(files)
    .filter((path) => {
      const [folder, name] = path.split('/').slice(-2);
      return folder === set && name?.startsWith(prefix) === true;
    })
    .sort()
    .map((path) => files[path]!);
}

export const SKIN_ART: Readonly<Record<string, SkinArtSources>> = {
  space: {
    // Sterne und Planeten gemischt, Variante je Insel fest aus ihrer Lage.
    islands: [...pick('space', 'star-'), ...pick('space', 'planet-')],
    ring: 'orbit',
    // Abgekuehlte, kantige Asteroiden ohne Schweif.
    walls: pick('space', 'asteroid-'),
  },
  winter: {
    islands: [...pick('winter', 'orb-'), ...pick('winter', 'flake-')],
    ring: 'frost',
    walls: pick('winter', 'ice-'),
  },
  underwater: {
    islands: [...pick('underwater', 'shell-'), ...pick('underwater', 'jelly-')],
    ring: 'wave',
    walls: pick('underwater', 'rock-'),
  },
  japan: {
    islands: [...pick('japan', 'lantern-'), ...pick('japan', 'mon-')],
    ring: 'double',
    walls: pick('japan', 'stone-'),
  },
  retro: {
    islands: [...pick('retro', 'coin-'), ...pick('retro', 'gem-')],
    ring: 'pixel',
    walls: pick('retro', 'block-'),
  },
};
