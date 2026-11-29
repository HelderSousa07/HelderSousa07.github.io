import { test, expect } from '@playwright/test';

test('home tem as seções na ordem do briefing', async ({ page }) => {
  await page.goto('/');
  const sels = ['.estudio', '#prova', '#casos', '#comece', '.citacao', '#conteudo', '#estudos', '#contato'];
  const ys: number[] = [];
  for (const s of sels) ys.push((await page.locator(s).boundingBox())!.y);
  expect([...ys].sort((a, b) => a - b)).toEqual(ys);
});

test('Estudos na home: data, itens e link para a página', async ({ page }) => {
  await page.goto('/');
  const e = page.locator('#estudos');
  await expect(e.locator('time[datetime]')).toBeVisible();
  await expect(e.locator('li')).toHaveCount(3);
  await expect(e.getByRole('link', { name: /rotina completa/ })).toHaveAttribute('href', '/estudos/');
  await page.goto('/en/');
  await expect(page.locator('#studies').getByRole('link', { name: /full routine/ })).toHaveAttribute('href', '/en/studies/');
});

test('contato: título neutro, vaga só numa linha discreta no fim, experiência resumida', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contato h2')).toHaveText('Contato');
  await expect(page.locator('#contato .aberto')).toHaveText('aberto a QA Engineer Sênior · AI QA');
  await expect(page.locator('.faixa')).not.toContainText('aberto');
  const xp = page.locator('#experiencia ol > li');
  await expect(xp).toHaveCount(5);
  await expect(xp.first()).toContainText('QA Engineer III');
  await expect(xp.last()).toContainText('2018');
  await expect(page.locator('#experiencia ul')).toHaveCount(0); // sem bullets na home
  await page.goto('/en/');
  await expect(page.locator('#contact h2')).toHaveText('Contact');
  await expect(page.locator('#contact .aberto')).toHaveText('open to Senior QA Engineer · AI QA');
  await expect(page.locator('.faixa')).not.toContainText('open to');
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

test('A prova: história só × com wiki e placar', async ({ page }) => {
  await page.goto('/');
  const p = page.locator('#prova');
  await expect(p.getByRole('heading', { level: 2 })).toHaveText('Por que contexto importa mais que prompt');
  await expect(p.locator('pre')).toHaveCount(2);
  await expect(p.locator('pre').last()).toContainText('Coupon replaced');
  const linhas = p.locator('table tbody tr');
  await expect(linhas.nth(0)).toContainText(/37%.*88–96%/);
  await expect(linhas.nth(1)).toContainText(/0%.*95–100%/);
  await page.goto('/en/');
  await expect(page.locator('#proof').getByRole('heading', { level: 2 })).toHaveText('Why context matters more than the prompt');
});
