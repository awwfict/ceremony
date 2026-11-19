function validPlayerId(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function validTimestamp(value) {
  return value instanceof Date && Number.isFinite(value.getTime());
}

function cloneState(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw new TypeError('Player game state must be an object');
  }
  const prototype = Object.getPrototypeOf(state);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError('Player game state must be a plain object');
  }
  const serialized = JSON.stringify(state);
  if (typeof serialized !== 'string') {
    throw new TypeError('Player game state must be JSON serializable');
  }
  const cloned = JSON.parse(serialized);
  if (!cloned || typeof cloned !== 'object' || Array.isArray(cloned)) {
    throw new TypeError('Player game state must serialize to an object');
  }
  return cloned;
}

function validateRepository(repository, methods) {
  return repository && methods.every((method) => typeof repository[method] === 'function');
}

/**
 * Create the canonical player state from an explicit server-owned initial state.
 * No gameplay defaults or economy values are invented here.
 */
export async function initializePlayerGameState(
  { telegramUserId, state, now = new Date() },
  repository,
) {
  if (
    !validPlayerId(telegramUserId) ||
    !validTimestamp(now) ||
    !validateRepository(repository, ['get', 'insert'])
  ) {
    throw new TypeError('Invalid player game state initialization');
  }

  const existing = await repository.get(telegramUserId);
  if (existing) return { created: false, state: existing };

  const record = {
    telegramUserId,
    state: cloneState(state),
    version: 0,
    updatedAt: now,
  };

  try {
    await repository.insert(record);
    return { created: true, state: record };
  } catch (error) {
    const winner = await repository.get(telegramUserId);
    if (winner) return { created: false, state: winner };
    throw error;
  }
}

/** Update the canonical state with optimistic version checking. */
export async function compareAndSwapPlayerGameState(
  { telegramUserId, expectedVersion, state, now = new Date() },
  repository,
) {
  if (
    !validPlayerId(telegramUserId) ||
    !Number.isSafeInteger(expectedVersion) || expectedVersion < 0 ||
    expectedVersion >= Number.MAX_SAFE_INTEGER ||
    !validTimestamp(now) ||
    !validateRepository(repository, ['get', 'compareAndSwap'])
  ) {
    throw new TypeError('Invalid player game state update');
  }

  const nextState = cloneState(state);
  const nextVersion = expectedVersion + 1;
  const updated = await repository.compareAndSwap(
    telegramUserId,
    expectedVersion,
    nextState,
    nextVersion,
    now,
  );

  if (updated) {
    return { ok: true, state: nextState, version: nextVersion, updatedAt: now };
  }

  const current = await repository.get(telegramUserId);
  return current
    ? { ok: false, code: 'STALE_STATE', current }
    : { ok: false, code: 'STATE_NOT_FOUND', current: null };
}
