import data from '@/mock/books.json';
import type { Book, Category, FeaturedCollection, Format } from './types';

// Mock catalog. To use a real backend later, keep these function signatures
// and replace the bodies with API calls.

const books = data.books as Book[];
const byId = new Map(books.map(b => [b.id, b]));

export const catalog = {
  all: (): Book[] => books,
  get: (id: string): Book | undefined => byId.get(id),
  many: (ids: string[]): Book[] => ids.map(id => byId.get(id)).filter((b): b is Book => !!b),
  withTag: (tag: string): Book[] => books.filter(b => b.tags.includes(tag)),
  categories: (): (Category & { count: number })[] =>
    (data.categories as Category[]).map(c => ({
      ...c,
      count: books.filter(b => b.categoryId === c.id).length,
    })),
  featured: (): FeaturedCollection => data.featuredCollection,
  trendingSearches: (): string[] => data.trendingSearches,

  search: (
    query: string,
    opts: { format?: Format | 'bilingual' | 'all'; categoryId?: string | null } = {},
  ): Book[] => {
    const q = query.trim().toLowerCase();
    return books.filter(b => {
      if (opts.categoryId && b.categoryId !== opts.categoryId) {
        return false;
      }
      if (opts.format === 'bilingual' && !b.bilingual) {
        return false;
      }
      if ((opts.format === 'ebook' || opts.format === 'audio') && !b.formats.includes(opts.format)) {
        return false;
      }
      if (!q) {
        return true;
      }
      return [b.title, b.author, b.narrator ?? '', b.isbn, b.genre].some(f =>
        f.toLowerCase().includes(q),
      );
    });
  },
};

// ---------- formatting ----------

export const formatDuration = (sec: number | null | undefined): string => {
  if (!sec || sec <= 0) {
    return '0m';
  }
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m`;
};

export const formatClock = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
};

export const formatPrice = (n: number) => `$${n.toFixed(2)}`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')}, ${d.getUTCFullYear()}`;
};
export const formatMonthYear = (iso: string) => {
  const d = new Date(iso);
  return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

export const formatLabel = (b: Book) =>
  b.bilingual
    ? 'Bilingual E-Book'
    : b.formats.length === 2
    ? 'E-Book & Audio'
    : b.formats[0] === 'audio'
    ? 'Audiobook'
    : 'E-Book';

/** Time left on a book given a percent read, from audio length or ~1.5 min/page. */
export const timeLeft = (b: Book, percent: number) => {
  const total = b.audioDurationSec ?? (b.pages ?? 0) * 90;
  return formatDuration(total * (1 - percent / 100));
};
