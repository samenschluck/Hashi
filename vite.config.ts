import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Basis-Konfiguration fuer Web-Build und Unit-Tests.
// Der Android-Build nimmt exakt dieses Ergebnis aus `dist/` (siehe capacitor.config.ts).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Das Testprogramm (tools/test-am-pc) legt sein Edge-Profil in den Projektordner.
    // Edge schreibt dort laufend Dateien; beobachtet, laedt jede davon die Seite neu.
    watch: { ignored: ['**/.browser-*/**'] },
  },
  build: {
    // Capacitor laedt die App ueber file:// bzw. den lokalen Scheme -> relative Pfade.
    target: 'es2022',
    outDir: 'dist',
    sourcemap: true,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    // Performance-Messungen laufen separat ueber vitest.perf.config.ts
    exclude: ['**/node_modules/**', '**/dist/**', 'src/**/*.perf.test.ts'],
  },
});
