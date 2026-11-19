import { describe, expect, it, vi } from 'vitest';
import { ensurePlayerProfile, normalizeTelegramUser } from './player-profile.js';

const telegramUser = () => ({
  id: 123456789,
  first_name: 'Yuna',
  last_name: 'Example',
  username: 'tea_garden',
  language_code: 'en',
});

function memoryRepository(initial = null) {
  let profile = initial;
  return {
    get: vi.fn(async (id) => profile?.telegramUserId === id ? profile : null),
    insert: vi.fn(async (value) => {
      if (profile) throw new Error('UNIQUE constraint failed');
      profile = value;
    }),
    update: vi.fn(async (id, changes) => {
      if (profile?.telegramUserId === id) profile = { ...profile, ...changes };
    }),
    current: () => profile,
  };
}

describe('Telegram player identity', () => {
  it('normalizes the authenticated Telegram user ID and profile fields', () => {
    expect(normalizeTelegramUser(telegramUser())).toEqual({
      telegramUserId: 123456789,
      firstName: 'Yuna',
      lastName: 'Example',
      username: 'tea_garden',
      languageCode: 'en',
    });
  });

  it.each([
    null,
    {},
    { id: 0, first_name: 'A' },
    { id: Number.MAX_SAFE_INTEGER + 1, first_name: 'A' },
    { id: 123, first_name: '' },
    { id: 123, first_name: 42 },
  ])('rejects untrusted or malformed Telegram identity %j', (user) => {
    expect(() => normalizeTelegramUser(user)).toThrow();
  });

  it('creates one canonical profile for a new Telegram user', async () => {
    const repository = memoryRepository();
    const now = new Date('2026-11-19T08:00:00Z');
    const profile = await ensurePlayerProfile(telegramUser(), repository, now);

    expect(repository.insert).toHaveBeenCalledOnce();
    expect(profile.telegramUserId).toBe(123456789);
    expect(profile.createdAt).toBe(now);
    expect(profile.updatedAt).toBe(now);
  });

  it('refreshes profile metadata without changing the account ID or creation date', async () => {
    const createdAt = new Date('2026-01-01T00:00:00Z');
    const repository = memoryRepository({
      telegramUserId: 123456789,
      firstName: 'Old name',
      lastName: null,
      username: null,
      languageCode: null,
      createdAt,
      updatedAt: createdAt,
    });
    const now = new Date('2026-11-19T08:00:00Z');
    const profile = await ensurePlayerProfile(telegramUser(), repository, now);

    expect(repository.insert).not.toHaveBeenCalled();
    expect(profile.telegramUserId).toBe(123456789);
    expect(profile.firstName).toBe('Yuna');
    expect(profile.createdAt).toBe(createdAt);
    expect(profile.updatedAt).toBe(now);
  });

  it('recovers a concurrent first-login insert by reading the row again', async () => {
    const repository = memoryRepository();
    repository.insert.mockImplementationOnce(async (value) => {
      repository.currentProfile = value;
      // Simulate another invocation winning the unique-key insert.
      const winner = { ...value, firstName: 'Winner' };
      repository.get.mockResolvedValueOnce(null).mockResolvedValueOnce(winner);
      repository.insert.mockRejectedValueOnce(new Error('UNIQUE constraint failed'));
      throw new Error('UNIQUE constraint failed');
    });
    // The second read returns the row created by the competing request.
    repository.get.mockImplementation(async () => ({
      telegramUserId: 123456789,
      firstName: 'Winner',
      lastName: null,
      username: null,
      languageCode: null,
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-01-01T00:00:00Z'),
    }));
    const profile = await ensurePlayerProfile(telegramUser(), repository);
    expect(profile.telegramUserId).toBe(123456789);
    expect(repository.update).toHaveBeenCalledOnce();
  });
});
