// Gera os PDFs do currículo a partir de cv/pt.html e cv/en.html (Chromium do Playwright, fonte Calibri).
// Uso: node scripts/gerar-cv.mjs [pasta-de-saida]   (padrão: public/cv)
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const saida = process.argv[2] ?? 'public/cv';
const b = await chromium.launch();
const p = await b.newPage();
for (const lang of ['pt', 'en']) {
  await p.goto(pathToFileURL(resolve(`cv/${lang}.html`)).href);
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: `${saida}/helder-sousa-cv-${lang}.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true });
  await p.emulateMedia({ media: 'print' });
  await p.setViewportSize({ width: 672, height: 1000 }); // largura útil da página (7in) para a prévia quebrar as linhas como o PDF
  await p.screenshot({ path: `docs/screenshots/cv-previa-${lang}.png`, fullPage: true }); // fora do public/, só para conferência
  await p.emulateMedia({ media: 'screen' });
}
await b.close();
