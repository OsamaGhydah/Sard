import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Format, Preferences, Progress, PublicUser, UserLibrary } from '@/shared/data/types';

// ---------- session ----------

type SessionState = { status: 'checking' | 'signedOut' | 'signedIn'; user: PublicUser | null };

export const sessionSlice = createSlice({
  name: 'session',
  initialState: { status: 'checking', user: null } as SessionState,
  reducers: {
    signedIn: (s, a: PayloadAction<PublicUser>) => {
      s.status = 'signedIn';
      s.user = a.payload;
    },
    signedOut: s => {
      s.status = 'signedOut';
      s.user = null;
    },
  },
});

// ---------- library + preferences of the signed-in user ----------

type LibraryState = {
  loaded: boolean;
  library: UserLibrary;
  preferences: Preferences;
};

const emptyLibrary: UserLibrary = { purchased: [], downloaded: [], favorites: [], progress: {}, purchases: [] };
const defaultPrefs: Preferences = { languages: 'English', readingReminders: true, wifiOnlyDownloads: true };

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter(x => x !== id) : [...list, id];

export const librarySlice = createSlice({
  name: 'library',
  initialState: { loaded: false, library: emptyLibrary, preferences: defaultPrefs } as LibraryState,
  reducers: {
    loaded: (_s, a: PayloadAction<{ library: UserLibrary; preferences: Preferences }>) => ({
      loaded: true,
      ...a.payload,
    }),
    cleared: () => ({ loaded: false, library: emptyLibrary, preferences: defaultPrefs }),
    toggleFavorite: (s, a: PayloadAction<string>) => {
      s.library.favorites = toggle(s.library.favorites, a.payload);
    },
    markDownloaded: (s, a: PayloadAction<string>) => {
      if (!s.library.downloaded.includes(a.payload)) {
        s.library.downloaded.push(a.payload);
      }
    },
    removeDownload: (s, a: PayloadAction<string>) => {
      s.library.downloaded = s.library.downloaded.filter(x => x !== a.payload);
    },
    purchase: (s, a: PayloadAction<{ bookId: string; price: number }>) => {
      if (!s.library.purchased.includes(a.payload.bookId)) {
        s.library.purchased.push(a.payload.bookId);
        s.library.purchases.unshift({ ...a.payload, date: new Date().toISOString().slice(0, 10) });
      }
    },
    saveProgress: (
      s,
      a: PayloadAction<{ bookId: string; mode: Format } & Partial<Omit<Progress, 'mode' | 'updatedAt'>>>,
    ) => {
      const { bookId, ...rest } = a.payload;
      const prev = s.library.progress[bookId] ?? { percent: 0, chapterIndex: 0, positionSec: 0 };
      s.library.progress[bookId] = { ...prev, ...rest, updatedAt: new Date().toISOString() } as Progress;
    },
    setPreference: (s, a: PayloadAction<Partial<Preferences>>) => {
      s.preferences = { ...s.preferences, ...a.payload };
    },
  },
});

export const sessionActions = sessionSlice.actions;
export const libraryActions = librarySlice.actions;
