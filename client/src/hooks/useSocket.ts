import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents } from '@worldopoly/shared';
import { useSocketStore } from '../stores/socketStore';
import { useLobbyStore } from '../stores/lobbyStore';
import { useGameStore } from '../stores/gameStore';
import { useChatStore } from '../stores/chatStore';

type WorldopolySocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: WorldopolySocket | null = null;

export function getSocket(): WorldopolySocket {
  if (!socket) {
    socket = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
  }
  return socket;
}

export function useSocket() {
  const s = useRef(getSocket());
  const { setConnected, setReconnecting } = useSocketStore();
  const { setRoomState, setRoomCode, setPlayerId, setSessionToken } = useLobbyStore();
  const { setGameState } = useGameStore();
  const { addMessage } = useChatStore();

  useEffect(() => {
    const sock = s.current;

    sock.on('connect', () => {
      setConnected(true);
      setReconnecting(false);
    });

    sock.on('disconnect', () => {
      setConnected(false);
      setReconnecting(true);
    });

    sock.on('room:state', (state) => {
      setRoomState(state);
    });

    sock.on('room:created', (data) => {
      setRoomCode(data.roomCode);
      setPlayerId(data.playerId);
      setSessionToken(data.sessionToken);
      localStorage.setItem('worldopoly-session', JSON.stringify({
        roomCode: data.roomCode,
        playerId: data.playerId,
        sessionToken: data.sessionToken,
      }));
    });

    sock.on('room:joined', (data) => {
      setRoomCode(data.roomCode);
      setPlayerId(data.playerId);
      setSessionToken(data.sessionToken);
      localStorage.setItem('worldopoly-session', JSON.stringify({
        roomCode: data.roomCode,
        playerId: data.playerId,
        sessionToken: data.sessionToken,
      }));
    });

    sock.on('room:error', (data) => {
      console.error('[Room Error]', data.message);
    });

    sock.on('game:state', (state) => {
      setGameState(state);
    });

    sock.on('game:started', () => {
      useLobbyStore.getState().setGameStarted(true);
    });

    sock.on('game:timer', (data) => {
      useGameStore.getState().setTimer(data.secondsLeft);
    });

    sock.on('chat:message', (message) => {
      addMessage(message);
    });

    return () => {
      sock.off('connect');
      sock.off('disconnect');
      sock.off('room:state');
      sock.off('room:created');
      sock.off('room:joined');
      sock.off('room:error');
      sock.off('game:state');
      sock.off('game:started');
      sock.off('game:timer');
      sock.off('chat:message');
    };
  }, []);

  const emit = useCallback(<K extends keyof ClientToServerEvents>(
    event: K,
    ...args: Parameters<ClientToServerEvents[K]>
  ) => {
    s.current.emit(event, ...args);
  }, []);

  return { socket: s.current, emit };
}
