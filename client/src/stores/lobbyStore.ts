import { create } from 'zustand';
import type { RoomState } from '@worldopoly/shared';

interface LobbyState {
  roomCode: string;
  playerId: string;
  sessionToken: string;
  roomState: RoomState | null;
  gameStarted: boolean;
  setRoomCode: (code: string) => void;
  setPlayerId: (id: string) => void;
  setSessionToken: (token: string) => void;
  setRoomState: (state: RoomState) => void;
  setGameStarted: (started: boolean) => void;
  reset: () => void;
}

export const useLobbyStore = create<LobbyState>((set) => ({
  roomCode: '',
  playerId: '',
  sessionToken: '',
  roomState: null,
  gameStarted: false,
  setRoomCode: (roomCode) => set({ roomCode }),
  setPlayerId: (playerId) => set({ playerId }),
  setSessionToken: (sessionToken) => set({ sessionToken }),
  setRoomState: (roomState) => set({ roomState }),
  setGameStarted: (gameStarted) => set({ gameStarted }),
  reset: () => set({
    roomCode: '',
    playerId: '',
    sessionToken: '',
    roomState: null,
    gameStarted: false,
  }),
}));
