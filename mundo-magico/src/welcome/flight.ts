/** The flight of the welcome biplane, as pure numbers. x and y are fractions of the sky box. */
export const PLANE_SECONDS = 9;
export const ROCKET_FROM = 8.4, ROCKET_SECONDS = 3.2;
export const INTRO_SECONDS = 12;

// A wide ellipse-like sweep: in from the lower left, up, over Pipo, and out to the upper right.
const PATH: [number, number][] = [[-0.62, 1.1], [-0.3, 0.98], [0.06, 0.82], [0.2, 0.46], [0.46, 0.22], [0.72, 0.26], [0.94, 0.48], [1.2, 0.3], [1.55, -0.05], [1.85, -0.3]];

export function onPath(s: number): { x: number; y: number } {
  const last = PATH.length - 3;
  const at = Math.min(1, Math.max(0, s)) * last;
  const i = Math.min(last - 1, Math.floor(at)), u = at - i;
  const [a, b, c, d] = [PATH[i]!, PATH[i + 1]!, PATH[i + 2]!, PATH[i + 3]!];
  const spline = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
  return { x: spline(0), y: spline(1) };
}

/** Slower in the middle, so the child can read the banner. */
export const glide = (t: number) => t + (0.42 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
