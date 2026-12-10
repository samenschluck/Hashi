/**
 * Hat der Spieler in Android „Animationen entfernen" eingeschaltet?
 * Dann entfallen die Loesungs-Animationen und das Ergebnis kommt sofort.
 */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
