import { test, expect } from '@playwright/test';

test('Estudos PT mostra data de atualização e os pendentes marcados', async ({ page }) => {
  await page.goto('/estudos/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Estudos');
  await expect(page.locator('time[datetime]').first()).toBeVisible();
  await expect(page.getByText('PENDENTE').first()).toBeVisible();
  await page.getByRole('link', { name: 'en', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/studies\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Studies');
});
