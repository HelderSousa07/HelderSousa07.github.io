// Gera public/og.png (1200×630) no visual do hero da home: nome grande, foto recortada e a faixa de resultados.
// Uso: npm run build && npx astro preview (em outro terminal) && node scripts/gerar-og.mjs
import { chromium } from '@playwright/test';

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
await p.goto('http://localhost:4321/');
await p.evaluate(() => {
  const foto = document.querySelector('img.retrato').currentSrc;
  document.body.innerHTML = `
    <div style="position:relative;width:1200px;height:630px;overflow:hidden;color:#fff;
                background:radial-gradient(ellipse 50% 75% at 72% 58%, #8a8c8f 0%, #6c6d6f 45%, #4d4d4c 100%)">
      <p style="position:absolute;z-index:1;left:56px;top:40px;margin:0;font-weight:700;font-size:150px;line-height:.86;letter-spacing:-0.055em;color:#f4f4f2;white-space:nowrap">Helder Sousa</p>
      <img src="${foto}" style="position:absolute;z-index:2;right:40px;bottom:52px;height:470px;width:auto;max-width:none;
           -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 9%);mask-image:linear-gradient(90deg,transparent 0,#000 9%)">
      <div style="position:absolute;z-index:3;left:56px;top:250px;max-width:520px">
        <p style="margin:0;font-family:var(--fonte-mono);font-size:22px;font-weight:500">QA Engineer · AI QA · Manaus</p>
        <p style="margin:18px 0 0;font-size:36px;font-weight:300;line-height:1.25;letter-spacing:-0.01em">Testo IA e uso IA para testar.</p>
        <p style="margin:26px 0 0;font-size:22px;opacity:.9">heldersousa07.github.io</p>
      </div>
      <div style="position:absolute;z-index:3;left:0;right:0;bottom:0;height:52px;display:flex;align-items:center;gap:36px;padding:0 56px;
                  background:#161617;font-family:var(--fonte-mono);font-size:19px;color:#e8e8e6">
        <span style="color:#7fd1a3">✓ cenários da sprint: 3–4 dias → 1 dia</span>
        <span style="color:#ff9a85">✕ VLM: 90% &lt; gate 94%, rejeitado</span>
      </div>
    </div>`;
});
await p.waitForLoadState('networkidle');
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'public/og.png' });
await b.close();
