import { expect, test } from 'playwright/test';

test.use({ contextOptions: { reducedMotion: 'no-preference' } });

test('welcome: the biplane flies over Pipo and his eyes follow it', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.locator('.welcome-start').click({ force: true });
  const pupil = page.locator('.wl-pipo [data-pupil]').first();
  const look = async () => (await pupil.getAttribute('transform'))?.match(/-?[\d.]+/g)?.map(Number) ?? [0, 0];
  await page.waitForTimeout(2200);
  const early = await look();
  await page.waitForTimeout(4500);
  const late = await look();
  expect(early[0]).toBeLessThan(-1);
  expect(late[0]! - early[0]!).toBeGreaterThan(3);
  expect(late[1]).toBeLessThan(0);
  const plane = (await page.getByTestId('biplane').boundingBox())!;
  const face = (await page.locator('.wl-pipo .lively-pipo').boundingBox())!;
  expect(plane.y + plane.height).toBeLessThan(face.y + face.height * 0.3);
  await expect(page.locator('.wl')).toHaveCount(0, { timeout: 12_000 });
  expect(errors).toEqual([]);
});
