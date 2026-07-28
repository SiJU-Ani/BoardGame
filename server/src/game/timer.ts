import type { Server } from 'socket.io';

interface TimerEntry {
  timeout: ReturnType<typeof setTimeout>;
  interval: ReturnType<typeof setInterval>;
  endTime: number;
}

const timers = new Map<string, TimerEntry>();

export function startTurnTimer(
  roomCode: string,
  io: Server,
  timeSeconds: number,
  onTimeout: () => void
): void {
  clearTurnTimer(roomCode);

  const endTime = Date.now() + timeSeconds * 1000;

  const interval = setInterval(() => {
    const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    io.to(roomCode).emit('game:timer', { secondsLeft: remaining });
    if (remaining <= 0) {
      clearInterval(interval);
    }
  }, 1000);

  const timeout = setTimeout(() => {
    clearTurnTimer(roomCode);
    onTimeout();
  }, timeSeconds * 1000);

  timers.set(roomCode, { timeout, interval, endTime });
}

export function clearTurnTimer(roomCode: string): void {
  const entry = timers.get(roomCode);
  if (entry) {
    clearTimeout(entry.timeout);
    clearInterval(entry.interval);
    timers.delete(roomCode);
  }
}

export function getRemainingTime(roomCode: string): number {
  const entry = timers.get(roomCode);
  if (!entry) return 0;
  return Math.max(0, Math.ceil((entry.endTime - Date.now()) / 1000));
}
