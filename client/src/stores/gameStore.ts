import { create } from 'zustand';
import type { GameState } from '@worldopoly/shared';

interface GameStateStore {
  gameState: GameState | null;
  timer: number;
  setGameState: (state: GameState) => void;
  setTimer: (seconds: number) => void;
  reset: () => void;
}

export const useGameStore = create<GameStateStore>((set) => ({
  gameState: null,
  timer: 30,
  setGameState: (gameState) => set({ gameState }),
  setTimer: (timer) => set({ timer }),
  reset: () => set({ gameState: null, timer: 30 }),
}));
