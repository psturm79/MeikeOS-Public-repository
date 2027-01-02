/** A simple autopilot: always walks right and says when to jump. Must stay self-contained (it is injected into the page). */
export function wantsJump(view: { x: number; y: number; vy: number; ground: boolean; foes: number[]; guard: number | null }, rows: string[]): boolean {
  if (!view.ground) return view.vy < 0;
  const front = view.x + 0.7;
  const at = (dx: number, y: number) => rows[y]![Math.floor(front + dx)] ?? '.';
  const onGround = view.y > 6.9;
  if (onGround && at(0.25, 8) === '.') return true;
  if (at(0.9, 7) === '#' || (onGround && at(0.9, 7) === '^')) return true;
  if (view.foes.some((x) => x - front > 0 && x - front < 1.3)) return true;
  return view.guard !== null && view.guard - front > 0 && view.guard - front < 1.6;
}
