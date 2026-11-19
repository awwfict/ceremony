const MAX_NAME_LENGTH = 128;
const MAX_USERNAME_LENGTH = 64;
const MAX_LANGUAGE_LENGTH = 16;

/**
 * Accept only the user object supplied in the verified Mini App context or
 * the authenticated Telegram message/widget update. Never accept a client ID.
 */
export function normalizeTelegramUser(user) {
  if (
    !user ||
    !Number.isSafeInteger(user.id) ||
    user.id <= 0 ||
    typeof user.first_name !== 'string' ||
    user.first_name.trim().length === 0 ||
    user.first_name.length > MAX_NAME_LENGTH
  ) {
    throw new TypeError('UNAUTHORIZED_TELEGRAM_USER');
  }

  const optionalString = (value, maxLength) => {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string' || value.length > maxLength) {
      throw new TypeError('INVALID_TELEGRAM_PROFILE');
    }
    return value;
  };

  return {
    telegramUserId: user.id,
    firstName: user.first_name,
    lastName: optionalString(user.last_name, MAX_NAME_LENGTH),
    username: optionalString(user.username, MAX_USERNAME_LENGTH),
    languageCode: optionalString(user.language_code, MAX_LANGUAGE_LENGTH),
  };
}

/**
 * Create or refresh the canonical player record using a trusted Telegram user.
 * Repository methods are injected so this service can be tested without SDK/DB.
 */
export async function ensurePlayerProfile(user, repository, now = new Date()) {
  const identity = normalizeTelegramUser(user);
  const existing = await repository.get(identity.telegramUserId);

  if (!existing) {
    const created = {
      ...identity,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await repository.insert(created);
      return created;
    } catch (error) {
      // Two first-time requests can race. Re-read the row; never swallow an
      // unrelated persistence error.
      const raced = await repository.get(identity.telegramUserId);
      if (!raced) throw error;
      await repository.update(identity.telegramUserId, {
        ...identity,
        updatedAt: now,
      });
      return { ...raced, ...identity, updatedAt: now };
    }
  }

  const changes = {
    ...identity,
    updatedAt: now,
  };
  await repository.update(identity.telegramUserId, changes);
  return { ...existing, ...changes };
}
