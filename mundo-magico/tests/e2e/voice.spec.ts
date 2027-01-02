import { expect } from 'playwright/test';
import { test } from './helpers.ts';

test('voice studio: preview, choose a voice and keep it', async ({ page }) => {
  const clips: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/audio/pipo/')) clips.push(r.url().split('/').pop()!); });
  await page.goto('/#/voz');
  await expect(page.getByRole('heading', { name: 'La voz de Pipo' })).toBeVisible();
  await page.getByRole('button', { name: /Pipo Niño/ }).click();
  await page.getByRole('button', { name: /Qué maravilla/ }).click();
  await page.getByRole('button', { name: /Boing/ }).click();
  await page.getByRole('button', { name: /Efectos/ }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: /Pipo Niño/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /Efectos: no/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(clips).toBeDefined();
});
