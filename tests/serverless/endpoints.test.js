import { beforeEach, describe, expect, it, vi } from 'vitest';

const { ensureTelegramPlayer, listTelegramPlayerRecipes } = vi.hoisted(() => ({
  ensureTelegramPlayer: vi.fn(),
  listTelegramPlayerRecipes: vi.fn(),
}));

vi.mock('sdk', () => ({
  EndpointError: class EndpointError extends Error {
    constructor(message, options = {}) {
      super(message);
      this.code = options.code;
    }
  },
}));

vi.mock('../../tgcloud/lib/player-profile-db.js', () => ({
  ensureTelegramPlayer,
}));

vi.mock('../../tgcloud/lib/player-recipes-db.js', () => ({
  listTelegramPlayerRecipes,
}));

import getProfile from '../../tgcloud/endpoints/getProfile.js';
import getCollection from '../../tgcloud/endpoints/getCollection.js';

const telegramUser = {
  id: 24680,
  first_name: 'Yuna',
  username: 'tea_player',
  language_code: 'en',
};

describe('authenticated Mini App endpoints', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ensureTelegramPlayer.mockResolvedValue({
      telegramUserId: telegramUser.id,
      firstName: telegramUser.first_name,
      lastName: null,
      username: telegramUser.username,
      languageCode: telegramUser.language_code,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });
    listTelegramPlayerRecipes.mockResolvedValue([]);
  });

  it('rejects profile requests without Telegram-verified init data', async () => {
    await expect(getProfile({ telegramUserId: telegramUser.id }, {}))
      .rejects.toMatchObject({ code: 'TELEGRAM_AUTH_REQUIRED' });
    expect(ensureTelegramPlayer).not.toHaveBeenCalled();
  });

  it('uses only the verified Telegram user for profile identity', async () => {
    const result = await getProfile(
      { telegramUserId: 99999 },
      { initData: { user: telegramUser } },
    );

    expect(ensureTelegramPlayer).toHaveBeenCalledWith(telegramUser);
    expect(result.telegramUserId).toBe(telegramUser.id);
    expect(result).not.toHaveProperty('initData');
  });

  it('rejects collection requests without Telegram-verified init data', async () => {
    await expect(getCollection({ telegramUserId: telegramUser.id }, null))
      .rejects.toMatchObject({ code: 'TELEGRAM_AUTH_REQUIRED' });
    expect(ensureTelegramPlayer).not.toHaveBeenCalled();
    expect(listTelegramPlayerRecipes).not.toHaveBeenCalled();
  });

  it('loads only the authenticated player collection and ignores caller-supplied IDs', async () => {
    listTelegramPlayerRecipes.mockResolvedValue([{
      recipeKey: 'tea-key',
      baseIngredientId: 'tea-base',
      additionalIngredientIds: ['flower'],
      teaType: 'hot',
      discoveredAt: new Date('2026-02-01T00:00:00.000Z'),
      telegramUserId: 99999,
    }]);

    const result = await getCollection(
      { telegramUserId: 99999 },
      { initData: { user: telegramUser } },
    );

    expect(ensureTelegramPlayer).toHaveBeenCalledWith(telegramUser);
    expect(listTelegramPlayerRecipes).toHaveBeenCalledWith(telegramUser.id);
    expect(result.recipes).toHaveLength(1);
    expect(result.recipes[0]).not.toHaveProperty('telegramUserId');
    expect(result.recipes[0].recipeKey).toBe('tea-key');
  });
});
