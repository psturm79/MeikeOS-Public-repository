import { expect } from 'playwright/test';
import { levelsOf } from '../../src/lib/progress.ts';
import { finish, play, test } from './helpers.ts';

for (const [id, solve] of Object.entries(play)) {
  const levels = Array.from({ length: levelsOf(id) }, (_, i) => i + 1);
  const total = levels.length;
  test(`${id}: completes all ${total} levels and keeps them after a reload`, async ({ page }) => {
    await page.goto(`/#/${id}`);
    for (const level of levels) {
      await expect(page.getByRole('button', { name: `Nivel ${level}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
      await solve(page, level);
      await expect(finish(page)).toBeVisible();
      if (level < total) await page.getByRole('button', { name: 'Siguiente nivel' }).click();
    }
    const saved = () => page.evaluate((game) => JSON.parse(localStorage.getItem('meikeProgress')!).games[game], id);
    expect(Object.keys((await saved()).best)).toEqual(levels.map(String));
    expect((await saved()).unlocked).toBe(total);
    await page.reload();
    await expect(page.getByRole('button', { name: `Nivel ${total}`, exact: true })).toBeEnabled();
    await page.getByRole('link', { name: '← Juegos' }).click();
    await expect(page.locator(`a[href="#/${id}"]`)).toHaveAttribute('data-state', 'done');
    await expect(page.getByRole('link', { name: /Ruleta mágica/ })).toContainText(`${total} tiradas`);
  });
}
