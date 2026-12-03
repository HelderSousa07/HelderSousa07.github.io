import { test, expect } from '@playwright/test';

test('home: três projetos com Frente, status e resultados publicados', async ({ page }) => {
  await page.goto('/');
  const casos = page.locator('#casos .caso');
  await expect(casos).toHaveCount(3);
  await expect(casos.nth(0)).toContainText('IA no QA');
  await expect(casos.nth(0).locator('.r strong')).toHaveText('1 dia');
  await expect(casos.nth(0).locator('.r strong')).toHaveClass(/passou/);
  await expect(casos.nth(1)).toContainText('Testar IA');
  await expect(casos.nth(1)).toContainText('publicado');
  await expect(casos.nth(1).locator('.r strong')).toHaveText('90%');
  await expect(casos.nth(1).locator('.r strong')).toHaveClass(/reprovou/);
  await expect(casos.nth(1)).toHaveAttribute('href', '/projetos/menuqa-validador-de-fotos/');
  await expect(casos.nth(2).locator('.frente')).toHaveText('Testar IA');
  await expect(casos.nth(2).locator('.tag')).toHaveText('◷ em construção');
  await expect(casos.nth(2)).toHaveAttribute('href', '/projetos/avaliacao-de-chatbot/');
  await page.goto('/en/');
  await expect(page.locator('#cases .caso').nth(1)).toContainText('Testing AI');
});

const secoes = {
  pt: ['Problema', 'O que fiz no trabalho e resultado', 'Versão pública e repositório', 'Como eu testo a própria IA', 'O que levo para qualquer time', 'Vídeo', 'Post no LinkedIn'],
  en: ['Problem', 'What I did and the result', 'Public version and repo', 'How I test the AI itself', 'What I take to any team', 'Video', 'LinkedIn post'],
};

test('página de projeto PT segue a ordem fixa', async ({ page }) => {
  await page.goto('/projetos/');
  await page.getByRole('link', { name: /Agente que escreve/ }).first().click();
  await expect(page).toHaveURL(/\/projetos\/agente-casos-de-teste\/$/);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(secoes.pt);
});

test('página de projeto EN segue a ordem fixa e troca de idioma no mesmo projeto', async ({ page }) => {
  await page.goto('/en/projects/agente-casos-de-teste/');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(secoes.en);
  await page.getByRole('link', { name: 'pt', exact: true }).click();
  await expect(page).toHaveURL(/\/projetos\/agente-casos-de-teste\/$/);
});

test('/en/projects lista os projetos em inglês', async ({ page }) => {
  await page.goto('/en/projects/');
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
  await expect(page.getByText('✓ published')).toHaveCount(2);
  await expect(page.getByText('◷ in progress')).toHaveCount(2);
});
