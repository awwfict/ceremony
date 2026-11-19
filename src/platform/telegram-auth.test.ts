import { afterEach, describe, expect, it, vi } from 'vitest';
import { authenticateWithTelegram } from './telegram-auth.js';

describe('Telegram Mini App authentication', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses the authenticated Serverless profile without sending a client user ID', async () => {
    const profile = {
      telegramUserId: 123,
      firstName: 'Tea',
      lastName: null,
      username: null,
      languageCode: 'en',
      createdAt: '2026-11-19T08:00:00.000Z',
    };
    const call = vi.fn((_name, _input, callback) => callback(null, profile));
    const ready = vi.fn();
    vi.stubGlobal('window', {
      Telegram: { WebApp: { ready, Serverless: { call } } },
    });

    await expect(authenticateWithTelegram()).resolves.toEqual(profile);
    expect(ready).toHaveBeenCalledOnce();
    expect(call).toHaveBeenCalledWith('getProfile', {}, expect.any(Function));
  });

  it('returns preview mode when opened outside Telegram', async () => {
    vi.stubGlobal('window', {});
    await expect(authenticateWithTelegram()).resolves.toBeNull();
  });

  it('rejects an unauthorized Serverless call', async () => {
    const call = vi.fn((_name, _input, callback) => {
      callback({ message: 'Unauthorized', type: 'UNAUTHORIZED' });
    });
    vi.stubGlobal('window', {
      Telegram: { WebApp: { ready: vi.fn(), Serverless: { call } } },
    });

    await expect(authenticateWithTelegram()).rejects.toThrow('Unauthorized');
  });

  it('rejects malformed profile data', async () => {
    const call = vi.fn((_name, _input, callback) => callback(null, { telegramUserId: '123' }));
    vi.stubGlobal('window', {
      Telegram: { WebApp: { ready: vi.fn(), Serverless: { call } } },
    });

    await expect(authenticateWithTelegram()).rejects.toThrow('profile is invalid');
  });
});
