// Gera public/og.png (1200×630) a partir da home, com as fontes e cores do site.
// Uso: npm run build && npx astro preview (em outro terminal) && node scripts/gerar-og.mjs
import { chromium } from '@playwright/test';

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto('http://localhost:4321/');
await p.evaluate(() => {
  const foto = document.querySelector('.foto').currentSrc;
  document.body.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 470px;height:630px;background:var(--papel)">
      <div style="padding:64px 56px 56px 72px;display:flex;flex-direction:column;border-right:1px solid var(--linha)">
        <p style="margin:0;font-size:26px;font-weight:500">Helder Sousa<span style="color:var(--floresta)">.</span></p>
        <h1 style="margin:auto 0 0;font-size:112px;font-weight:300;letter-spacing:-0.045em;line-height:1">Testo IA.</h1>
        <p style="margin:24px 0 0;font-family:var(--fonte-mono);font-size:36px;color:var(--floresta)"><span style="color:var(--cinza-3)">$</span> e uso IA para testar</p>
        <p style="margin:40px 0 0;font-size:24px;color:var(--cinza-2)">QA Lead · Manaus · heldersousa07.github.io</p>
      </div>
      <div style="padding:56px"><img src="${foto}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--raio)"></div>
    </div>`;
});
await p.waitForLoadState('networkidle');
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'public/og.png' });
await b.close();
