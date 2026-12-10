import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronLeftIcon, ExternalIcon, StarIcon } from './Icons.tsx';

/**
 * Kleine gemeinsame Bausteine der Oberflaeche.
 *
 * Alle Bedienelemente sind mindestens 48 dp hoch (`min-h-12`) — das ist die
 * Android-Vorgabe und der Grund, warum hier nirgends kleinere Knoepfe stehen.
 *
 * Farben stehen nur hier und in `styles/index.css`: Die Bildschirme setzen die
 * Bausteine zusammen, faerben aber nicht selbst. Das haelt das Aussehen
 * einheitlich — und macht die geplanten Skins (siehe ROADMAP.md) zu einer
 * Frage weniger Stellen.
 */

export interface ButtonProps {
  readonly children: ReactNode;
  readonly onClick: () => void;
  readonly variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  readonly disabled?: boolean;
  readonly full?: boolean;
  /** Symbol vor der Beschriftung. */
  readonly icon?: ReactNode;
  /** Groesser und kraeftiger, fuer die eine Hauptaktion eines Bildschirms. */
  readonly large?: boolean;
}

const VARIANTS: Readonly<Record<NonNullable<ButtonProps['variant']>, string>> = {
  primary: 'accent-fill font-semibold',
  secondary: 'surface text-slate-100 active:bg-white/10',
  ghost: 'bg-transparent text-slate-300 active:bg-white/5',
  danger: 'bg-transparent text-rose-300 active:bg-rose-500/10',
};

export function Button({
  children,
  onClick,
  variant = 'secondary',
  disabled = false,
  full = false,
  icon,
  large = false,
}: ButtonProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-w-0 items-center justify-center gap-2.5 rounded-2xl px-4 font-medium transition-[transform,background-color,opacity] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${
        large ? 'min-h-14 text-base' : 'min-h-12 text-sm'
      } ${VARIANTS[variant]} ${full ? 'w-full' : ''}`}
    >
      {icon}
      {children}
    </button>
  );
}

/**
 * Knopf, der eine Seite ausserhalb der App oeffnet.
 *
 * Bewusst ein echter Link statt `window.open`: Die Capacitor-WebView faengt
 * jede Navigation auf eine fremde Adresse ab und reicht sie an Android weiter —
 * eine Webseite landet im Browser, ein Play-Store-Link in der Play-Store-App.
 * Das braucht kein zusaetzliches Plugin.
 */
export function LinkButton({
  href,
  children,
  icon,
}: {
  readonly href: string;
  readonly children: ReactNode;
  readonly icon?: ReactNode;
}): React.JSX.Element {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-12 w-full items-center gap-3 rounded-xl px-1 text-sm text-slate-100 active:bg-white/5"
    >
      {icon ? <span className="text-sky-300">{icon}</span> : null}
      <span className="flex-1">{children}</span>
      <ExternalIcon className="h-4 w-4 text-slate-500" />
    </a>
  );
}

/** Runder Knopf nur mit Symbol, z. B. „Zurueck". Die Beschriftung steht im aria-label. */
export function IconButton({
  label,
  onClick,
  children,
}: {
  readonly label: string;
  readonly onClick: () => void;
  readonly children: ReactNode;
}): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="surface flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-slate-200 transition-transform duration-150 active:scale-95"
    >
      {children}
    </button>
  );
}

export interface ScreenFrameProps {
  readonly title: string;
  readonly onBack?: () => void;
  readonly backLabel?: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  /** Fester Bereich zwischen Kopfzeile und scrollbarem Inhalt. */
  readonly top?: ReactNode;
}

/** Grundgeruest aller Menuebildschirme: Kopfzeile, scrollbarer Inhalt, Fussbereich. */
export function ScreenFrame({
  title,
  onBack,
  backLabel = 'Zurück',
  children,
  footer,
  top,
}: ScreenFrameProps): React.JSX.Element {
  return (
    <div className="screen-column animate-screen-in flex h-full flex-col">
      <header className="flex items-center gap-3 px-4 pt-3 pb-2">
        {onBack ? (
          <IconButton label={backLabel} onClick={onBack}>
            <ChevronLeftIcon className="h-6 w-6" />
          </IconButton>
        ) : null}
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      </header>
      {top ? <div className="shrink-0 px-4 pt-1">{top}</div> : null}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-6">{children}</div>
      {footer ? <div className="px-4 pb-3">{footer}</div> : null}
    </div>
  );
}

/** Abgesetzte Flaeche fuer zusammengehoerige Zeilen oder Werte. */
export function Card({
  children,
  className = '',
}: {
  readonly children: ReactNode;
  readonly className?: string;
}): React.JSX.Element {
  return <section className={`surface rounded-3xl px-4 ${className}`}>{children}</section>;
}

/** Kleine Ueberschrift ueber einer Karte. */
export function SectionLabel({ children }: { readonly children: ReactNode }): React.JSX.Element {
  return (
    <h3 className="mt-6 mb-2 px-1 text-xs font-semibold tracking-[0.12em] text-slate-400 uppercase first:mt-0">
      {children}
    </h3>
  );
}

export interface ToggleProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (value: boolean) => void;
  readonly description?: string;
}

export function Toggle({ label, checked, onChange, description }: ToggleProps): React.JSX.Element {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-2.5">
      <span className="flex flex-col gap-0.5">
        <span className="text-sm text-slate-100">{label}</span>
        {description ? (
          <span className="text-xs leading-snug text-slate-400">{description}</span>
        ) : null}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
        className="h-7 w-12 shrink-0 appearance-none rounded-full bg-white/12 transition-colors before:block before:h-6 before:w-6 before:translate-x-0.5 before:translate-y-0.5 before:rounded-full before:bg-slate-200 before:shadow-md before:transition-transform checked:bg-sky-500 checked:before:translate-x-5.5 checked:before:bg-white"
      />
    </label>
  );
}

export interface DialogProps {
  readonly title: string;
  readonly children: ReactNode;
  readonly actions: ReactNode;
  readonly onDismiss: () => void;
  /** Symbol ueber der Ueberschrift. */
  readonly icon?: ReactNode;
}

/**
 * Dialog ueber dem ganzen Bildschirm.
 *
 * `fixed` statt `absolute`: Steht der Dialog in einem scrollbaren Bildschirm wie
 * dem Hauptmenue, haengt `absolute` sich an dessen Inhalt und rutscht mit — der
 * Dialog sass dann halb unten und das Menue schaute oben heraus.
 */
export function Dialog({
  title,
  children,
  actions,
  onDismiss,
  icon,
}: DialogProps): React.JSX.Element {
  return (
    <div
      className="animate-fade-in fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 px-6"
      role="dialog"
      aria-modal="true"
      onClick={onDismiss}
    >
      <div
        className="animate-screen-in w-full max-w-sm rounded-[1.75rem] bg-(--skin-dialog) p-6 text-center shadow-2xl ring-1 ring-white/10"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        {icon ? (
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/12 text-amber-300">
            {icon}
          </div>
        ) : null}
        <h3 className="text-xl font-bold tracking-tight">{title}</h3>
        <div className="mt-2 text-sm leading-relaxed text-slate-300">{children}</div>
        <div className="mt-6 flex flex-col gap-2">{actions}</div>
      </div>
    </div>
  );
}

/** Kurze Rueckmeldung am oberen Rand, verschwindet von selbst. */
export function Notice({ message }: { readonly message: string }): React.JSX.Element {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-3 z-30 flex justify-center px-4">
      <span className="animate-screen-in rounded-full bg-(--skin-notice) px-4 py-2.5 text-center text-sm font-medium text-slate-100 shadow-xl ring-1 ring-white/10">
        {message}
      </span>
    </div>
  );
}

interface StarsProps {
  readonly earned: number;
  /** Kantenlaenge als Tailwind-Klassen, z. B. `h-10 w-10`. */
  readonly size?: string;
  readonly label: string;
  /** Sterne nacheinander aufploppen lassen (Ergebnisbildschirm). */
  readonly animated?: boolean;
}

/**
 * Sternebewertung.
 *
 * Bewusst mit ausgeschriebenem `aria-label`: Ein Bildschirmleser soll „2 von 3
 * Sternen" vorlesen und nicht dreimal „Stern". Die Sterne selbst sind fuer ihn
 * ausgeblendet.
 */
export function Stars({
  earned,
  size = 'h-6 w-6',
  label,
  animated = false,
}: StarsProps): React.JSX.Element {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={label}>
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className={animated ? 'animate-pop-in' : undefined}
          style={animated ? { animationDelay: `${String(120 + index * 140)}ms` } : undefined}
        >
          <StarIcon
            filled={index < earned}
            className={`${size} ${
              index < earned
                ? 'text-amber-300 drop-shadow-[0_0_10px_rgb(251_191_36_/_0.45)]'
                : 'text-slate-600'
            }`}
          />
        </span>
      ))}
    </span>
  );
}

/** Knopf der Werkzeugleiste unter dem Spielfeld: Symbol ueber kurzer Beschriftung. */
export function ToolButton({
  icon,
  label,
  onClick,
  disabled = false,
  badge,
  accent = false,
}: {
  readonly icon: React.ReactNode;
  readonly label: string;
  readonly onClick: () => void;
  readonly disabled?: boolean;
  /** Kleine Zahl am Symbol, z. B. verbleibende Tipps. */
  readonly badge?: number;
  readonly accent?: boolean;
}): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-xs font-semibold transition-[transform,opacity] duration-150 active:scale-95 disabled:opacity-35 ${
        accent
          ? 'bg-amber-400/12 text-amber-200 ring-1 ring-amber-300/25'
          : 'surface text-slate-200'
      }`}
    >
      <span className="relative">
        {icon}
        {badge !== undefined ? (
          <span className="absolute -top-2 -right-3 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-amber-300 px-1 text-[0.65rem] leading-none font-bold text-amber-950">
            {badge}
          </span>
        ) : null}
      </span>
      <span className="max-w-full truncate">{label}</span>
    </button>
  );
}

/**
 * Reiterzeile, die bei Platzmangel seitlich scrollt statt umzubrechen.
 *
 * Am Handy wischt man. Am PC (Testversion, Tablets mit Maus) dreht das
 * Mausrad die Zeile seitwaerts, und sie laesst sich mit gedrueckter Maustaste
 * ziehen. Der gewaehlte Reiter rueckt immer ganz ins Bild, und weiche Kanten
 * zeigen, dass es daneben weitergeht.
 */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  readonly items: readonly { readonly id: T; readonly label: string; readonly badge?: string }[];
  readonly value: T;
  readonly onChange: (id: T) => void;
  readonly label: string;
}): React.JSX.Element {
  const row = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  useEffect(() => {
    const selected = row.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    selected?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [value]);

  return (
    <div
      ref={row}
      role="tablist"
      aria-label={label}
      onWheel={(event) => {
        const element = row.current;
        if (element && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          element.scrollLeft += event.deltaY;
        }
      }}
      onPointerDown={(event) => {
        if (event.pointerType === 'mouse' && row.current) {
          drag.current = { x: event.clientX, left: row.current.scrollLeft, moved: false };
        }
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || !row.current || (event.buttons & 1) === 0) {
          return;
        }
        const distance = event.clientX - start.x;
        if (Math.abs(distance) > 4) {
          start.moved = true;
        }
        row.current.scrollLeft = start.left - distance;
      }}
      onPointerUp={() => {
        // Nach einem Ziehen den Klick am Ende nicht als Reiterwahl werten.
        window.setTimeout(() => {
          drag.current = null;
        }, 0);
      }}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-2rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === value}
          onClick={() => {
            if (drag.current?.moved === true) {
              return;
            }
            onChange(item.id);
          }}
          className={`min-h-12 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
            item.id === value ? 'accent-fill' : 'surface text-slate-300 active:bg-white/10'
          }`}
        >
          <span className="flex items-center gap-1.5">
            {item.label}
            {item.badge !== undefined ? (
              <NewDot label={item.badge} onAccent={item.id === value} />
            ) : null}
          </span>
        </button>
      ))}
    </div>
  );
}

/** Schmaler Fortschrittsbalken, z. B. fuer Sterne bis zur naechsten Freischaltung. */
export function ProgressBar({ value }: { readonly value: number }): React.JSX.Element {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <span
        className="block h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-400"
        style={{ width: `${String(percent)}%` }}
      />
    </span>
  );
}

/**
 * Kleiner leuchtender Punkt fuer etwas Neues, etwa ein frisch freigeschaltetes
 * Design. `label` steht fuer Bildschirmleser dabei.
 */
export function NewDot({
  label,
  onAccent = false,
}: {
  readonly label: string;
  /** Auf einer Akzentflaeche (gewaehlter Reiter) dunkel statt hell. */
  readonly onAccent?: boolean;
}): React.JSX.Element {
  return (
    <span className="relative inline-flex h-2.5 w-2.5 shrink-0">
      <span
        aria-hidden="true"
        className={`block h-2.5 w-2.5 rounded-full ${
          onAccent
            ? 'bg-(--skin-on-accent)'
            : 'bg-sky-300 shadow-[0_0_6px_1px_var(--skin-accent-shadow)] ring-2 ring-slate-950/60'
        }`}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Schild „Neu" an einem frisch freigeschalteten Design. */
export function NewBadge({ label }: { readonly label: string }): React.JSX.Element {
  return (
    <span className="accent-fill shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-bold tracking-wide uppercase">
      {label}
    </span>
  );
}
