// Erzeugt die Vorstellungsgrafik (1024 x 500) für Google Play.
// Nutzt das Nordlicht-Hintergrundbild und einen Ausschnitt aus dem Store-Screenshot
// „designs“. Aufruf: node scripts/feature-graphic.mjs [en|de]
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const lang = process.argv[2] === 'de' ? 'de' : 'en';
const root = resolve(import.meta.dirname, '..');
const dataUrl = (file) =>
  `data:image/png;base64,${readFileSync(resolve(root, file)).toString('base64')}`;

const texts = {
  en: {
    tagline: 'Bridge logic puzzles',
    lines: ['600 puzzles · Daily puzzle · Endless', 'Over 60 designs to unlock'],
  },
  de: {
    tagline: 'Brücken-Logikrätsel',
    lines: ['600 Rätsel · Tagesrätsel · Endlos', 'Über 60 Designs freispielen'],
  },
}[lang];

const background = dataUrl('src/assets/skins/aurora/background.png');
const board = dataUrl(`store/screenshots/${lang}/phone-02-designs.png`);

const html = `<!doctype html><html><head><style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1024px; height: 500px; overflow: hidden; font-family: Inter, sans-serif;
    background: #0b1626; position: relative; }
  .bg { position: absolute; inset: 0; background: url(${background}) center 30% / cover;
    image-rendering: pixelated; filter: brightness(0.75); }
  .shade { position: absolute; inset: 0;
    background: linear-gradient(90deg, rgba(8,15,28,0.92) 0%, rgba(8,15,28,0.7) 48%, rgba(8,15,28,0.15) 100%); }
  .text { position: absolute; left: 72px; top: 0; bottom: 0; display: flex;
    flex-direction: column; justify-content: center; width: 520px; }
  h1 { font-size: 92px; font-weight: 800; color: #f1f5f9; letter-spacing: -2px; line-height: 1; }
  .tag { margin-top: 14px; font-size: 32px; font-weight: 700; color: #5eead4; }
  .line { margin-top: 10px; font-size: 24px; color: #cbd5e1; }
  .line:first-of-type { margin-top: 26px; }
  .card { position: absolute; right: 56px; top: 50%; width: 400px; height: 400px;
    transform: translateY(-50%) rotate(3deg); border-radius: 28px; overflow: hidden;
    border: 2px solid rgba(148,163,184,0.45); box-shadow: 0 24px 60px rgba(0,0,0,0.55);
    background: url(${board}) no-repeat; background-size: 760px auto;
    background-position: -170px -560px; }
</style></head><body>
  <div class="bg"></div><div class="shade"></div>
  <div class="text">
    <h1>Bridgelet</h1>
    <div class="tag">${texts.tagline}</div>
    ${texts.lines.map((l) => `<div class="line">${l}</div>`).join('')}
  </div>
  <div class="card"></div>
</body></html>`;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
const page = await browser.newPage({ viewport: { width: 1024, height: 500 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const out = resolve(root, `store/feature-graphic-${lang}.png`);
await page.screenshot({ path: out });
await browser.close();
console.log(out);
