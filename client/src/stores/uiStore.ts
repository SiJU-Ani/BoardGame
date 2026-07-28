import { create } from 'zustand';

type Screen = 'home' | 'create' | 'join' | 'lobby' | 'game';

interface UIState {
  screen: Screen;
  selectedSpace: number | null;
  showPropertyCard: boolean;
  showTradeWindow: boolean;
  showPlayerList: boolean;
  isMuted: boolean;
  setScreen: (screen: Screen) => void;
  setSelectedSpace: (spaceId: number | null) => void;
  setShowPropertyCard: (show: boolean) => void;
  setShowTradeWindow: (show: boolean) => void;
  setShowPlayerList: (show: boolean) => void;
  toggleMute: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  screen: 'home',
  selectedSpace: null,
  showPropertyCard: false,
  showTradeWindow: false,
  showPlayerList: false,
  isMuted: false,
  setScreen: (screen) => set({ screen }),
  setSelectedSpace: (selectedSpace) => set({ selectedSpace }),
  setShowPropertyCard: (showPropertyCard) => set({ showPropertyCard }),
  setShowTradeWindow: (showTradeWindow) => set({ showTradeWindow }),
  setShowPlayerList: (showPlayerList) => set({ showPlayerList }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
}));
