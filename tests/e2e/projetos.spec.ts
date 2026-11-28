import { test, expect } from '@playwright/test';

test('home: publicado em destaque com métricas, em construção na coluna estreita', async ({ page }) => {
  await page.goto('/');
  const secao = page.locator('section#projetos');
  await expect(secao.getByRole('heading', { level: 2, name: 'Projetos' })).toBeVisible();
  const destaque = secao.locator('.destaque');
  await expect(destaque).toContainText('✓ publicado');
  await expect(destaque.locator('.metrica')).toHaveCount(2);
  await expect(destaque).toContainText('88–96%');
  await expect(destaque).toContainText('fatos esperados, antes 37%');
  await expect(destaque).toContainText('95–100%');
  await expect(secao.locator('.construcao li')).toHaveCount(2);
  await expect(secao.locator('.construcao')).toContainText('◷ em construção');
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

test('/en/projects lista os três projetos em inglês', async ({ page }) => {
  await page.goto('/en/projects/');
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
  await expect(page.getByText('✓ published')).toBeVisible();
  await expect(page.getByText('◷ in progress')).toHaveCount(2);
});
