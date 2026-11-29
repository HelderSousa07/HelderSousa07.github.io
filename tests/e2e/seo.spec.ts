import { test, expect } from '@playwright/test';
import { ROTAS } from './rotas';

const COM_PAR = ['/', '/en/', '/projetos/', '/en/projects/', '/conteudo/', '/en/content/'];

test('cada rota tem title, description e og únicos', async ({ page }) => {
  const titulos = new Set<string>();
  const descricoes = new Set<string>();
  for (const rota of ROTAS.filter((r) => r !== '/404/')) {
    await page.goto(rota);
    const titulo = await page.title();
    const descricao = await page.locator('meta[name="description"]').getAttribute('content');
    expect(titulo, rota).toBeTruthy();
    expect(descricao, rota).toBeTruthy();
    expect(titulos.has(titulo), `título repetido em ${rota}`).toBe(false);
    expect(descricoes.has(descricao!), `descrição repetida em ${rota}`).toBe(false);
    titulos.add(titulo);
    descricoes.add(descricao!);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', titulo);
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    const resposta = await page.request.get(new URL(og!).pathname);
    expect(resposta.status(), `og:image de ${rota}`).toBe(200);
    expect(resposta.headers()['content-type']).toBe('image/png');
  }
});

test('páginas com par têm hreflang pt-BR, en e x-default', async ({ page }) => {
  for (const rota of COM_PAR) {
    await page.goto(rota);
    for (const lang of ['pt-BR', 'en', 'x-default']) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`), `${rota} ${lang}`).toHaveCount(1);
    }
  }
});

// Rascunhos não podem sair em feed, sitemap ou llms.txt; o projeto publicado precisa sair.
const RASCUNHOS = ['/conteudo/prompt-cenarios-de-teste/', '/conteudo/guia-golden-dataset/', '/conteudo/reel-llm-as-judge/'];
const PUBLICADOS = ['/projetos/agente-casos-de-teste/', '/en/projects/agente-casos-de-teste/', '/conteudo/como-construi-o-agente-de-casos-de-teste/', '/en/content/como-construi-o-agente-de-casos-de-teste/'];

test('/rss.xml é um feed válido, sem rascunhos', async ({ page, request }) => {
  const r = await request.get('/rss.xml');
  expect(r.status()).toBe(200);
  const xml = await r.text();
  await page.goto('/');
  const links = await page.evaluate((x) => {
    const doc = new DOMParser().parseFromString(x, 'application/xml');
    if (doc.querySelector('parsererror') || !doc.querySelector('rss > channel > title')) return null;
    return [...doc.querySelectorAll('item > link')].map((l) => new URL(l.textContent!).pathname);
  }, xml);
  expect(links).not.toBeNull();
  for (const r of RASCUNHOS) expect(links).not.toContain(r);
  await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute('href', /\/rss\.xml$/);
});

test('sitemap tem as páginas principais e nenhum rascunho', async ({ request }) => {
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  const xml = await (await request.get('/sitemap-0.xml')).text();
  for (const p of ['/', '/en/', '/projetos/', '/conteudo/']) expect(xml).toContain(`<loc>https://heldersousa07.github.io${p}</loc>`);
  for (const r of RASCUNHOS) expect(xml).not.toContain(`https://heldersousa07.github.io${r}<`);
  for (const p of PUBLICADOS) expect(xml).toContain(`https://heldersousa07.github.io${p}<`);
});

test('/llms.txt descreve o site e não lista rascunhos', async ({ request }) => {
  const r = await request.get('/llms.txt');
  expect(r.status()).toBe(200);
  const txt = await r.text();
  expect(txt.startsWith('# Helder Sousa')).toBe(true);
  for (const p of RASCUNHOS) expect(txt).not.toContain(p);
  expect(txt).toContain(PUBLICADOS[0]); // llms.txt só lista a versão PT
});

test('página de rascunho tem noindex; página publicada não', async ({ page }) => {
  await page.goto('/conteudo/guia-golden-dataset/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  for (const p of ['/', ...PUBLICADOS]) {
    await page.goto(p);
    await expect(page.locator('meta[name="robots"]'), p).toHaveCount(0);
  }
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('nenhuma página, feed ou llms.txt chama o Helder de QA Lead', async ({ page, request }) => {
  for (const rota of ROTAS) {
    await page.goto(rota);
    expect((await page.content()).toLowerCase(), rota).not.toMatch(/qa lead|líder de qa|lidero/);
  }
  for (const rota of ['/rss.xml', '/llms.txt']) {
    expect((await (await request.get(rota)).text()).toLowerCase(), rota).not.toContain('qa lead');
  }
});
