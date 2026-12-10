import { useAppStore } from '../../state/appStore.ts';
import { BrandMark, CheckIcon } from '../components/Icons.tsx';
import { Card, ScreenFrame } from '../components/Ui.tsx';

/**
 * Spielregeln.
 *
 * Der Text kommt unveraendert aus der Uebersetzung (`rules.body`) und wird nur
 * gegliedert: der erste Absatz als Ziel, die Zeilen mit „•" als Regelliste, der
 * Rest als Hinweis zur Bedienung. So bleibt eine Regelaenderung eine Aenderung
 * an einer Stelle, in beiden Sprachen.
 */
export function RulesScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const back = useAppStore((store) => store.back);

  const { goal, rules, controls } = splitRules(t('rules.body'));

  return (
    <ScreenFrame title={t('rules.title')} onBack={back} backLabel={t('common.back')}>
      <Card className="flex flex-col items-center py-5 text-center">
        <BrandMark className="h-10 w-20" />
        <p className="mt-3 text-base font-semibold text-slate-50">{goal}</p>
      </Card>

      <ul className="mt-4 flex flex-col gap-2">
        {rules.map((rule) => (
          <li
            key={rule}
            className="surface flex items-start gap-3 rounded-2xl px-4 py-3 text-sm leading-relaxed text-slate-200"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-400/15 text-sky-300">
              <CheckIcon className="h-3.5 w-3.5" />
            </span>
            <span>{rule}</span>
          </li>
        ))}
      </ul>

      {controls ? (
        <p className="mt-4 rounded-2xl bg-sky-400/8 px-4 py-3 text-sm leading-relaxed text-sky-100 ring-1 ring-sky-300/20">
          {controls}
        </p>
      ) : null}
    </ScreenFrame>
  );
}

function splitRules(body: string): { goal: string; rules: string[]; controls: string } {
  const lines = body.split('\n').map((line) => line.trim());
  const rules = lines.filter((line) => line.startsWith('•')).map((line) => line.slice(1).trim());
  const prose = lines.filter((line) => line !== '' && !line.startsWith('•'));
  return {
    goal: prose[0] ?? '',
    rules,
    controls: prose.slice(1).join(' '),
  };
}
