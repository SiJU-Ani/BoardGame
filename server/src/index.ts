import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { setupSocketHandlers } from './sockets/handler.js';
import { getDb, closeDb } from './db/connection.js';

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

app.get('/api/health', (_req, res) => {
  const db = getDb();
  const roomCount = db.prepare('SELECT COUNT(*) as count FROM rooms').get() as { count: number };
  res.json({ status: 'ok', rooms: roomCount.count, uptime: process.uptime() });
});

setupSocketHandlers(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n  🎲 Worldopoly Server`);
  console.log(`  ====================`);
  console.log(`  Running on http://localhost:${PORT}`);
  console.log(`  Socket.IO ready`);
  console.log(`  SQLite connected\n`);
});

process.on('SIGINT', () => {
  closeDb();
  process.exit(0);
});

process.on('SIGTERM', () => {
  closeDb();
  process.exit(0);
});
