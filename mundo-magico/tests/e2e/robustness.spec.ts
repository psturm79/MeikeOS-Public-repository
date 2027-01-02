import { expect } from 'playwright/test';
import { test } from './helpers.ts';

test('a route change right after the first paint is not lost', async ({ page }) => {
  // replaceState fires no hashchange, like a change that happens before the app is listening.
  await page.addInitScript(() => {
    new MutationObserver((_, watcher) => {
      if (!document.querySelector('main')) return;
      watcher.disconnect();
      history.replaceState(null, '', '#/adultos');
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/#/videos');
  await expect(page.getByRole('heading', { name: 'Zona de adultos' })).toBeVisible();
});

test('a rejected service worker registration is harmless', async ({ page }) => {
  await page.addInitScript(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register = () => Promise.reject(new DOMException('reloading', 'InvalidStateError'));
  });
  await page.goto('/');
  await expect(page.getByTestId('game-card')).toHaveCount(22);
  await page.waitForTimeout(300);
});
