export interface Video { id: string; title: string; topic: string; lang: string; age: string }
export interface VideoShelf { items: Video[]; hidden: boolean }

export const TOPICS = ['Alfabeto', 'Vocabulario', 'Lectura', 'Ortografía', 'Gramática', 'Escucha'];

/** Accepts standard YouTube watch, short, mobile and Kids links. */
export function kidsVideoId(link: string): string | null {
  try {
    const u = new URL(link.trim());
    const hosts = ['www.youtube.com','youtube.com','m.youtube.com','youtu.be','www.youtu.be','www.youtubekids.com','youtubekids.com'];
    const short = u.hostname.endsWith('youtu.be');
    const id = short ? u.pathname.slice(1) : u.searchParams.get('v') ?? '';
    const pathOk = short ? /^\/[A-Za-z0-9_-]{11}$/.test(u.pathname) : u.pathname === '/watch';
    return u.protocol === 'https:' && hosts.includes(u.hostname) && !u.port && !u.username && !u.password && pathOk && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

/** Rebuild a canonical standard YouTube URL; never trust stored raw URLs. */
export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export function parseShelf(raw: string | null): VideoShelf {
  try {
    const d = JSON.parse(raw ?? 'null') as Partial<VideoShelf> | null;
    const items = Array.isArray(d?.items) ? d.items.filter((v) => v && typeof v.title === 'string' && kidsVideoId(videoUrl(v.id))) : [];
    return { items, hidden: d?.hidden === true };
  } catch { return { items: [], hidden: false }; }
}
