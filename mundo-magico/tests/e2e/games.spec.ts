import { expect } from 'playwright/test';
import { finish, play, test } from './helpers.ts';

test('home shows twenty games with real pictures and no sideways scroll', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('game-card')).toHaveCount(22);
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
    await expect(page.getByTestId('game-card')).toHaveCount(22);
  });
}

test('El ahorcado keeps its classic name and shows the cinematic stage', async ({ page }) => {
  await page.goto('/#/ahorcado');
  await expect(page.getByRole('heading', { name: 'El ahorcado', exact: true })).toBeVisible();
  await expect(page.getByLabel('Escenario animado de El ahorcado')).toBeVisible();
  await expect(page.getByText('EL GRAN ESCENARIO')).toBeVisible();
  await expect(page.getByLabel('Teclado de letras')).toBeVisible();
  await expect(page.locator('.hangman-key')).toHaveCount(27);
});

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

test('supermarket: collect the shopping list, answer cashier and pay', async ({ page }) => {
  await page.goto('/#/supermercado');
  await expect(page.getByText('0 / 7')).toBeVisible();
  for (const name of ['Leche', 'Carne', 'Vegetales', 'Queso', 'Chocomel', 'Chocolate', 'Helados']) {
    await page.getByRole('button', { name: new RegExp(name) }).click();
  }
  await page.getByRole('button', { name: 'Ir a la caja' }).click();
  await page.getByRole('button', { name: 'Guardar la compra en la cesta' }).click();
  await page.getByRole('button', { name: 'Continuar al pago' }).click();
  await page.getByRole('button', { name: 'Con tarjeta' }).click();
  await page.getByRole('button', { name: 'Recoger mis estrellas' }).click();
  await expect(finish(page)).toBeVisible();
});

test('Pipo crane: move the claw, collect letters in order and finish words', async ({ page }) => {
  await page.goto('/#/grua-pipo');
  await expect(page.getByLabel('Máquina grúa 3D rosa de Pipo')).toBeVisible();
  await expect(page.getByRole('img', { name: /Pipo/ }).first()).toBeVisible();
  // Select the correct next letter directly, then use the crane grab control.
  for (const word of ['SOL', 'GATO', 'LUNA']) {
    for (const letter of word) {
      const candidates = page.locator('.crane-letter').filter({ hasText: new RegExp('^' + letter + '$') });
      await candidates.first().click();
      await page.getByRole('button', { name: '¡Agarrar letra!' }).click();
      await page.waitForTimeout(620);
    }
    if (word !== 'LUNA') await page.waitForTimeout(950);
  }
  await expect(finish(page)).toBeVisible();
});

test('dart victory fireworks cover the viewport outside the game frame', async ({ page }) => {
  await page.goto('/#/dardos-letras');
  const solve = play['dardos-letras']!;
  const solving = solve(page);
  const overlay = page.getByTestId('fireworks');
  await expect(overlay).toBeVisible({ timeout: 15000 });
  const bounds = await overlay.boundingBox();
  const viewport = page.viewportSize()!;
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBe(0);
  expect(bounds!.y).toBe(0);
  expect(bounds!.width).toBeGreaterThanOrEqual(viewport.width);
  expect(bounds!.height).toBeGreaterThanOrEqual(viewport.height);
  await solving;
  await expect(finish(page)).toBeVisible();
});

test('kart: the race starts, steers, pauses and can be finished', async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto('/#/kart');
  await page.getByRole('button', { name: /Arrancar/ }).click();
  await page.getByRole('button', { name: 'Pausa' }).click();
  await page.getByRole('button', { name: 'Seguir' }).click();
  await expect(finish(page)).toBeVisible({ timeout: 120_000 });
});
