import { test, expect } from '@playwright/test';

test('hero PT: nome, cargo, frase, botões e faixa de resultados', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Helder Sousa');
  await expect(page.locator('.estudio .cargo')).toHaveText('QA Engineer · AI QA · Manaus');
  await expect(page.getByRole('link', { name: 'Ver os casos' })).toHaveAttribute('href', '#casos');
  await expect(page.locator('.estudio').getByRole('link', { name: 'Comece aqui' })).toHaveAttribute('href', '#comece');
  await expect(page.locator('.faixa')).toContainText('3–4 dias → 1 dia');
  await expect(page.locator('.faixa')).toContainText('90% < gate 94%');
  await expect(page.locator('img.retrato')).toHaveAttribute('alt', /Helder Sousa/);
});

test('hero EN', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Helder Sousa');
  await expect(page.getByRole('link', { name: 'See the cases' })).toHaveAttribute('href', '#cases');
  await expect(page.locator('.faixa')).toContainText('3–4 days → 1 day');
});

for (const largura of [760, 1000, 1100]) {
  test(`hero a ${largura}px: nome inteiro e botões clicáveis`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 800 });
    await page.goto('/');
    const nome = (await page.locator('.nome-gigante').boundingBox())!;
    expect(nome.x).toBeGreaterThanOrEqual(0);
    expect(nome.x + nome.width).toBeLessThanOrEqual(largura);
    await page.getByRole('link', { name: 'Ver os casos' }).click(); // falha se a foto estiver por cima
    await expect(page).toHaveURL(/#casos$/);
  });
}

// ordem do mockup J2 aprovado: frase e botões, depois o nome, depois a foto
test('no celular: frase, depois nome, depois foto', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const y = async (s: string) => (await page.locator(s).boundingBox())!.y;
  expect(await y('.apresenta')).toBeLessThan(await y('.nome-gigante'));
  expect(await y('.nome-gigante')).toBeLessThan(await y('img.retrato'));
});
