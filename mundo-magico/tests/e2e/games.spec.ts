import { expect } from 'playwright/test';
import { finish, play, test } from './helpers.ts';

test('home shows thirteen games with real pictures and no sideways scroll', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('game-card')).toHaveCount(13);
  const empty = await page.locator('svg.art').evaluateAll((els) => els.filter((e) => !e.childElementCount || e.getBoundingClientRect().width < 10).length);
  expect(empty).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

for (const [id, solve] of Object.entries(play)) {
  test(`${id}: play level 1, earn stars, unlock level 2, reset and return`, async ({ page }) => {
    await page.goto(`/#/${id}`);
    await solve(page);
    await expect(finish(page)).toBeVisible();
    await expect(page.getByTestId('stars')).not.toHaveText(/^0/);
    await expect(page.getByRole('button', { name: /Nivel 2/ })).toBeEnabled();
    await page.getByRole('button', { name: 'Reiniciar', exact: true }).click();
    await expect(finish(page)).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole('link', { name: '← Juegos' }).click();
    await expect(page.getByTestId('game-card')).toHaveCount(13);
  });
}

test('a wrong answer gives gentle feedback', async ({ page }) => {
  await page.goto('/#/reto');
  await page.locator('.option:not([data-answer])').first().click();
  await expect(page.getByTestId('feedback')).toContainText('Casi');
});

test('old stars survive the upgrade and progress can be reset', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('meikeStars', '7'));
  await page.reload();
  await expect(page.getByTestId('stars')).toContainText('7');
  await page.getByRole('button', { name: 'Reiniciar progreso' }).click();
  await page.getByRole('button', { name: 'Sí, borrar' }).click();
  await expect(page.getByTestId('stars')).toContainText('0');
});
