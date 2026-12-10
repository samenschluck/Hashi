/**
 * Symbole der Oberflaeche, als kleine SVG-Strichzeichnungen.
 *
 * Selbst gezeichnet statt aus einer Bibliothek: Es sind eine Handvoll Formen,
 * eine Abhaengigkeit dafuer waere mehr Gewicht als Nutzen. Alle Symbole sind
 * fuer Bildschirmleser ausgeblendet (`aria-hidden`) — die Beschriftung des
 * Knopfs daneben sagt, was er tut. So bleiben auch die Namen der Knoepfe
 * unveraendert, auf die sich Tests und das Screenshot-Skript verlassen.
 */

interface IconProps {
  readonly className?: string;
}

function Svg({
  className = 'h-5 w-5',
  children,
  filled = false,
}: IconProps & {
  readonly children: React.ReactNode;
  readonly filled?: boolean;
}): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function PlayIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props} filled>
      <path d="M8 5.2v13.6a1 1 0 0 0 1.52.85l11-6.8a1 1 0 0 0 0-1.7l-11-6.8A1 1 0 0 0 8 5.2Z" />
    </Svg>
  );
}

export function CalendarIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function ChartIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M4 20h16" />
      <rect x="5.5" y="11" width="3" height="6" rx="1" />
      <rect x="10.5" y="6" width="3" height="11" rx="1" />
      <rect x="15.5" y="9" width="3" height="8" rx="1" />
    </Svg>
  );
}

export function BookIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M12 6.5C10 5 7.5 4.5 4 4.8v13.5c3.5-.3 6 .2 8 1.7 2-1.5 4.5-2 8-1.7V4.8c-3.5-.3-6 .2-8 1.7Z" />
      <path d="M12 6.5V20" />
    </Svg>
  );
}

export function GearIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
    </Svg>
  );
}

export function BulbIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z" />
    </Svg>
  );
}

export function UndoIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </Svg>
  );
}

export function RedoIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="m15 14 5-5-5-5" />
      <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
    </Svg>
  );
}

export function ClearIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4.5h6V7" />
    </Svg>
  );
}

export function ChevronLeftIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="m15 18-6-6 6-6" />
    </Svg>
  );
}

export function ChevronRightIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="m9 18 6-6-6-6" />
    </Svg>
  );
}

export function FlameIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M12 21a7 7 0 0 0 7-7c0-3.5-2.2-6.3-4.3-8.3-.4-.4-1.1-.1-1.1.5 0 1.6-.8 3-2.2 3.8C11.2 8 10.6 5.5 9 4c-.4-.4-1.1-.1-1.1.5C7.6 8 5 10 5 14a7 7 0 0 0 7 7Z" />
    </Svg>
  );
}

export function ClockIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

export function InfinityIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M8.5 15.5c-2 0-3.5-1.6-3.5-3.5s1.5-3.5 3.5-3.5c3.5 0 3.5 7 7 7 2 0 3.5-1.6 3.5-3.5S17.5 8.5 15.5 8.5c-3.5 0-3.5 7-7 7Z" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function StarIcon({
  className = 'h-5 w-5',
  filled = true,
}: IconProps & { readonly filled?: boolean }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.8l2.75 5.6 6.15.9-4.45 4.33 1.05 6.12L12 16.87l-5.5 2.88 1.05-6.12L3.1 9.3l6.15-.9L12 2.8Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrophyIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11M12 14v3.5M8.5 20.5h7M9.5 20.5c0-1.7 1.1-3 2.5-3s2.5 1.3 2.5 3" />
    </Svg>
  );
}

export function CapIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9Z" />
      <path d="M6.5 11v4.5c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3V11M21.5 9v5" />
    </Svg>
  );
}

export function ShieldIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M12 3 5 6v5.5c0 4.3 2.9 8 7 9.5 4.1-1.5 7-5.2 7-9.5V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </Svg>
  );
}

export function ExternalIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M14 4h6v6M20 4l-8.5 8.5" />
      <path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
    </Svg>
  );
}

export function PaletteIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.2 0-1 .8-1.7 1.7-1.7H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3Z" />
      <circle cx="7.5" cy="11" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="7" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8" r="1.2" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function LockIcon(props: IconProps): React.JSX.Element {
  return (
    <Svg {...props}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Svg>
  );
}

/**
 * Das Zeichen der App: zwei Inseln mit einer Doppelbruecke, wie im App-Symbol.
 * Im Menue und auf dem Startbildschirm, damit App-Symbol und Oberflaeche
 * sichtbar zusammengehoeren.
 */
export function BrandMark({ className = 'h-16 w-32' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 128 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="brand-island" cx="35%" cy="30%" r="75%">
          <stop offset="0%" style={{ stopColor: 'var(--skin-mark-from)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--skin-mark-to)' }} />
        </radialGradient>
      </defs>
      <rect
        x="40"
        y="24.5"
        width="48"
        height="5"
        rx="2.5"
        style={{ fill: 'var(--skin-mark-line)' }}
      />
      <rect
        x="40"
        y="34.5"
        width="48"
        height="5"
        rx="2.5"
        style={{ fill: 'var(--skin-mark-line)' }}
      />
      <circle cx="30" cy="32" r="22" fill="url(#brand-island)" />
      <circle cx="98" cy="32" r="22" fill="url(#brand-island)" />
      <text
        x="30"
        y="33"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="system-ui, sans-serif"
        fontWeight="800"
        fontSize="24"
        style={{ fill: 'var(--skin-mark-text)' }}
      >
        2
      </text>
      <text
        x="98"
        y="33"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="system-ui, sans-serif"
        fontWeight="800"
        fontSize="24"
        style={{ fill: 'var(--skin-mark-text)' }}
      >
        2
      </text>
    </svg>
  );
}
