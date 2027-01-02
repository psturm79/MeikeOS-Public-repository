import { expect, test as base, type Page } from 'playwright/test';
import { HANGMAN, SENTENCES } from '../../src/data/content.ts';
import { plain } from '../../src/lib/logic.ts';
import { PHRASE_SETS } from '../../src/games/PhraseScramble.tsx';

// Every test also fails on console errors, page errors and broken requests.
export const test = base.extend<{ guard: void }>({
  guard: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    // The offline test requests /not-cached.txt on purpose, so that one failure is expected.
    page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.includes('/not-cached.txt') && !/Cookie .*youtube/s.test(m.text())) problems.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    // The welcome intro covers every fresh load; dismiss it the way a child would.
    await page.addLocatorHandler(page.locator('.welcome-intro'), async () => {
      const button = page.locator('.welcome-start');
      // force: the welcome buttons are animated and never count as "stable".
      await button.click({ force: true });
      await button.click({ force: true });
    });
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }],
});

export const next = (page: Page) => page.getByTestId('next');
export const finish = (page: Page) => page.getByTestId('finish');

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

export const play: Record<string, (page: Page, level?: number) => Promise<void>> = {
  async 'dardos-letras'(page) {
    for (let i = 0; i < 60 && !(await finish(page).isVisible()); i++) {
      const target = await page.locator('.dart-scoreboard b').textContent({ timeout: 2000 }).catch(() => null);
      const letter = target?.match(/LETRA (\p{L})/u)?.[1];
      if (letter) await page.locator(`.dart-letter[data-letter="${letter}"]:enabled`).first().click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(600);
    }
  },
  async piano(page) {
    while (await page.locator('[data-next]').count()) await page.locator('[data-next]').click();
  },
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
  async ahorcado(page, level = 1) {
    for (let round = 0; round < 3; round++) {
      const hint = (await page.locator('.hangman-clue p').innerText()).replace('Pista: ', '');
      const word = HANGMAN[level - 1]!.find((h) => h[2] === hint)![0];
      for (const ch of new Set(plain(word))) await page.getByRole('button', { name: ch, exact: true }).click();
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
    for (const [i, color] of ['Color rosa', 'Color azul', 'Color verde', 'Color rojo'].entries()) {
      await page.getByRole('button', { name: color }).click();
      await canvas.scrollIntoViewIfNeeded();
      const b = (await canvas.boundingBox())!;
      await page.mouse.move(b.x + 20, b.y + 30 + i * 40);
      await page.mouse.down();
      await page.mouse.move(b.x + box.width - 20, b.y + 60 + i * 40, { steps: 5 });
      await page.mouse.up();
    }
    expect(await pixels()).not.toBe(before);
    await page.getByRole('button', { name: 'estrella', exact: true }).click();
    await canvas.scrollIntoViewIfNeeded();
    const c = (await canvas.boundingBox())!;
    for (const i of [1, 2, 3]) await page.mouse.click(c.x + (c.width * i) / 4, c.y + c.height - 40);
    await page.getByTestId('done').click();
  },
  async frases(page, level = 1) {
    for (let round = 0; round < 4; round++) {
      await expect(page.locator('[data-tile]:enabled').first()).toBeVisible();
      const tiles = await page.locator('[data-tile]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.tile!));
      const target = SENTENCES[level - 1]!.find((s) => [...s.tiles].sort().join() === [...tiles].sort().join())!;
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
  async 'pipo-meteor-racing'(page) {
    await page.getByRole('button', { name: /Arrancar motor/ }).click();
    await page.getByRole('button', { name: '¡Recibir mi trofeo!' }).click({ timeout: 60_000 });
  },
  async 'space-invaders-frases'(page) {
    for (let i = 0; i < 60 && !(await finish(page).isVisible()); i++) {
      const next = await page.locator('.space-controls button:enabled').first().getAttribute('data-word', { timeout: 500 }).catch(() => null);
      if (next) await page.locator('.space-controls button:enabled').first().click({ timeout: 500 }).catch(() => {});
      await page.waitForTimeout(700);
    }
  },
  async 'pipo-frase-scramble'(page, level = 1) {
    for (const sentence of PHRASE_SETS[level - 1]!) {
      const bank = page.locator('.phrase-bank button');
      const labels = await bank.allTextContents();
      for (const word of sentence) {
        const index = labels.indexOf(word);
        if (index < 0) throw new Error(`Missing phrase tile: ${word}`);
        await bank.nth(index).click();
      }
      await page.getByRole('button', { name: /Comprobar frase/ }).click();
      await page.getByRole('button', { name: /Siguiente frase|Terminar nivel/ }).click();
    }
  },
  async detectives(page) {
    await page.getByTestId('start').click();
    for (const i of [0, 1, 2]) await page.locator(`[data-order="${i}"]`).click();
    await next(page).click();
    await answerAll(page);
  },
};
