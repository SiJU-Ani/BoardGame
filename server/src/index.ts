import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import type { RoomState, RoomPlayer } from '@worldopoly/shared';
import type { Token } from '@worldopoly/shared';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// In-memory rooms (will be backed by SQLite in Stage 3)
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

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', rooms: rooms.size, uptime: process.uptime() });
});

io.on('connection', (socket) => {
  console.log(`[Socket] Connected: ${socket.id}`);

  socket.on('room:create', (payload: { hostName: string; hostToken: Token; maxPlayers: number; turnTimeSeconds: number; enableBots: boolean }) => {
    const roomCode = generateRoomCode();
    const playerId = uuidv4();
    const sessionToken = uuidv4();

    const hostPlayer: RoomPlayer = {
      id: playerId,
      name: payload.hostName,
      token: payload.hostToken,
      isReady: true,
      isHost: true,
      isAI: false,
      isConnected: true,
    };

    const room: RoomState = {
      code: roomCode,
      hostId: playerId,
      players: [hostPlayer],
      maxPlayers: payload.maxPlayers,
      turnTimeSeconds: payload.turnTimeSeconds,
      enableBots: payload.enableBots,
      isStarted: false,
      isPaused: false,
    };

    rooms.set(roomCode, room);
    playerSessions.set(sessionToken, { roomId: roomCode, playerId });

    socket.join(roomCode);
    socket.emit('room:created', { roomCode, playerId, sessionToken });
    socket.emit('room:state', room);

    console.log(`[Room] Created: ${roomCode} by ${payload.hostName}`);
  });

  socket.on('room:join', (payload: { roomCode: string; playerName: string; playerToken: Token }) => {
    const room = rooms.get(payload.roomCode);
    if (!room) {
      socket.emit('room:error', { message: 'Room not found' });
      return;
    }
    if (room.players.length >= room.maxPlayers) {
      socket.emit('room:error', { message: 'Room is full' });
      return;
    }
    if (room.isStarted) {
      socket.emit('room:error', { message: 'Game already started' });
      return;
    }

    const playerId = uuidv4();
    const sessionToken = uuidv4();

    const newPlayer: RoomPlayer = {
      id: playerId,
      name: payload.playerName,
      token: payload.playerToken,
      isReady: false,
      isHost: false,
      isAI: false,
      isConnected: true,
    };

    room.players.push(newPlayer);
    playerSessions.set(sessionToken, { roomId: payload.roomCode, playerId });

    socket.join(payload.roomCode);
    socket.emit('room:joined', { roomCode: payload.roomCode, playerId, sessionToken });
    io.to(payload.roomCode).emit('room:state', room);

    console.log(`[Room] ${payload.playerName} joined ${payload.roomCode}`);
  });

  socket.on('room:reconnect', (payload: { roomCode: string; playerId: string; sessionToken: string }) => {
    const session = playerSessions.get(payload.sessionToken);
    if (!session || session.roomId !== payload.roomCode || session.playerId !== payload.playerId) {
      socket.emit('room:error', { message: 'Invalid session' });
      return;
    }

    const room = rooms.get(payload.roomCode);
    if (!room) {
      socket.emit('room:error', { message: 'Room no longer exists' });
      return;
    }

    const player = room.players.find((p) => p.id === payload.playerId);
    if (player) {
      player.isConnected = true;
    }

    socket.join(payload.roomCode);
    socket.emit('room:state', room);
    io.to(payload.roomCode).emit('room:state', room);

    console.log(`[Room] ${player?.name} reconnected to ${payload.roomCode}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n  🎲 Worldopoly Server`);
  console.log(`  ====================`);
  console.log(`  Running on http://localhost:${PORT}`);
  console.log(`  Socket.IO ready`);
  console.log(`  Rooms: ${rooms.size}\n`);
});
