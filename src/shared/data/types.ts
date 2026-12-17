export type Format = 'ebook' | 'audio';

export type Chapter = {
  id: string;
  title: string;
  durationSec: number | null;
  paragraphs: string[];
};

export type Review = { user: string; date: string; rating: number; text: string };

export type Book = {
  id: string;
  title: string;
  author: string;
  narrator: string | null;
  categoryId: string;
  genre: string;
  formats: Format[];
  language: string;
  bilingual?: boolean;
  pages: number | null;
  audioDurationSec: number | null;
  price: number;
  rating: number;
  reviewsCount: number;
  publisher: string;
  publishedAt: string;
  isbn: string;
  tags: string[];
  badge: string | null;
  cover: { background: string; accent: string };
  synopsis: string;
  chapters: Chapter[];
  reviews: Review[];
};

export type Category = { id: string; name: string; icon: string };

export type FeaturedCollection = {
  id: string;
  label: string;
  title: string;
  description: string;
  bookIds: string[];
};

export type Progress = {
  percent: number;
  chapterIndex: number;
  positionSec: number;
  mode: Format;
  updatedAt: string;
};

export type Purchase = { bookId: string; price: number; date: string };

export type UserLibrary = {
  purchased: string[];
  downloaded: string[];
  favorites: string[];
  progress: Record<string, Progress>;
  purchases: Purchase[];
};

export type Preferences = {
  languages: string;
  readingReminders: boolean;
  wifiOnlyDownloads: boolean;
};

export type Plan = {
  name: string;
  status: string;
  headline: string;
  renewsAt: string;
  pricePerMonth: number;
};

// What the app keeps about the signed-in user: never the password hash or salt.
export type PublicUser = {
  id: string;
  fullName: string;
  email: string;
  avatarColor: string;
  plan: Plan | null;
  booksReadThisYear: number;
};

export type StoredUser = PublicUser & {
  salt: string;
  passwordHash: string;
  preferences: Preferences;
  library: UserLibrary;
};
