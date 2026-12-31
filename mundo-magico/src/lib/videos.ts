export interface Video { id: string; title: string; topic: string; lang: string; age: string }
export interface VideoShelf { items: Video[]; hidden: boolean }

export const TOPICS = ['Alfabeto', 'Vocabulario', 'Lectura', 'Ortografía', 'Gramática', 'Escucha'];

/** Accepts only a direct YouTube Kids watch link. Returns the video id or null. */
export function kidsVideoId(link: string): string | null {
  try {
    const u = new URL(link.trim());
    const host = u.hostname === 'www.youtubekids.com' || u.hostname === 'youtubekids.com';
    const id = u.searchParams.get('v') ?? '';
    return u.protocol === 'https:' && host && !u.port && !u.username && u.pathname === '/watch' && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

/** The link is always rebuilt from the id, so stored text never becomes a destination. */
export const videoUrl = (id: string) => `https://www.youtubekids.com/watch?v=${id}`;

export function parseShelf(raw: string | null): VideoShelf {
  try {
    const d = JSON.parse(raw ?? 'null') as Partial<VideoShelf> | null;
    const items = Array.isArray(d?.items) ? d.items.filter((v) => v && typeof v.title === 'string' && kidsVideoId(videoUrl(v.id))) : [];
    return { items, hidden: d?.hidden === true };
  } catch { return { items: [], hidden: false }; }
}
