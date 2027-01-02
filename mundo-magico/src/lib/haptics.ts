/** Phone vibration for the prize wheel. Android supports it; iPhone browsers do not. */
export const canVibrate = (nav: { vibrate?: unknown } | undefined = globalThis.navigator) => typeof nav?.vibrate === 'function';

/** Short ticks that spread out as the wheel slows down: [buzz, pause, buzz, …] over `ms`. */
export function spinPattern(ms = 2600): number[] {
  const pattern: number[] = [];
  let used = 0, gap = 70;
  while (used + 12 + gap <= ms) {
    pattern.push(12, Math.round(gap));
    used += 12 + Math.round(gap);
    gap *= 1.13;
  }
  pattern.pop();
  return pattern;
}
export const PRIZE_PATTERN = [45, 55, 45, 55, 120];

export function vibrate(pattern: number | number[], on: boolean, nav: Navigator | undefined = globalThis.navigator) {
  if (on && canVibrate(nav)) nav!.vibrate(pattern);
}
/** Cancels anything still buzzing, whatever the setting says now. */
export function stopVibration(nav: Navigator | undefined = globalThis.navigator) {
  if (canVibrate(nav)) nav!.vibrate(0);
}
