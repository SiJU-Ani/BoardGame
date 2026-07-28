import { v4 as uuidv4 } from 'uuid';
import type { RoomState, RoomPlayer, Token } from '@worldopoly/shared';
import { ALL_TOKENS } from '@worldopoly/shared';
import { getDb } from '../db/connection.js';

const rooms = new Map<string, RoomState>();
const playerSessions = new Map<string, { roomId: string; playerId: string }>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function createRoom(
  hostName: string,
  hostToken: Token,
  maxPlayers: number,
  turnTimeSeconds: number,
  enableBots: boolean
): { room: RoomState; playerId: string; sessionToken: string } {
  const roomCode = generateRoomCode();
  const playerId = uuidv4();
  const sessionToken = uuidv4();

  const hostPlayer: RoomPlayer = {
    id: playerId,
    name: hostName,
    token: hostToken,
    isReady: true,
    isHost: true,
    isAI: false,
    isConnected: true,
  };

  const room: RoomState = {
    code: roomCode,
    hostId: playerId,
    players: [hostPlayer],
    maxPlayers,
    turnTimeSeconds,
    enableBots,
    isStarted: false,
    isPaused: false,
  };

  rooms.set(roomCode, room);
  playerSessions.set(sessionToken, { roomId: roomCode, playerId });

  const db = getDb();
  db.prepare(`
    INSERT INTO rooms (code, host_id, max_players, turn_time_seconds, enable_bots)
    VALUES (?, ?, ?, ?, ?)
  `).run(roomCode, playerId, maxPlayers, turnTimeSeconds, enableBots ? 1 : 0);

  db.prepare(`
    INSERT INTO room_players (id, room_code, name, token, is_ready, is_host, session_token)
    VALUES (?, ?, ?, ?, 1, 1, ?)
  `).run(playerId, roomCode, hostName, hostToken, sessionToken);

  return { room, playerId, sessionToken };
}

export function joinRoom(
  roomCode: string,
  playerName: string,
  playerToken: Token
): { room: RoomState; playerId: string; sessionToken: string } | { error: string } {
  const room = rooms.get(roomCode);
  if (!room) return { error: 'Room not found' };
  if (room.players.length >= room.maxPlayers) return { error: 'Room is full' };
  if (room.isStarted) return { error: 'Game already started' };

  const takenTokens = room.players.map((p) => p.token);
  if (takenTokens.includes(playerToken)) return { error: 'Token already taken' };

  const playerId = uuidv4();
  const sessionToken = uuidv4();

  const newPlayer: RoomPlayer = {
    id: playerId,
    name: playerName,
    token: playerToken,
    isReady: false,
    isHost: false,
    isAI: false,
    isConnected: true,
  };

  room.players.push(newPlayer);
  playerSessions.set(sessionToken, { roomId: roomCode, playerId });

  const db = getDb();
  db.prepare(`
    INSERT INTO room_players (id, room_code, name, token, session_token)
    VALUES (?, ?, ?, ?, ?)
  `).run(playerId, roomCode, playerName, playerToken, sessionToken);

  return { room, playerId, sessionToken };
}

export function reconnectPlayer(
  sessionToken: string
): { room: RoomState; playerId: string } | { error: string } {
  const session = playerSessions.get(sessionToken);
  if (!session) return { error: 'Invalid session' };

  const room = rooms.get(session.roomId);
  if (!room) return { error: 'Room no longer exists' };

  const player = room.players.find((p) => p.id === session.playerId);
  if (!player) return { error: 'Player not found in room' };

  player.isConnected = true;

  return { room, playerId: session.playerId };
}

export function leaveRoom(playerId: string): { room: RoomState | null; roomCode: string } | null {
  let foundRoomCode = '';
  let room: RoomState | null = null;

  for (const [code, r] of rooms.entries()) {
    const playerIndex = r.players.findIndex((p) => p.id === playerId);
    if (playerIndex !== -1) {
      foundRoomCode = code;
      room = r;
      break;
    }
  }

  if (!room) return null;

  room.players = room.players.filter((p) => p.id !== playerId);

  if (room.players.length === 0) {
    rooms.delete(foundRoomCode);
    const db = getDb();
    db.prepare('DELETE FROM rooms WHERE code = ?').run(foundRoomCode);
    return { room: null, roomCode: foundRoomCode };
  }

  if (room.hostId === playerId) {
    const newHost = room.players[0];
    newHost.isHost = true;
    room.hostId = newHost.id;
  }

  const db = getDb();
  db.prepare('DELETE FROM room_players WHERE id = ?').run(playerId);

  return { room, roomCode: foundRoomCode };
}

export function kickPlayer(hostId: string, targetId: string): RoomState | { error: string } {
  for (const [, room] of rooms.entries()) {
    if (room.hostId !== hostId) continue;
    const targetIndex = room.players.findIndex((p) => p.id === targetId);
    if (targetIndex === -1) return { error: 'Player not found' };
    if (room.players[targetIndex].isHost) return { error: 'Cannot kick the host' };

    room.players.splice(targetIndex, 1);

    const db = getDb();
    db.prepare('DELETE FROM room_players WHERE id = ?').run(targetId);

    return room;
  }
  return { error: 'Room not found' };
}

export function toggleReady(playerId: string): RoomState | { error: string } {
  for (const [, room] of rooms.entries()) {
    const player = room.players.find((p) => p.id === playerId);
    if (player) {
      player.isReady = !player.isReady;
      const db = getDb();
      db.prepare('UPDATE room_players SET is_ready = ? WHERE id = ?').run(player.isReady ? 1 : 0, playerId);
      return room;
    }
  }
  return { error: 'Player not found' };
}

export function addBot(hostId: string): RoomState | { error: string } {
  for (const [, room] of rooms.entries()) {
    if (room.hostId !== hostId) continue;
    if (!room.enableBots) return { error: 'Bots are disabled' };
    if (room.players.length >= room.maxPlayers) return { error: 'Room is full' };

    const usedTokens = room.players.map((p) => p.token);
    const availableToken = ALL_TOKENS.find((t) => !usedTokens.includes(t));
    if (!availableToken) return { error: 'No tokens available' };

    const botId = uuidv4();
    const botNames = ['AlphaBot', 'BetaBot', 'GammaBot', 'DeltaBot', 'EpsilonBot', 'ZetaBot'];
    const botName = botNames.find((n) => !room.players.map((p) => p.name).includes(n)) || `Bot-${botId.slice(0, 4)}`;

    const bot: RoomPlayer = {
      id: botId,
      name: botName,
      token: availableToken,
      isReady: true,
      isHost: false,
      isAI: true,
      isConnected: true,
    };

    room.players.push(bot);

    const db = getDb();
    db.prepare(`
      INSERT INTO room_players (id, room_code, name, token, is_ready, is_ai)
      VALUES (?, ?, ?, ?, 1, 1)
    `).run(botId, room.code, botName, availableToken);

    return room;
  }
  return { error: 'Room not found' };
}

export function togglePause(hostId: string): RoomState | { error: string } {
  for (const [, room] of rooms.entries()) {
    if (room.hostId !== hostId) continue;
    room.isPaused = !room.isPaused;
    const db = getDb();
    db.prepare('UPDATE rooms SET is_paused = ? WHERE code = ?').run(room.isPaused ? 1 : 0, room.code);
    return room;
  }
  return { error: 'Room not found' };
}

export function getRoom(roomCode: string): RoomState | undefined {
  return rooms.get(roomCode);
}

export function setRoomStarted(roomCode: string): void {
  const room = rooms.get(roomCode);
  if (room) {
    room.isStarted = true;
    const db = getDb();
    db.prepare('UPDATE rooms SET is_started = 1 WHERE code = ?').run(roomCode);
  }
}

export function getPlayerSession(playerId: string): { roomId: string; playerId: string } | undefined {
  for (const [, session] of playerSessions.entries()) {
    if (session.playerId === playerId) return session;
  }
  return undefined;
}
