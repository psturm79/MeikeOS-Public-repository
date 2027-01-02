import { expect, type Page } from 'playwright/test';
import { finish, play, test } from './helpers.ts';

const seed = (page: Page, data: Record<string, string>) =>
  page.addInitScript((entries) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, data);
const oneLevel = JSON.stringify({ stars: 3, games: { reto: { unlocked: 2, plays: 1, best: { 1: 3 } } } });

test('wheel: one spin per new level, survives a reload, cannot be repeated', async ({ page }) => {
  await seed(page, { meikeProgress: oneLevel });
  await page.goto('/#/ruleta');
  await expect(page.getByTestId('wheel-prize')).toHaveCount(46);
  await expect(page.locator('.wheel[role="img"]')).toHaveAttribute('aria-label', /46 segmentos de premios/);
  await expect(page.getByTestId('spins')).toContainText('1');
  await page.getByRole('button', { name: 'Girar la ruleta' }).click();
  await expect(page.getByTestId('won')).toBeVisible();
  const wonId = await page.getByTestId('won').getAttribute('data-prize-id');
  await expect(page.locator(`[data-testid="wheel-prize"][data-prize-id="${wonId}"]`)).toHaveAttribute('data-selected', 'true');
  const alignmentError = await page.getByTestId('prize-wheel').evaluate((wheel) => {
    const target = wheel.getAttribute('data-target-prize');
    const selected = wheel.querySelector(`[data-testid="wheel-prize"][data-prize-id="${target}"]`);
    const index = Array.from(wheel.querySelectorAll('[data-testid="wheel-prize"]')).indexOf(selected!);
    const matrix = new DOMMatrixReadOnly(getComputedStyle(wheel).transform);
    const rotation = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
    const angle = ((index * (360 / 46) + rotation) % 360 + 360) % 360;
    return Math.min(angle, 360 - angle);
  });
  expect(alignmentError).toBeLessThan(1);
  await page.reload();
  await expect(page.getByTestId('spins')).toContainText('0');
  await expect(page.getByRole('button', { name: 'Girar la ruleta' })).toBeDisabled();
  await expect(page.getByTestId('collection').locator('.mine')).toHaveCount(1);
});

test('wheel: supported phones receive vibration pulses during the spin', async ({ page }) => {
  await seed(page, { meikeProgress: oneLevel });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (pattern: number | number[]) => {
      (window as Window & { vibrationCalls?: (number | number[])[] }).vibrationCalls ??= [];
      (window as Window & { vibrationCalls?: (number | number[])[] }).vibrationCalls!.push(pattern);
      return true;
    } });
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' }); // the spin only animates and vibrates with motion on
  await page.goto('/#/ruleta');
  await page.getByRole('button', { name: 'Girar la ruleta' }).click();
  const calls = await page.evaluate(() => (window as Window & { vibrationCalls?: (number | number[])[] }).vibrationCalls ?? []);
  expect(calls.some((pattern) => Array.isArray(pattern) && pattern.length > 10)).toBe(true);
});

test('wheel: iPhone Safari fallback works without physical vibration API', async ({ page }) => {
  await seed(page, { meikeProgress: oneLevel });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: undefined });
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' }); // the spin only animates and vibrates with motion on
  await page.goto('/#/ruleta');
  await page.getByRole('button', { name: 'Girar la ruleta' }).click();
  await expect(page.getByTestId('haptics-status')).toContainText('iPhone');
  await expect(page.getByTestId('wheel-box')).toHaveClass(/spinning/);
  await expect(page.getByTestId('won')).toBeVisible({ timeout: 5000 });
});

test('wheel: keyboard and no-animation alternative', async ({ page }) => {
  await seed(page, { meikeProgress: oneLevel });
  await page.goto('/#/ruleta');
  await page.getByRole('button', { name: 'Abrir premio sin animación' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('won')).toBeVisible();
});

test('videos: standard YouTube links, warning before leaving, can be hidden', async ({ page }) => {
  const unlock = async () => {
    const [a, b] = (await page.locator('.field').innerText()).match(/\d+/g)!.map(Number);
    await page.locator('[name="answer"]').fill(String(a! * b!));
    await page.getByRole('button', { name: 'Entrar' }).click();
  };
  await page.goto('/#/videos');
  await expect(page.getByText('Todavía no hay vídeos aprobados')).toBeVisible();
  await page.goto('/#/adultos');
  await unlock();
  await page.getByLabel('Título').fill('Vídeo de prueba');
  await page.getByLabel('Enlace de YouTube').fill('https://youtu.be/abcdefghijk');
  await page.getByRole('button', { name: 'Aprobar vídeo' }).click();
  await page.goto('/#/videos');
  await page.getByRole('button', { name: /Vídeo de prueba/ }).click();
  await expect(page.getByTitle('Vídeo: Vídeo de prueba')).toHaveAttribute('src', /^https:\/\/www\.youtube\.com\/embed\/abcdefghijk/);
  await page.getByRole('button', { name: 'Abrir vídeo en YouTube' }).click();
  await expect(page.getByRole('alertdialog')).toContainText('Vas a salir');
  await expect(page.getByRole('link', { name: 'Sí, abrir vídeo' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=abcdefghijk');
  await page.getByRole('button', { name: 'Quedarme aquí' }).click();
  await page.goto('/#/adultos');
  await unlock();
  await page.getByRole('button', { name: 'Esconder la sección de vídeos' }).click();
  await page.goto('/#/videos');
  await expect(page.getByText('Esta sección está escondida')).toBeVisible();
});

test('paint: a level can be finished with the keyboard only', async ({ page }) => {
  await page.goto('/#/arte');
  const canvas = page.getByTestId('canvas');
  const pixels = () => canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  const before = await pixels();
  await canvas.focus();
  for (const k of ['Space', 'ArrowRight', 'ArrowDown', 'Space']) await page.keyboard.press(k);
  expect(await pixels()).not.toBe(before);
  await page.getByTestId('done').press('Enter');
  await expect(finish(page)).toBeVisible();
});

for (const [name, error, offered] of [['fails', 'NotAllowedError', 1], ['is cancelled', 'AbortError', 0]] as const) {
  test(`paint: when sharing ${name} the download fallback is ${offered ? 'offered' : 'not offered'}`, async ({ page }) => {
    await page.addInitScript((errorName) => {
      Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
      Object.defineProperty(navigator, 'share', { value: () => Promise.reject(new DOMException('x', errorName)), configurable: true });
    }, error);
    await page.goto('/#/arte');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByTestId('download')).toHaveCount(offered);
  });
}

test('sentences: tiles can be dragged into place and out again', async ({ page }) => {
  await page.goto('/#/frases');
  const tiles = page.locator('[data-tile]');
  const drag = async (from: ReturnType<typeof page.locator>, x: number, y: number) => {
    const box = (await from.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, y, { steps: 8 });
    await page.mouse.up();
  };
  const line = page.getByTestId('line');
  await line.scrollIntoViewIfNeeded();
  const area = (await line.boundingBox())!;
  const first = await tiles.nth(0).innerText();
  const second = await tiles.nth(1).innerText();
  await drag(tiles.nth(0), area.x + area.width / 2, area.y + area.height / 2);
  await expect(line.locator('.word-tile')).toHaveText([first]);
  // Dropping on the left half of the first tile inserts before it.
  const placed = (await line.locator('.word-tile').first().boundingBox())!;
  await drag(tiles.nth(1), placed.x + 4, placed.y + placed.height / 2);
  await expect(line.locator('.word-tile')).toHaveText([second, first]);
  await drag(line.locator('.word-tile').first(), area.x + 10, area.y + area.height + 250);
  await expect(line.locator('.word-tile')).toHaveText([first]);
});

test('keeps working without voice and without storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
    Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
  });
  await page.goto('/#/escucha');
  await expect(page.getByTestId('written')).toBeVisible();
  await play.escucha!(page);
  await expect(finish(page)).toBeVisible();
});

for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]] as const) {
  test(`layout ${width}x${height}: no sideways scroll on any screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    for (const route of ['', 'abecedario', 'palabras', 'ahorcado', 'parejas', 'arte', 'reto', 'escucha', 'frases', 'aventura', 'verbos', 'clasifica', 'detectives', 'retro', 'supermercado', 'grua-pipo', 'ruleta', 'videos', 'adultos']) {
      await page.evaluate((r) => { window.location.hash = `/${r}`; }, route);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), route || 'inicio').toBeLessThanOrEqual(0);
    }
  });
}

test.describe('service worker', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Offline emulation with service workers is only reliable in Chromium');
  const ready = (page: Page) => page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
  });

  test('replaces old caches, precaches hashed files and recovers after going offline', async ({ page, context }) => {
    await page.addInitScript(() => { if (!navigator.serviceWorker.controller) void caches.open('mundo-magico-old'); });
    await page.goto('/');
    await ready(page);
    await expect.poll(() => page.evaluate(() => caches.keys())).not.toContain('mundo-magico-old');
    const cached = await page.evaluate(async () => {
      const [name] = await caches.keys();
      return (await (await caches.open(name!)).keys()).map((r) => new URL(r.url).pathname);
    });
    expect(cached.some((p) => /^\/assets\/.+\.js$/.test(p))).toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId('game-card')).toHaveCount(22);
    expect(await page.evaluate(() => fetch('/not-cached.txt?x').then(() => 'ok', () => 'failed'))).toBe('failed');
    await context.setOffline(false);
    await page.reload();
    await expect(page.getByTestId('game-card')).toHaveCount(22);
  });
});
