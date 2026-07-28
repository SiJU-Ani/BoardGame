import type { Server, Socket } from 'socket.io';
import { saveChatMessage } from '../db/save.js';
import { getRoom } from '../rooms/manager.js';
import type { ChatMessage } from '@worldopoly/shared';

let messageIdCounter = 0;

export function handleChat(
  socket: Socket,
  io: Server,
  payload: { message: string },
  playerInfo: { id: string; name: string; roomCode: string }
): void {
  const room = getRoom(playerInfo.roomCode);
  if (!room) return;

  const message: ChatMessage = {
    id: `msg-${++messageIdCounter}-${Date.now()}`,
    playerId: playerInfo.id,
    playerName: playerInfo.name,
    message: payload.message.slice(0, 500),
    timestamp: Date.now(),
    isSystem: false,
  };

  io.to(playerInfo.roomCode).emit('chat:message', message);

  saveChatMessage(playerInfo.roomCode, playerInfo.id, playerInfo.name, payload.message, false);
}

export function sendSystemChat(
  io: Server,
  roomCode: string,
  text: string
): void {
  const message: ChatMessage = {
    id: `sys-${++messageIdCounter}-${Date.now()}`,
    playerId: 'system',
    playerName: 'System',
    message: text,
    timestamp: Date.now(),
    isSystem: true,
  };

  io.to(roomCode).emit('chat:message', message);
}
