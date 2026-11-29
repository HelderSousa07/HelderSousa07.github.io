import { test, expect } from '@playwright/test';

const soma = (cor: string) => cor.match(/\d+/g)!.slice(0, 3).map(Number).reduce((a, b) => a + b);

test('fonte do texto é Bricolage Grotesque', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('Bricolage Grotesque');
});

test('botão troca o tema e lembra a escolha entre páginas', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const botao = page.getByRole('banner').getByRole('button', { name: 'Tema escuro' });
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  await botao.click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/projetos/');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  expect(soma(await page.evaluate(() => getComputedStyle(document.body).backgroundColor))).toBeLessThan(150);
});

test('tema escolhido vence o do sistema e não pisca', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('tema', 'claro'));
  await page.goto('/', { waitUntil: 'commit' });
  // o atributo já está no <html> antes de qualquer CSS de componente pintar
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
  expect(soma(await page.evaluate(() => getComputedStyle(document.body).backgroundColor))).toBeGreaterThan(600);
});

test('botão de tema em inglês', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('banner').getByRole('button', { name: 'Dark theme' })).toBeVisible();
});
