jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-sha256', () => ({
  sha256: async (s: string) => require('crypto').createHash('sha256').update(s, 'utf8').digest('hex'),
}));
let mockN = 0;
jest.mock('react-native-uuid', () => ({
  v4: () => `00000000-0000-4000-8000-${String(++mockN).padStart(12, '0')}`,
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '@/shared/data/authService';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('mock auth', () => {
  it('signs in the seeded test users with their passwords', async () => {
    expect((await authService.login('layla@sard.library', 'Sard@2026')).fullName).toBe('Layla Mansour');
    expect((await authService.login(' DEMO@sard.library ', 'Demo@2026')).id).toBe('u_demo');
  });

  it('never returns the hash or salt', async () => {
    const user: any = await authService.login('layla@sard.library', 'Sard@2026');
    expect(user.passwordHash).toBeUndefined();
    expect(user.salt).toBeUndefined();
  });

  it('gives the same message for a wrong password and an unknown email', async () => {
    await expect(authService.login('layla@sard.library', 'wrong-pass1')).rejects.toThrow('Email or password is incorrect.');
    await expect(authService.login('nobody@sard.library', 'Sard@2026')).rejects.toThrow('Email or password is incorrect.');
  });

  it('locks an email after 5 failed attempts', async () => {
    for (let i = 0; i < 5; i++) {
      await expect(authService.login('lock@sard.library', 'nope12345')).rejects.toThrow();
    }
    await expect(authService.login('lock@sard.library', 'nope12345')).rejects.toThrow(/Too many attempts/);
  });

  it('registers a user, stores no plain password, and restores the session', async () => {
    await authService.register('Sami Test', 'sami@example.com', 'Reading42');
    const stored = (await AsyncStorage.getItem('sard:users')) ?? '';
    expect(stored).not.toContain('Reading42');
    expect((await authService.restore())?.email).toBe('sami@example.com');
    await authService.logout();
    expect(await authService.restore()).toBeNull();
    expect((await authService.login('sami@example.com', 'Reading42')).fullName).toBe('Sami Test');
  });

  it('rejects duplicate emails and weak passwords', async () => {
    await expect(authService.register('Layla', 'layla@sard.library', 'Another123')).rejects.toThrow(/already exists/);
    await expect(authService.register('New User', 'new@example.com', 'short')).rejects.toThrow(/8 characters/);
  });

  it('expires old sessions', async () => {
    await authService.login('layla@sard.library', 'Sard@2026');
    const s = JSON.parse((await AsyncStorage.getItem('sard:session'))!);
    await AsyncStorage.setItem('sard:session', JSON.stringify({ ...s, expiresAt: Date.now() - 1 }));
    expect(await authService.restore()).toBeNull();
  });
});
