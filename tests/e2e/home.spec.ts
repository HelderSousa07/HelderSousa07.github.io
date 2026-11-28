import { test, expect } from '@playwright/test';

test('home tem as seções na ordem do briefing', async ({ page }) => {
  await page.goto('/');
  const sels = ['.hero', '#projetos', '.ultimos', '#sobre', '#experiencia', '#contato'];
  const ys: number[] = [];
  for (const s of sels) ys.push((await page.locator(s).boundingBox())!.y);
  expect([...ys].sort((a, b) => a - b)).toEqual(ys);
});

test('link Sobre do cabeçalho leva à seção na home, nas duas línguas', async ({ page }) => {
  await page.goto('/projetos/');
  await page.getByRole('banner').getByRole('link', { name: 'Sobre' }).click();
  await expect(page).toHaveURL(/\/#sobre$/);
  await page.goto('/en/projects/');
  await page.getByRole('banner').getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/en\/#about$/);
  await expect(page.locator('#about')).toBeInViewport();
});

test('experiência é uma lista ordenada, mais recente primeiro, com bullets na língua certa', async ({ page }) => {
  await page.goto('/');
  const itens = page.locator('#experiencia ol > li');
  await expect(itens).toHaveCount(5);
  await expect(itens.first()).toContainText('QA Engineer III');
  await expect(itens.last()).toContainText('08/2018');
  // vírgula dentro do texto não pode partir o bullet em dois
  await expect(itens.nth(2).locator('ul li')).toHaveCount(1);
  await expect(itens.first()).toContainText('3–4 dias para 1 dia');
  await page.goto('/en/');
  await expect(page.locator('#experience ol > li').first()).toContainText('3–4 days to 1 day');
});

test('contato tem GitHub, Instagram e os dois CVs em PDF', async ({ page, request }) => {
  await page.goto('/');
  const c = page.locator('#contato');
  await expect(c.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/HelderSousa07');
  await expect(c.getByRole('link', { name: /@heldersousa\.ia/ })).toHaveAttribute('href', 'https://www.instagram.com/heldersousa.ia/');
  await expect(c).toContainText('LinkedIn');
  for (const [nome, href] of [[/CV em português/, '/cv/helder-sousa-cv-pt.pdf'], [/CV em inglês/, '/cv/helder-sousa-cv-en.pdf']] as const) {
    await expect(c.getByRole('link', { name: nome })).toHaveAttribute('href', href);
    const r = await request.get(href);
    expect(r.status()).toBe(200);
    expect(r.headers()['content-type']).toContain('application/pdf');
  }
});
