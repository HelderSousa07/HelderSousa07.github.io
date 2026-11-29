import { test, expect } from '@playwright/test';

const linhasVisiveis = (page: import('@playwright/test').Page) => page.locator('.lista li:visible');

test('filtro por tipo filtra a lista e grava na URL', async ({ page }) => {
  await page.goto('/conteudo/');
  const total = await linhasVisiveis(page).count();
  expect(total).toBeGreaterThan(1);
  await page.getByRole('button', { name: 'Prompts', exact: true }).click();
  await expect(page).toHaveURL(/\?tipo=prompt$/);
  await expect(page.getByRole('button', { name: 'Prompts', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(linhasVisiveis(page)).toHaveCount(1);
  await expect(linhasVisiveis(page).first()).toHaveAttribute('data-tipo', 'prompt');
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
  await expect(page).toHaveURL(/\/conteudo\/$/);
  await expect(linhasVisiveis(page)).toHaveCount(total);
});

test('filtro por tema combina com tipo', async ({ page }) => {
  await page.goto('/conteudo/?tema=llm');
  await expect(page.getByRole('button', { name: 'llm', exact: true })).toHaveAttribute('aria-pressed', 'true');
  for (const li of await linhasVisiveis(page).all()) {
    expect((await li.getAttribute('data-temas'))!.split('|')).toContain('llm');
  }
});

test('URL já filtrada abre filtrada; valor inválido cai em Todos', async ({ page }) => {
  await page.goto('/conteudo/?tipo=reel');
  await expect(linhasVisiveis(page)).toHaveCount(1);
  await page.goto('/conteudo/?tipo=xyz');
  await expect(page.getByRole('button', { name: 'Todos', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(await linhasVisiveis(page).count()).toBeGreaterThan(1);
});

test('filtro sem resultado mostra mensagem', async ({ page }) => {
  await page.goto('/conteudo/?tipo=reel&tema=rag');
  await expect(linhasVisiveis(page)).toHaveCount(0);
  await expect(page.getByText('Nada por aqui ainda.')).toBeVisible();
});

test('Copiar coloca o prompt inteiro na área de transferência', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/conteudo/prompt-cenarios-de-teste/');
  const esperado = (await page.locator('pre.prompt').textContent())!;
  await page.getByRole('button', { name: /copiar/i }).first().click();
  await expect(page.getByRole('button', { name: /copiado/i }).first()).toBeVisible();
  // a área de transferência do Windows devolve \r\n
  const copiado = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
  expect(copiado).toBe(esperado);
  expect(copiado).toContain('Você é um analista de QA sênior.');
  expect(copiado).toContain('{{cole aqui}}');
});

test('Copiar sem permissão avisa em vez de falhar calado', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('negado')) } });
  });
  await page.goto('/conteudo/prompt-cenarios-de-teste/');
  await page.getByRole('button', { name: /copiar/i }).first().click();
  await expect(page.getByText('Não foi possível copiar').first()).toBeVisible();
});

test('reel: capa com link para o Instagram, sem iframe nem script do Instagram', async ({ page }) => {
  const externos: string[] = [];
  page.on('request', (r) => { if (r.url().includes('instagram')) externos.push(r.url()); });
  await page.goto('/conteudo/reel-llm-as-judge/');
  const link = page.locator('a.capa');
  await expect(link).toHaveAttribute('href', /instagram\.com/);
  await expect(link.locator('img')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(externos).toEqual([]);
});

test('/en/content avisa que o conteúdo é em português e linka para as páginas PT', async ({ page }) => {
  await page.goto('/en/content/');
  await expect(page.getByText('Content in Portuguese')).toBeVisible();
  await expect(page.locator('.lista a[href="/conteudo/prompt-cenarios-de-teste/"]')).toHaveCount(1);
});

test('Comece aqui: 3 passos na ordem; o primeiro é o artigo do agente', async ({ page }) => {
  await page.goto('/');
  const passos = page.locator('#comece ol > li');
  await expect(passos).toHaveCount(3);
  await expect(passos.nth(0).getByRole('link')).toHaveAttribute('href', '/conteudo/como-construi-o-agente-de-casos-de-teste/');
  await expect(passos.nth(0)).toContainText('6 min');
  await expect(passos.nth(1)).toContainText('cenários');
  await expect(passos.nth(2)).toContainText('golden dataset');
  await page.goto('/en/');
  await expect(page.locator('#start ol > li').first().getByRole('link')).toHaveAttribute('href', '/en/content/como-construi-o-agente-de-casos-de-teste/');
});

test('Conteúdo: só publicados, mais novo primeiro, com data', async ({ page }) => {
  await page.goto('/');
  const itens = page.locator('#conteudo li');
  expect(await itens.count()).toBeGreaterThan(0);
  const datas = await itens.locator('time').evaluateAll((ts) => ts.map((t) => t.getAttribute('datetime')!));
  expect([...datas].sort().reverse()).toEqual(datas);
  await expect(page.locator('#conteudo').getByRole('button', { name: 'Todos' })).toHaveCount(0);
});

test('home não linka rascunho', async ({ page, request }) => {
  for (const home of ['/', '/en/']) {
    await page.goto(home);
    const hrefs = await page.locator('main a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    for (const href of new Set(hrefs.map((h) => h.split('#')[0]).filter((h) => h && !h.endsWith('.pdf')))) {
      expect(await (await request.get(href)).text(), href).not.toContain('noindex');
    }
  }
});
