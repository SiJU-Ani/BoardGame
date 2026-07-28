import { create } from 'zustand';
import type { ChatMessage } from '@worldopoly/shared';

interface ChatState {
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  addMessage: (message) => set((state) => ({
    messages: [...state.messages.slice(-100), message],
  })),
  clearMessages: () => set({ messages: [] }),
}));
