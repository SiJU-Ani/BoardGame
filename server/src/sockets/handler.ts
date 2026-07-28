import type { Server, Socket } from 'socket.io';
import type { Token, CreateRoomPayload, JoinRoomPayload, ReconnectPayload, ClientToServerEvents } from '@worldopoly/shared';
import {
  createRoom,
  joinRoom,
  reconnectPlayer,
  leaveRoom,
  kickPlayer,
  toggleReady,
  addBot,
  togglePause,
  getRoom,
} from '../rooms/manager.js';
import {
  startGame,
  handleRoll,
  handleBuy,
  handleDeclineBuy,
  handleAuctionBid,
  handleBuild,
  handleMortgage,
  handleUnmortgage,
  handlePayRent,
  handleEndTurn,
  handlePause,
  getGameState,
} from '../game/orchestrator.js';
import { handleChat, sendSystemChat } from './chat.js';

interface PlayerInfo {
  id: string;
  name: string;
  roomCode: string;
  sessionToken: string;
}

const socketPlayers = new Map<string, PlayerInfo>();

export function setupSocketHandlers(io: Server): void {
  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    socket.on('room:create', (payload: CreateRoomPayload) => {
      const { room, playerId, sessionToken } = createRoom(
        payload.hostName,
        payload.hostToken,
        payload.maxPlayers,
        payload.turnTimeSeconds,
        payload.enableBots
      );

      socketPlayers.set(socket.id, {
        id: playerId,
        name: payload.hostName,
        roomCode: room.code,
        sessionToken,
      });

      socket.join(room.code);
      socket.emit('room:created', { roomCode: room.code, playerId, sessionToken });
      socket.emit('room:state', room);

      console.log(`[Room] Created: ${room.code} by ${payload.hostName}`);
    });

    socket.on('room:join', (payload: JoinRoomPayload) => {
      const result = joinRoom(payload.roomCode, payload.playerName, payload.playerToken);
      if ('error' in result) {
        socket.emit('room:error', { message: result.error });
        return;
      }

      socketPlayers.set(socket.id, {
        id: result.playerId,
        name: payload.playerName,
        roomCode: payload.roomCode,
        sessionToken: result.sessionToken,
      });

      socket.join(payload.roomCode);
      socket.emit('room:joined', { roomCode: payload.roomCode, playerId: result.playerId, sessionToken: result.sessionToken });
      io.to(payload.roomCode).emit('room:state', result.room);

      sendSystemChat(io, payload.roomCode, `${payload.playerName} joined the game!`);
      console.log(`[Room] ${payload.playerName} joined ${payload.roomCode}`);
    });

    socket.on('room:reconnect', (payload: ReconnectPayload) => {
      const result = reconnectPlayer(payload.sessionToken);
      if ('error' in result) {
        socket.emit('room:error', { message: result.error });
        return;
      }

      socketPlayers.set(socket.id, {
        id: payload.playerId,
        name: result.room.players.find((p) => p.id === payload.playerId)?.name || 'Unknown',
        roomCode: payload.roomCode,
        sessionToken: payload.sessionToken,
      });

      socket.join(payload.roomCode);
      socket.emit('room:state', result.room);

      const gameState = getGameState(payload.roomCode);
      if (gameState) {
        socket.emit('game:state', gameState);
      }

      io.to(payload.roomCode).emit('room:state', result.room);
      console.log(`[Room] Reconnected to ${payload.roomCode}`);
    });

    socket.on('room:leave', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const result = leaveRoom(info.id);
      socketPlayers.delete(socket.id);
      socket.leave(info.roomCode);

      if (result) {
        if (result.room) {
          io.to(info.roomCode).emit('room:state', result.room);
        }
        sendSystemChat(io, info.roomCode, `${info.name} left the game.`);
      }

      console.log(`[Room] ${info.name} left ${info.roomCode}`);
    });

    socket.on('room:kick', (payload: { playerId: string }) => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const result = kickPlayer(info.id, payload.playerId);
      if ('error' in result) {
        socket.emit('room:error', { message: result.error });
        return;
      }

      io.to(info.roomCode).emit('room:state', result);

      for (const [sid, pInfo] of socketPlayers.entries()) {
        if (pInfo.id === payload.playerId && pInfo.roomCode === info.roomCode) {
          io.to(sid).emit('room:error', { message: 'You have been kicked from the room.' });
          break;
        }
      }
    });

    socket.on('room:ready', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const result = toggleReady(info.id);
      if ('error' in result) {
        socket.emit('room:error', { message: result.error });
        return;
      }

      io.to(info.roomCode).emit('room:state', result);
    });

    socket.on('room:start', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const room = getRoom(info.roomCode);
      if (!room) return;
      if (room.hostId !== info.id) {
        socket.emit('room:error', { message: 'Only the host can start' });
        return;
      }

      const readyCount = room.players.filter((p) => p.isReady || p.isAI).length;
      if (readyCount < 2) {
        socket.emit('room:error', { message: 'Need at least 2 ready players' });
        return;
      }

      const state = startGame(info.roomCode, io, room.turnTimeSeconds);
      if (state) {
        console.log(`[Game] Started in ${info.roomCode}`);
      }
    });

    socket.on('room:addBot', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const result = addBot(info.id);
      if ('error' in result) {
        socket.emit('room:error', { message: result.error });
        return;
      }

      io.to(info.roomCode).emit('room:state', result);
    });

    socket.on('room:pause', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const room = getRoom(info.roomCode);
      if (!room || room.hostId !== info.id) return;

      handlePause(info.roomCode, io);
    });

    socket.on('game:roll', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const room = getRoom(info.roomCode);
      handleRoll(info.roomCode, info.id, io, room?.turnTimeSeconds || 30);
    });

    socket.on('game:buy', (payload: { spaceId: number }) => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const room = getRoom(info.roomCode);
      handleBuy(info.roomCode, info.id, payload.spaceId, io, room?.turnTimeSeconds || 30);
    });

    socket.on('game:declineBuy', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const room = getRoom(info.roomCode);
      handleDeclineBuy(info.roomCode, info.id, io, room?.turnTimeSeconds || 30);
    });

    socket.on('game:auctionBid', (payload: { amount: number }) => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      handleAuctionBid(info.roomCode, info.id, payload.amount, io);
    });

    socket.on('game:build', (payload: { spaceId: number }) => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const room = getRoom(info.roomCode);
      handleBuild(info.roomCode, info.id, payload.spaceId, io, room?.turnTimeSeconds || 30);
    });

    socket.on('game:mortgage', (payload: { spaceId: number }) => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      handleMortgage(info.roomCode, info.id, payload.spaceId, io);
    });

    socket.on('game:unmortgage', (payload: { spaceId: number }) => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      handleUnmortgage(info.roomCode, info.id, payload.spaceId, io);
    });

    socket.on('game:payRent', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const room = getRoom(info.roomCode);
      handlePayRent(info.roomCode, info.id, io, room?.turnTimeSeconds || 30);
    });

    socket.on('game:endTurn', () => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      const room = getRoom(info.roomCode);
      handleEndTurn(info.roomCode, info.id, io, room?.turnTimeSeconds || 30);
    });

    socket.on('game:shortcut', (payload: { takeShortcut: boolean }) => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      if (payload.takeShortcut) {
        sendSystemChat(io, info.roomCode, `${info.name} took a shortcut!`);
      }
      const room = getRoom(info.roomCode);
      handleEndTurn(info.roomCode, info.id, io, room?.turnTimeSeconds || 30);
    });

    socket.on('chat:send', (payload: { message: string }) => {
      const info = socketPlayers.get(socket.id);
      if (!info) return;

      handleChat(socket, io, payload, info);
    });

    socket.on('disconnect', () => {
      const info = socketPlayers.get(socket.id);
      if (info) {
        console.log(`[Socket] Disconnected: ${socket.id} (${info.name})`);
      } else {
        console.log(`[Socket] Disconnected: ${socket.id}`);
      }
    });
  });
}
