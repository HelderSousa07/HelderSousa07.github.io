import { test, expect } from '@playwright/test';
import { ROTAS } from './rotas';

const COM_PAR = ['/', '/en/', '/projetos/', '/en/projects/', '/conteudo/', '/en/content/'];

test('cada rota tem title, description e og únicos', async ({ page }) => {
  const titulos = new Set<string>();
  const descricoes = new Set<string>();
  for (const rota of ROTAS.filter((r) => r !== '/404')) {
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

test('/rss.xml é um feed válido com os itens de conteúdo', async ({ page, request }) => {
  const r = await request.get('/rss.xml');
  expect(r.status()).toBe(200);
  const xml = await r.text();
  await page.goto('/');
  const itens = await page.evaluate((x) => {
    const doc = new DOMParser().parseFromString(x, 'application/xml');
    if (doc.querySelector('parsererror')) return null;
    return [...doc.querySelectorAll('item > link')].map((l) => new URL(l.textContent!).pathname);
  }, xml);
  expect(itens).not.toBeNull();
  expect(itens).toEqual(expect.arrayContaining(['/conteudo/prompt-cenarios-de-teste/', '/conteudo/guia-golden-dataset/', '/conteudo/reel-llm-as-judge/']));
  await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute('href', /\/rss\.xml$/);
});

test('/sitemap-index.xml existe', async ({ request }) => {
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
});

test('/llms.txt descreve o site e lista projetos e conteúdos', async ({ request }) => {
  const r = await request.get('/llms.txt');
  expect(r.status()).toBe(200);
  const txt = await r.text();
  expect(txt.startsWith('# Helder Sousa')).toBe(true);
  for (const caminho of ['/projetos/agente-casos-de-teste/', '/conteudo/prompt-cenarios-de-teste/', '/conteudo/guia-golden-dataset/', '/conteudo/reel-llm-as-judge/']) {
    expect(txt).toContain(`https://heldersousa07.github.io${caminho}`);
  }
});
