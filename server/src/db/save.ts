import { getDb } from './connection.js';
import type { GameState } from '@worldopoly/shared';

export function saveGame(gameId: string, roomCode: string, state: GameState): void {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM games WHERE id = ?').get(gameId);

  if (existing) {
    db.prepare(`
      UPDATE games SET state = ?, current_player_index = ?, turn_number = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      JSON.stringify(state),
      state.currentPlayerIndex,
      state.turnNumber,
      gameId
    );
  } else {
    db.prepare(`
      INSERT INTO games (id, room_code, state, current_player_index, turn_number)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      gameId,
      roomCode,
      JSON.stringify(state),
      state.currentPlayerIndex,
      state.turnNumber
    );
  }
}

export function loadGame(gameId: string): GameState | null {
  const db = getDb();
  const row = db.prepare('SELECT state FROM games WHERE id = ?').get(gameId) as { state: string } | undefined;
  if (!row) return null;
  return JSON.parse(row.state) as GameState;
}

export function loadGameByRoom(roomCode: string): { gameId: string; state: GameState } | null {
  const db = getDb();
  const row = db.prepare('SELECT id, state FROM games WHERE room_code = ? AND is_finished = 0').get(roomCode) as { id: string; state: string } | undefined;
  if (!row) return null;
  return { gameId: row.id, state: JSON.parse(row.state) as GameState };
}

export function markGameFinished(gameId: string, winnerId: string | null): void {
  const db = getDb();
  db.prepare('UPDATE games SET is_finished = 1, winner_id = ?, updated_at = datetime(\'now\') WHERE id = ?')
    .run(winnerId, gameId);
}

export function logGameEvent(gameId: string, eventType: string, playerId: string | null, data: Record<string, unknown>): void {
  const db = getDb();
  db.prepare('INSERT INTO game_events (game_id, event_type, player_id, data) VALUES (?, ?, ?, ?)')
    .run(gameId, eventType, playerId, JSON.stringify(data));
}

export function saveChatMessage(roomCode: string, playerId: string, playerName: string, message: string, isSystem: boolean): void {
  const db = getDb();
  db.prepare('INSERT INTO chat_messages (room_code, player_id, player_name, message, is_system) VALUES (?, ?, ?, ?, ?)')
    .run(roomCode, playerId, playerName, message, isSystem ? 1 : 0);
}
