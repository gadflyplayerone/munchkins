import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  at: string;
};

type ChatMemoryState = {
  messagesByNft: Record<string, ChatMessage[]>;
  appendMessage: (nftId: string, message: ChatMessage) => void;
  clearConversation: (nftId: string) => void;
};

const getBrowserStorage = () => {
  if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
    return globalThis.localStorage as Storage;
  }
  return null;
};

const secureStorage = {
  getItem: async (key: string) => {
    try {
      if (await SecureStore.isAvailableAsync()) {
        return SecureStore.getItemAsync(key);
      }
    } catch {
      // fall back
    }
    const webStore = getBrowserStorage();
    return webStore?.getItem(key) ?? null;
  },
  setItem: async (key: string, value: string) => {
    try {
      if (await SecureStore.isAvailableAsync()) {
        return SecureStore.setItemAsync(key, value);
      }
    } catch {
      // fall back
    }
    const webStore = getBrowserStorage();
    webStore?.setItem(key, value);
  },
  removeItem: async (key: string) => {
    try {
      if (await SecureStore.isAvailableAsync()) {
        return SecureStore.deleteItemAsync(key);
      }
    } catch {
      // fall back
    }
    const webStore = getBrowserStorage();
    webStore?.removeItem(key);
  },
};

export const useChatMemory = create<ChatMemoryState>()(
  persist(
    (set) => ({
      messagesByNft: {},
      appendMessage: (nftId, message) =>
        set((state) => ({
          messagesByNft: {
            ...state.messagesByNft,
            [nftId]: [...(state.messagesByNft[nftId] ?? []), message],
          },
        })),
      clearConversation: (nftId) =>
        set((state) => {
          const next = { ...state.messagesByNft };
          delete next[nftId];
          return { messagesByNft: next };
        }),
    }),
    {
      name: 'munchkins-chat-memory',
      storage: createJSONStorage(() => secureStorage),
      version: 1,
    },
  ),
);

export const getConversation = (nftId: string) =>
  useChatMemory.getState().messagesByNft[nftId] ?? [];
