import { useState } from 'react';
import { dayKey, currentStreak, effectiveNow } from '../../core/progression.ts';
import { useAppStore } from '../../state/appStore.ts';
import { CalendarIcon, CheckIcon, FlameIcon, TrophyIcon } from '../components/Icons.tsx';
import { Button, ScreenFrame } from '../components/Ui.tsx';
import { formatDay } from '../format.ts';

/**
 * Tagesraetsel mit Kalenderansicht des laufenden Monats.
 * Der Seed haengt nur am Datum — jeder Spieler bekommt dasselbe Raetsel.
 */
export function DailyScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const back = useAppStore((store) => store.back);
  const save = useAppStore((store) => store.save);
  const busy = useAppStore((store) => store.busy);
  const locale = save.settings.locale;

  // Der Zeitpunkt wird einmal beim Aufbau des Bildschirms festgehalten. Waehrend
  // des Renderns die Uhr zu lesen waere unrein und koennte bei einem
  // Neuzeichnen ploetzlich einen anderen Tag anzeigen.
  const [now] = useState(() => Date.now());
  const today = dayKey(effectiveNow(save, now));
  const solvedToday = save.daily.solvedDays.includes(today);
  const streak = currentStreak(save, now);

  const days = monthDays(today);

  const leading = mondayOffset(today);
  const weekdays = weekdayLabels(locale);

  return (
    <ScreenFrame title={t('daily.title')} onBack={back} backLabel={t('common.back')}>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-orange-400/10 px-4 py-3 ring-1 ring-orange-300/20">
          <p className="flex items-center gap-1.5 text-xs font-medium text-orange-200/80">
            <FlameIcon className="h-4 w-4 text-orange-300" />
            <span>{t('daily.streak', { count: streak })}</span>
          </p>
        </div>
        <div className="surface rounded-2xl px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <TrophyIcon className="h-4 w-4 text-slate-300" />
            <span>{t('daily.longestStreak', { count: save.daily.longestStreak })}</span>
          </p>
        </div>
      </div>

      <section className="surface mt-4 rounded-3xl p-4">
        <p className="mb-3 text-sm font-semibold text-slate-100">{formatDay(today, locale)}</p>
        <div className="grid grid-cols-7 gap-1.5">
          {weekdays.map((name, index) => (
            <span
              key={index}
              className="pb-1 text-center text-[0.65rem] font-semibold tracking-wide text-slate-500 uppercase"
              aria-hidden="true"
            >
              {name}
            </span>
          ))}
          {Array.from({ length: leading }, (_, index) => (
            <span key={`pad-${String(index)}`} aria-hidden="true" />
          ))}
          {days.map((day) => {
            const solved = save.daily.solvedDays.includes(day.key);
            const isToday = day.key === today;
            return (
              <div
                key={day.key}
                className={`flex aspect-square items-center justify-center rounded-xl text-xs font-semibold ${
                  solved
                    ? 'bg-emerald-400/18 text-emerald-100 ring-1 ring-emerald-300/30'
                    : isToday
                      ? 'bg-sky-400/15 text-white ring-2 ring-sky-400'
                      : 'text-slate-400'
                } ${solved && isToday ? 'ring-2 ring-sky-400' : ''}`}
              >
                {day.number}
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-6">
        <Button
          variant="primary"
          full
          large
          disabled={busy}
          icon={<CalendarIcon className="h-5 w-5" />}
          onClick={() => {
            void useAppStore.getState().startDaily();
          }}
        >
          {solvedToday ? t('result.replay') : t('daily.play')}
        </Button>
        {solvedToday ? (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-sm font-medium text-emerald-300">
            <CheckIcon className="h-4 w-4" />
            {t('daily.solvedToday')}
          </p>
        ) : null}
      </div>
    </ScreenFrame>
  );
}

/**
 * Leere Felder vor dem Monatsersten, damit jeder Tag unter seinem Wochentag
 * steht. Die Woche beginnt am Montag.
 */
function mondayOffset(day: string): number {
  const [year, month] = day.split('-').map((part) => Number.parseInt(part, 10));
  const first = new Date(year ?? 1970, (month ?? 1) - 1, 1).getDay();
  return (first + 6) % 7;
}

/** Abgekuerzte Wochentage Montag bis Sonntag in der App-Sprache. */
function weekdayLabels(locale: string): string[] {
  const format = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });
  // 5. Januar 2026 war ein Montag.
  return Array.from({ length: 7 }, (_, index) => format.format(new Date(2026, 0, 5 + index)));
}

/** Alle Tage des Monats, zu dem der uebergebene Tag gehoert. */
function monthDays(day: string): { key: string; number: number }[] {
  const [year, month] = day.split('-').map((part) => Number.parseInt(part, 10));
  const safeYear = year ?? 1970;
  const safeMonth = month ?? 1;
  const count = new Date(safeYear, safeMonth, 0).getDate();

  return Array.from({ length: count }, (_, index) => ({
    key: `${String(safeYear)}-${String(safeMonth).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}`,
    number: index + 1,
  }));
}
