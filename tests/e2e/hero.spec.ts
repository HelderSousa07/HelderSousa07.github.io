import { test, expect } from '@playwright/test';

test('hero PT: título, linha de comando, botões e spec', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Testo IA.');
  await expect(page.locator('.comando')).toContainText('e uso IA para testar');
  await expect(page.getByRole('link', { name: 'Ver meu trabalho' })).toHaveAttribute('href', '#projetos');
  await expect(page.getByRole('link', { name: 'Aprender comigo' })).toHaveAttribute('href', '/conteudo/');
  const spec = page.locator('.spec li');
  await expect(spec).toHaveCount(3);
  await expect(spec.filter({ hasText: 'pass' })).toHaveCount(2);
  await expect(spec.filter({ hasText: 'run' })).toHaveCount(1);
});

test('hero EN', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('I test AI.');
  await expect(page.locator('.comando')).toContainText('and use AI to test');
  await expect(page.getByRole('link', { name: 'See my work' })).toHaveAttribute('href', '#projects');
});

test('cursor pisca, e para com prefers-reduced-motion', async ({ page }) => {
  await page.goto('/');
  const anim = () => page.locator('.cursor').evaluate((el) => getComputedStyle(el).animationName);
  expect(await anim()).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await anim()).toBe('none');
});

test('no celular empilha título → foto → spec', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const y = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y;
  const [h1, foto, spec] = [await y('h1'), await y('.foto'), await y('.spec')];
  expect(h1).toBeLessThan(foto);
  expect(foto).toBeLessThan(spec);
});
