import { expect, type Page } from 'playwright/test';
import { RETRO } from '../../src/data/retro.ts';
import { wantsJump } from '../bot.ts';
import { finish, test } from './helpers.ts';

/** Plays the open level with real key events, deciding each frame from what the stage reports. */
async function autopilot(page: Page, rows: string[]) {
  await page.addScriptTag({ content: `window.wantsJump = ${wantsJump.toString()};` });
  await page.getByRole('button', { name: '¡Empezar!' }).click();
  await page.evaluate((map) => {
    const decide = (window as unknown as { wantsJump: typeof wantsJump }).wantsJump;
    const key = (type: string, code: string) => window.dispatchEvent(new KeyboardEvent(type, { code }));
    let held = false;
    const tick = () => {
      const stage = document.querySelector<HTMLElement>('[data-testid="stage"]');
      if (!stage) { key('keyup', 'ArrowRight'); key('keyup', 'Space'); return; }
      key('keydown', 'ArrowRight');
      const jump = decide(JSON.parse(stage.dataset.view!), map);
      if (jump !== held) { key(jump ? 'keydown' : 'keyup', 'Space'); held = jump; }
      requestAnimationFrame(tick);
    };
    tick();
  }, rows);
}
const unlocked = (page: Page) => page.addInitScript(() => {
  if (!sessionStorage.getItem('seeded')) localStorage.setItem('meikeProgress', JSON.stringify({ stars: 0, games: { retro: { unlocked: 9, plays: 0, best: {} } } }));
  sessionStorage.setItem('seeded', '1');
});

for (const [world, level] of [[1, 1], [2, 4], [3, 7]] as const) {
  test(`retro: world ${world} can be finished and is saved`, async ({ page }) => {
    await unlocked(page);
    await page.goto('/#/retro');
    await page.getByRole('button', { name: `Nivel ${world}-1`, exact: true }).click();
    await autopilot(page, RETRO[level - 1]!.rows);
    await expect(finish(page)).toBeVisible({ timeout: 90_000 });
    await page.reload();
    const best = await page.evaluate(() => JSON.parse(localStorage.getItem('meikeProgress')!).games.retro.best);
    expect(Object.keys(best)).toEqual([String(level)]);
  });
}

test('retro: touch buttons, pause, resume and restart', async ({ page }) => {
  await page.goto('/#/retro');
  const stage = page.getByTestId('stage');
  const view = async () => JSON.parse((await stage.getAttribute('data-view'))!) as { x: number; y: number };
  await page.getByRole('button', { name: '¡Empezar!' }).click();
  const right = page.getByRole('button', { name: 'Derecha' });
  await expect(right).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Saltar' })).toBeInViewport({ ratio: 1 });
  await expect(stage).toBeInViewport({ ratio: 1 });
  await right.hover();
  await page.mouse.down();
  await expect.poll(async () => (await view()).x).toBeGreaterThan(2);
  await page.mouse.up();
  await page.getByRole('button', { name: 'Saltar' }).hover();
  await page.mouse.down();
  await expect.poll(async () => (await view()).y).toBeLessThan(6);
  await page.mouse.up();
  await page.getByRole('button', { name: 'Pausa' }).click();
  const paused = await view();
  await page.waitForTimeout(400);
  expect(await view()).toEqual(paused);
  await page.getByRole('button', { name: 'Seguir' }).click();
  await page.keyboard.press('p');
  await expect(page.getByRole('button', { name: 'Seguir' })).toBeVisible();
  await page.getByRole('button', { name: 'Reiniciar', exact: true }).click();
  await expect(page.getByRole('button', { name: '¡Empezar!' })).toBeVisible();
  expect((await view()).x).toBe(1);
});
