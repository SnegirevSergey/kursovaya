import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const games = sqliteTable('games', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  roomCode: text('room_code').notNull(),
  winnerName: text('winner_name'),
  playedAt: text('played_at').default(new Date().toISOString()),
});

export const scores = sqliteTable('scores', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  gameId: integer('game_id'),
  playerName: text('player_name').notNull(),
  score: integer('score').default(0),
  errors: integer('errors').default(0),
});