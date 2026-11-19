import { table, integer, text, json, index, uniqueIndex, sql } from 'sdk/db';

/**
 * One authoritative match-3 run per Telegram Widget message.
 * The composite message identity is stored as a stable text key because the
 * same player may have multiple historical game messages.
 */
export const players = table('players', {
  telegramUserId: integer('telegram_user_id').primaryKey(),
  username: text('username'),
  firstName: text('first_name').notNull(),
  lastName: text('last_name'),
  languageCode: text('language_code'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const gameSessions = table('game_sessions', {
  sessionKey: text('session_key').primaryKey(),
  telegramUserId: integer('telegram_user_id').notNull(),
  chatId: integer('chat_id').notNull(),
  messageId: integer('message_id').notNull(),
  board: json('board').notNull(),
  score: integer('score').notNull().default(0),
  moves: integer('moves').notNull(),
  version: integer('version').notNull().default(0),
  status: text('status').notNull().default('active'),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  lockToken: text('lock_token'),
  lockUntil: integer('lock_until', { mode: 'timestamp' }),
}, (t) => ({
  ownerIdx: index('game_sessions_owner_idx').on(t.telegramUserId),
  messageIdx: index('game_sessions_message_idx').on(t.chatId, t.messageId),
  activePlayerUnique: uniqueIndex('game_sessions_one_active_per_player_uq')
    .on(t.telegramUserId).where(sql`${t.status} = 'active'`),
}));


/**
 * A recipe is unique per player by its canonical recipe key.
 * Processing route and ingredient quality are not part of that key.
 */
export const discoveredRecipes = table('discovered_recipes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  telegramUserId: integer('telegram_user_id').notNull(),
  recipeKey: text('recipe_key').notNull(),
  baseIngredientId: text('base_ingredient_id').notNull(),
  additionalIngredientIds: json('additional_ingredient_ids').notNull(),
  teaType: text('tea_type').notNull(),
  discoveredAt: integer('discovered_at', { mode: 'timestamp' }).notNull(),
}, (t) => ({
  playerRecipeUnique: uniqueIndex('discovered_recipes_player_recipe_uq')
    .on(t.telegramUserId, t.recipeKey),
  playerIdx: index('discovered_recipes_player_idx').on(t.telegramUserId),
}));


/**
 * Canonical per-player game state shared by the Widget and Mini App.
 * Widget chat_data remains a compact display projection, not the full state.
 */
export const playerGameStates = table('player_game_states', {
  telegramUserId: integer('telegram_user_id').primaryKey(),
  state: json('state').notNull(),
  version: integer('version').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});
