import { db } from 'sdk';
import { and, eq } from 'sdk/db';
import { playerGameStates } from '../schema.js';
import {
  compareAndSwapPlayerGameState,
  initializePlayerGameState,
} from './player-game-state.js';

function getState(telegramUserId) {
  return db.select()
    .from(playerGameStates)
    .where(eq(playerGameStates.telegramUserId, telegramUserId))
    .get();
}

export function initializeTelegramPlayerGameState(telegramUserId, state) {
  return initializePlayerGameState({ telegramUserId, state }, {
    get: getState,
    insert: (record) => db.insert(playerGameStates).values(record).run(),
  });
}

export function compareAndSwapTelegramPlayerGameState(telegramUserId, expectedVersion, state) {
  return compareAndSwapPlayerGameState({ telegramUserId, expectedVersion, state }, {
    get: getState,
    compareAndSwap: async (userId, version, nextState, nextVersion, updatedAt) => {
      const result = await db.update(playerGameStates)
        .set({ state: nextState, version: nextVersion, updatedAt })
        .where(and(
          eq(playerGameStates.telegramUserId, userId),
          eq(playerGameStates.version, version),
        ))
        .run();
      return result.rowsAffected === 1;
    },
  });
}

export function getTelegramPlayerGameState(telegramUserId) {
  if (!Number.isSafeInteger(telegramUserId) || telegramUserId <= 0) {
    throw new TypeError('Invalid Telegram player ID');
  }
  return getState(telegramUserId);
}
