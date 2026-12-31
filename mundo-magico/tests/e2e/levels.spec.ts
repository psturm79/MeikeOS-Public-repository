import { expect } from 'playwright/test';
import { finish, play, test } from './helpers.ts';

for (const [id, solve] of Object.entries(play)) {
  test(`${id}: completes all three levels and keeps them after a reload`, async ({ page }) => {
    await page.goto(`/#/${id}`);
    for (const level of [1, 2, 3]) {
      await expect(page.getByRole('button', { name: `Nivel ${level}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
      await solve(page, level);
      await expect(finish(page)).toBeVisible();
      if (level < 3) await page.getByRole('button', { name: 'Siguiente nivel' }).click();
    }
    const saved = () => page.evaluate((game) => JSON.parse(localStorage.getItem('meikeProgress')!).games[game], id);
    expect(Object.keys((await saved()).best)).toEqual(['1', '2', '3']);
    expect((await saved()).unlocked).toBe(3);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Nivel 3', exact: true })).toBeEnabled();
    await page.getByRole('link', { name: '← Juegos' }).click();
    await expect(page.locator(`a[href="#/${id}"]`)).toHaveAttribute('data-state', 'done');
    await expect(page.getByRole('link', { name: /Ruleta mágica/ })).toContainText('3 tiradas');
  });
}
