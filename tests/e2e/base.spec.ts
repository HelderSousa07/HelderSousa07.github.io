import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ROTAS } from './rotas';

test('cabeçalho: marca, navegação, CV na língua da página, tema e idioma', async ({ page }) => {
  for (const [url, nav, cv] of [
    ['/', [['A prova', '/#prova'], ['Casos', '/#casos'], ['Comece aqui', '/#comece'], ['Estudos', '/estudos/']], '/cv/helder-sousa-cv-pt.pdf'],
    ['/en/', [['Proof', '/en/#proof'], ['Cases', '/en/#cases'], ['Start here', '/en/#start'], ['Studies', '/en/studies/']], '/cv/helder-sousa-cv-en.pdf'],
  ] as const) {
    await page.goto(url);
    const h = page.getByRole('banner');
    await expect(h.getByRole('link', { name: 'Helder Sousa' })).toBeVisible();
    for (const [nome, href] of nav) await expect(h.getByRole('link', { name: nome, exact: true })).toHaveAttribute('href', href);
    await expect(h.getByRole('link', { name: /CV/ })).toHaveAttribute('href', cv);
  }
});

test('alternador de idioma vai e volta', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await page.getByRole('link', { name: 'en', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('link', { name: 'pt', exact: true }).click();
  await expect(page).toHaveURL(/localhost:4321\/$/);
});

test('rota inexistente mostra a 404 com link para a home', async ({ page }) => {
  const resp = await page.goto('/nao-existe/');
  expect(resp?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('não existe');
  await expect(page.getByRole('main').getByRole('link', { name: /início/i })).toHaveAttribute('href', '/');
});

// O nome da empresa atual pode aparecer só na Experiência; projetos, conteúdos e metadados ficam sem ele.
test('empresa atual só aparece na seção Experiência', async ({ page, request }) => {
  for (const rota of ROTAS) {
    await page.goto(rota);
    const fora = await page.evaluate(() => {
      document.querySelector('#experiencia, #experience')?.remove();
      return document.documentElement.outerHTML.toLowerCase();
    });
    expect(fora, rota).not.toContain('sidia');
  }
  for (const rota of ['/rss.xml', '/llms.txt']) {
    expect((await (await request.get(rota)).text()).toLowerCase(), rota).not.toContain('sidia');
  }
  await page.goto('/');
  await expect(page.locator('#experiencia ol > li').first()).toContainText('SIDIA');
});

for (const rota of ROTAS) {
  test(`sem overflow a 360px: ${rota}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(rota);
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(sw).toBeLessThanOrEqual(cw);
  });

  test(`acessibilidade (axe): ${rota}`, async ({ page }) => {
    await page.goto(rota);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test(`tema escuro do sistema, com contraste AA (axe): ${rota}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(rota);
    const fundo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const [r, g, b] = fundo.match(/\d+/g)!.map(Number);
    expect(r + g + b, `fundo ${fundo}`).toBeLessThan(150);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test('cabeçalho fica numa linha só no desktop, em toda página', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const rota of ['/', '/projetos/', '/conteudo/', '/estudos/', '/en/']) {
    await page.goto(rota);
    expect((await page.getByRole('banner').boundingBox())!.height, rota).toBeLessThan(110);
  }
});

test('link "pular para o conteúdo" aparece por cima de tudo ao receber foco', async ({ page }) => {
  for (const [rota, largura] of [['/', 1280], ['/', 360], ['/en/', 1280]] as const) {
    await page.setViewportSize({ width: largura, height: 800 });
    await page.goto(rota);
    await page.keyboard.press('Tab');
    const pular = page.locator('.pular');
    await expect(pular).toBeFocused();
    const topo = await pular.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el;
    });
    expect(topo, `${rota} @${largura}`).toBe(true);
  }
});
