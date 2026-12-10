import { useState } from 'react';

import { SKIN_SETS } from '../../config/skins.ts';
import { useAppStore } from '../../state/appStore.ts';
import { useGameStore } from '../../state/gameStore.ts';
import { Button, Card, SectionLabel } from '../components/Ui.tsx';

/**
 * Test-Menue fuer den Betreiber, **nur in der Entwicklerversion** (`npm run dev`).
 * `main.tsx` laedt es hinter `import.meta.env.DEV`; im Store-Build fehlt es
 * vollstaendig. Deshalb hier ausnahmsweise feste deutsche Texte statt i18n.
 *
 * Gedacht fuer `tools/test-am-pc/`: Aenderungen am PC schnell ausprobieren,
 * ohne sich Sterne erst erspielen zu muessen.
 */
export function DevPanel(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const app = useAppStore;

  const run = (label: string, action: () => void | Promise<void>): void => {
    void Promise.resolve(action()).then(() => {
      setMessage(label);
    });
  };

  const almostSolve = (): void => {
    const active = app.getState().active;
    if (!active || app.getState().screen !== 'game') {
      setMessage('Erst ein Rätsel öffnen.');
      return;
    }
    const game = useGameStore.getState();
    const solution = active.puzzle.solution;
    const last = solution.reduce((found, count, edge) => (count > 0 ? edge : found), -1);
    solution.forEach((count, edge) => {
      game.setEdge(edge, edge === last ? 0 : count);
    });
    setMessage('Fast gelöst: die letzte Brücke fehlt noch.');
  };

  if (!open) {
    return (
      <div className="fixed top-1/2 left-1 z-50 -translate-y-1/2 opacity-60">
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          Test
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-x-2 top-1/2 z-50 mx-auto max-w-md -translate-y-1/2 rounded-3xl bg-(--skin-dialog) shadow-2xl">
      <Card className="max-h-[80vh] overflow-y-auto py-3">
        <div className="flex items-center justify-between">
          <SectionLabel>Test-Menü (nur am PC)</SectionLabel>
          <Button
            variant="ghost"
            onClick={() => {
              setOpen(false);
            }}
          >
            Schließen
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => {
              run('Alle Designs frei (alle Level 3 Sterne).', () =>
                app.getState().devSetCampaignStars(3),
              );
            }}
          >
            Alles freischalten
          </Button>
          <Button
            onClick={() => {
              run('Alle Kampagnen-Sterne entfernt.', () => app.getState().devSetCampaignStars(0));
            }}
          >
            Sterne auf 0
          </Button>
          <Button onClick={almostSolve}>Rätsel fast lösen</Button>
          <Button
            variant="danger"
            onClick={() => {
              run('Spielstand gelöscht.', () => app.getState().clearProgress());
            }}
          >
            Spielstand löschen
          </Button>
        </div>
        <div className="mt-3">
          <SectionLabel>Ganzes Design anziehen</SectionLabel>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {SKIN_SETS.map((set) => (
            <Button
              key={set.id}
              onClick={() => {
                run(`Design „${set.id}" angezogen.`, async () => {
                  await app.getState().devSetCampaignStars(3);
                  app.getState().equipSkinSet(set.id);
                });
              }}
            >
              {set.id}
            </Button>
          ))}
        </div>
        {message !== '' && <p className="mt-3 text-sm">{message}</p>}
      </Card>
    </div>
  );
}
