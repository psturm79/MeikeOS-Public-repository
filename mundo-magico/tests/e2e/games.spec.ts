import { expect, test as base, type Page } from 'playwright/test';
import { HANGMAN, SENTENCES } from '../../src/data/content.ts';

// Every test also fails on console errors, page errors and broken requests.
const test = base.extend<{ guard: void }>({
  guard: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }],
});

const next = (page: Page) => page.getByTestId('next');
const finish = (page: Page) => page.getByTestId('finish');

/** Taps the marked right answer (and "next" when there is one) until the level ends. */
async function answerAll(page: Page) {
  for (let i = 0; i < 20 && !(await finish(page).isVisible()); i++) {
    const answer = page.locator('[data-answer]:enabled');
    await expect(answer.or(next(page)).or(finish(page)).first()).toBeVisible();
    if (await answer.count()) await answer.first().click();
    if (await next(page).isVisible()) await next(page).click();
    else await page.waitForTimeout(1800);
  }
}

const play: Record<string, (page: Page) => Promise<void>> = {
  abecedario: answerAll,
  reto: answerAll,
  escucha: answerAll,
  verbos: answerAll,
  async palabras(page) {
    for (let round = 0; round < 4; round++) {
      await expect(page.locator('.slot.filled')).toHaveCount(0);
      const id = await page.locator('.card [data-art]').getAttribute('data-art');
      for (const ch of id!.toUpperCase()) await page.locator(`[data-letter="${ch}"]:enabled`).first().click();
      if (round < 3) await page.waitForTimeout(1500);
    }
  },
  async ahorcado(page) {
    for (let round = 0; round < 3; round++) {
      const hint = (await page.locator('.hint-line').innerText()).replace('Pista: ', '');
      const word = HANGMAN[0]!.find((h) => h[2] === hint)![0];
      for (const ch of new Set(word)) await page.getByRole('button', { name: ch, exact: true }).click();
      await next(page).click();
    }
  },
  async parejas(page) {
    const pairs = await page.locator('.mcard').evaluateAll((els) => [...new Set(els.map((e) => (e as HTMLElement).dataset.pair!))]);
    for (const pair of pairs) {
      const cards = page.locator(`.mcard[data-pair="${pair}"]`);
      await cards.nth(0).click();
      await cards.nth(1).click();
      // The picture or word must really be visible once a card is revealed.
      await expect(cards.nth(0).locator('.art, .mword')).toBeVisible();
      await expect(cards.nth(1)).toHaveClass(/done/);
    }
    await next(page).click();
  },
  async arte(page) {
    const canvas = page.getByTestId('canvas');
    const pixels = () => canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    const before = await pixels();
    await canvas.scrollIntoViewIfNeeded();
    const box = (await canvas.boundingBox())!;
    for (const [i, color] of ['Color rosa', 'Color azul'].entries()) {
      await page.getByRole('button', { name: color }).click();
      await canvas.scrollIntoViewIfNeeded();
      const b = (await canvas.boundingBox())!;
      await page.mouse.move(b.x + 20, b.y + 30 + i * 40);
      await page.mouse.down();
      await page.mouse.move(b.x + box.width - 20, b.y + 60 + i * 40, { steps: 5 });
      await page.mouse.up();
    }
    expect(await pixels()).not.toBe(before);
    await page.getByTestId('done').click();
  },
  async frases(page) {
    for (let round = 0; round < 4; round++) {
      await expect(page.locator('[data-tile]:enabled').first()).toBeVisible();
      const tiles = await page.locator('[data-tile]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.tile!));
      const target = SENTENCES[0]!.find((s) => [...s.tiles].sort().join() === [...tiles].sort().join())!;
      for (const t of target.tiles) await page.locator(`[data-tile="${t}"]:enabled`).first().click();
      await page.getByRole('button', { name: 'Comprobar' }).click();
      await next(page).click();
    }
  },
  async aventura(page) {
    for (let i = 0; i < 20 && !(await finish(page).isVisible()); i++) {
      if (await page.locator('[data-answer]:enabled').count()) {
        await page.locator('[data-answer]').click();
        await next(page).click();
      } else if (await page.locator('.choice').count()) await page.locator('.choice').first().click();
      else await next(page).click();
    }
  },
  async clasifica(page) {
    while (await page.getByTestId('item').isVisible()) {
      const cat = await page.getByTestId('item').getAttribute('data-cat');
      await page.locator(`[data-basket="${cat}"]`).click();
    }
    await next(page).click();
  },
  async detectives(page) {
    await page.getByTestId('start').click();
    for (const i of [0, 1, 2]) await page.locator(`[data-order="${i}"]`).click();
    await next(page).click();
    await answerAll(page);
  },
};

test('home shows twelve games with real pictures and no sideways scroll', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('game-card')).toHaveCount(12);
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
    await expect(page.getByTestId('game-card')).toHaveCount(12);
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

test('works offline after the first visit', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Offline emulation with service workers is only reliable in Chromium');
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('game-card')).toHaveCount(12);
  await context.setOffline(false);
});
