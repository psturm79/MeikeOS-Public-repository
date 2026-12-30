import { ART } from './art.ts';

/** Inline SVG from our own constants: nothing to fetch, so it can never 404 or be cached stale. */
export function Art({ id, label, size }: { id: string; label?: string; size?: number }) {
  return (
    <svg
      className="art" viewBox="0 0 100 100" data-art={id} width={size} height={size}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      dangerouslySetInnerHTML={{ __html: ART[id] ?? '' }}
    />
  );
}
