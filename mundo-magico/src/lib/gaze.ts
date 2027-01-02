/** One place that decides where Pipo and the moon look: at whatever is really flying right now. */
import { useEffect, type RefObject } from 'react';

export interface Point { x: number; y: number }

/** How far a pupil moves (in its own units) to look from `eye` towards `target`. Never past `max`. */
export function gazeOffset(eye: Point, target: Point | null, max: number): Point {
  if (!target) return { x: 0, y: 0 };
  const dx = target.x - eye.x, dy = target.y - eye.y;
  const far = Math.hypot(dx, dy);
  if (!far) return { x: 0, y: 0 };
  const reach = Math.min(1, far / 90) * max;
  return { x: (dx / far) * reach, y: (dy / far) * reach };
}

/** Follows the visible `[data-gaze-target]` with the highest priority inside `root`. */
export function useGaze(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const now = new Map<Element, Point>();
    let frame = 0;
    const tick = () => {
      const area = root.current;
      if (area) {
        const box = area.getBoundingClientRect();
        let target: Point | null = null, best = -1;
        area.querySelectorAll<HTMLElement>('[data-gaze-target]').forEach((el) => {
          const r = el.getBoundingClientRect();
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          const seen = r.width > 0 && x > box.left && x < box.right && y > box.top - 20 && y < box.bottom && Number(getComputedStyle(el).opacity) > 0.3;
          const rank = Number(el.dataset.gazeTarget) || 0;
          if (seen && rank > best) { target = { x, y }; best = rank; }
        });
        area.dataset.looking = target ? String(best) : '';
        area.querySelectorAll<SVGElement>('[data-eye]').forEach((eye) => {
          const mover = eye.querySelector<SVGElement>('[data-pupil]');
          const anchor = eye.querySelector('[data-anchor]');
          if (!mover || !anchor) return;
          const r = anchor.getBoundingClientRect();
          const goal = gazeOffset({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, target, Number(eye.dataset.eye));
          const at = now.get(eye) ?? { x: 0, y: 0 };
          const next = { x: at.x + (goal.x - at.x) * 0.16, y: at.y + (goal.y - at.y) * 0.16 };
          now.set(eye, next);
          mover.setAttribute('transform', `translate(${next.x.toFixed(2)} ${next.y.toFixed(2)})`);
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [root]);
}
