import { expect } from 'playwright/test';
import { test } from './helpers.ts';

// Behaves like iOS Safari: a context starts suspended and only a resume() made during a tap
// ever settles. Counts the notes that would really be heard.
const strictAudio = () => {
  const w = window as unknown as { heard: number };
  w.heard = 0;
  const Real = window.AudioContext;
  window.AudioContext = class extends Real {
    unlocked = false;
    get state(): AudioContextState { return this.unlocked ? 'running' : 'suspended'; }
    resume() {
      if (!navigator.userActivation.isActive) return new Promise<void>(() => {});
      this.unlocked = true;
      return super.resume();
    }
    createOscillator() {
      const osc = super.createOscillator();
      const start = osc.start.bind(osc);
      osc.start = (at?: number) => { if (this.unlocked) w.heard++; start(at); };
      return osc;
    }
  };
};
const heard = (page: import('playwright/test').Page) => page.evaluate(() => (window as unknown as { heard: number }).heard);

test('music and effects start with the first tap, and come back after muting', async ({ page }) => {
  await page.addInitScript(strictAudio);
  await page.goto('/');
  await page.waitForTimeout(5000); // the welcome fireworks explode before any tap
  await page.locator('.welcome-start').click({ force: true });
  await expect.poll(() => heard(page)).toBeGreaterThan(8);
  await page.locator('.welcome-start').click({ force: true });
  const playing = async () => {
    const before = await heard(page);
    await page.waitForTimeout(1500);
    return (await heard(page)) - before;
  };
  expect(await playing()).toBeGreaterThan(3);

  const toggle = page.getByRole('button', { name: /^(Sí|No)$|sonido/i }).first();
  await toggle.click();
  await page.waitForTimeout(600);
  expect(await playing()).toBe(0);
  await toggle.click();
  expect(await playing()).toBeGreaterThan(3);
});
