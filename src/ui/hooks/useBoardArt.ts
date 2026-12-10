import { useEffect, useState } from 'react';
import type { SkinSelection } from '../../core/skins.ts';
import { hasArt, loadBoardArt, NO_ART, type BoardArt } from '../../render/art.ts';

/**
 * Grafiken eines Themen-Sets fuer das Brett. Bis sie geladen sind (bei den
 * kleinen Bildern ein Augenblick), zeichnet der Renderer die normalen Formen.
 */
export function useBoardArt(skins: SkinSelection): BoardArt {
  const [art, setArt] = useState<BoardArt>(NO_ART);
  const needed = hasArt(skins);
  const key = `${skins.islands}|${skins.walls}`;

  useEffect(() => {
    if (!needed) {
      setArt(NO_ART);
      return;
    }
    let cancelled = false;
    void loadBoardArt(skins).then((loaded) => {
      if (!cancelled) {
        setArt(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
    // `key` fasst die beiden Gruppen zusammen, die Grafiken haben koennen.
  }, [key, needed]);

  return needed ? art : NO_ART;
}
