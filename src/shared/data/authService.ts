import AsyncStorage from '@react-native-async-storage/async-storage';
import { sha256 } from 'react-native-sha256';
import uuid from 'react-native-uuid';
import seed from '@/mock/users.json';
import type { Preferences, PublicUser, StoredUser, UserLibrary } from './types';

/**
 * MOCK authentication, for testing only.
 *
 * What it protects against in the demo:
 * - Passwords are never stored or kept in memory after hashing: only a per-user
 *   random salt and an iterated SHA-256 hash.
 * - Hashes are compared in constant time.
 * - Wrong email and wrong password give the same message (no account probing).
 * - 5 failed attempts lock that email for 30 seconds.
 * - The session holds only a random token, the user id and an expiry (7 days).
 *
 * When moving to a real backend: hashing must happen on the server (bcrypt or
 * argon2), and the session token should go to the Keychain / Keystore
 * (e.g. react-native-keychain) instead of AsyncStorage.
 */

const ITERATIONS = seed.hashIterations;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 30_000;
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

const K = {
  users: 'sard:users', // accounts created with Register
  session: 'sard:session',
  data: (id: string) => `sard:userdata:${id}`, // library + preferences per user
};

export class AuthError extends Error {}

type Session = { token: string; userId: string; expiresAt: number };

const failures = new Map<string, { count: number; lockedUntil: number }>();

const normalizeEmail = (e: string) => e.trim().toLowerCase();

const hashPassword = async (password: string, salt: string) => {
  let h = await sha256(`${salt}:${password}`);
  for (let i = 1; i < ITERATIONS; i++) {
    h = await sha256(h + salt);
  }
  return h;
};

const safeEqual = (a: string, b: string) => {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
};

const randomHex = () => (uuid.v4() as string).replace(/-/g, '') + (uuid.v4() as string).replace(/-/g, '');

const toPublic = (u: StoredUser): PublicUser => ({
  id: u.id,
  fullName: u.fullName,
  email: u.email,
  avatarColor: u.avatarColor,
  plan: u.plan,
  booksReadThisYear: u.booksReadThisYear,
});

const readRegistered = async (): Promise<StoredUser[]> => {
  try {
    return JSON.parse((await AsyncStorage.getItem(K.users)) ?? '[]');
  } catch {
    return [];
  }
};

const allUsers = async (): Promise<StoredUser[]> => [
  ...(seed.users as StoredUser[]),
  ...(await readRegistered()),
];

const startSession = async (userId: string) => {
  const s: Session = { token: randomHex(), userId, expiresAt: Date.now() + SESSION_MS };
  await AsyncStorage.setItem(K.session, JSON.stringify(s));
};

// ---------- validation (shared with the forms) ----------

export const validateEmail = (e: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim()) ? undefined : 'Enter a valid email address.';

export const validatePassword = (p: string) => {
  if (p.length < 8) {
    return 'Use at least 8 characters.';
  }
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) {
    return 'Use letters and at least one number.';
  }
  return undefined;
};

// ---------- API ----------

export const authService = {
  async login(email: string, password: string): Promise<PublicUser> {
    const key = normalizeEmail(email);
    const f = failures.get(key);
    if (f && f.lockedUntil > Date.now()) {
      const s = Math.ceil((f.lockedUntil - Date.now()) / 1000);
      throw new AuthError(`Too many attempts. Try again in ${s} seconds.`);
    }

    const user = (await allUsers()).find(u => u.email === key);
    // Hash even when the user is unknown, so both paths take the same time.
    const hash = await hashPassword(password, user?.salt ?? 'no-user-salt');

    if (!user || !safeEqual(hash, user.passwordHash)) {
      const count = (f?.count ?? 0) + 1;
      failures.set(key, {
        count: count >= MAX_ATTEMPTS ? 0 : count,
        lockedUntil: count >= MAX_ATTEMPTS ? Date.now() + LOCK_MS : 0,
      });
      throw new AuthError('Email or password is incorrect.');
    }

    failures.delete(key);
    await startSession(user.id);
    return toPublic(user);
  },

  async register(fullName: string, email: string, password: string): Promise<PublicUser> {
    const name = fullName.trim();
    const key = normalizeEmail(email);
    const problem =
      (name.length < 2 && 'Enter your full name.') || validateEmail(key) || validatePassword(password);
    if (problem) {
      throw new AuthError(problem);
    }
    if ((await allUsers()).some(u => u.email === key)) {
      throw new AuthError('An account with this email already exists.');
    }

    const salt = randomHex().slice(0, 32);
    const user: StoredUser = {
      id: `u_${randomHex().slice(0, 12)}`,
      fullName: name,
      email: key,
      salt,
      passwordHash: await hashPassword(password, salt),
      avatarColor: '#53452C',
      plan: null,
      booksReadThisYear: 0,
      preferences: { languages: 'English', readingReminders: true, wifiOnlyDownloads: true },
      library: { purchased: [], downloaded: [], favorites: [], progress: {}, purchases: [] },
    };
    await AsyncStorage.setItem(K.users, JSON.stringify([...(await readRegistered()), user]));
    await startSession(user.id);
    return toPublic(user);
  },

  /** The signed-in user from a saved session that has not expired, else null. */
  async restore(): Promise<PublicUser | null> {
    try {
      const raw = await AsyncStorage.getItem(K.session);
      if (!raw) {
        return null;
      }
      const s: Session = JSON.parse(raw);
      const user = s.expiresAt > Date.now() && (await allUsers()).find(u => u.id === s.userId);
      if (!user) {
        await AsyncStorage.removeItem(K.session);
        return null;
      }
      return toPublic(user);
    } catch {
      return null;
    }
  },

  async logout() {
    await AsyncStorage.removeItem(K.session);
  },

  // ---------- per-user library & preferences ----------

  async loadUserData(userId: string): Promise<{ library: UserLibrary; preferences: Preferences }> {
    const saved = await AsyncStorage.getItem(K.data(userId));
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fall through to the seed
      }
    }
    const u = (await allUsers()).find(x => x.id === userId);
    return {
      library: u?.library ?? { purchased: [], downloaded: [], favorites: [], progress: {}, purchases: [] },
      preferences: u?.preferences ?? { languages: 'English', readingReminders: true, wifiOnlyDownloads: true },
    };
  },

  async saveUserData(userId: string, data: { library: UserLibrary; preferences: Preferences }) {
    await AsyncStorage.setItem(K.data(userId), JSON.stringify(data));
  },
};
