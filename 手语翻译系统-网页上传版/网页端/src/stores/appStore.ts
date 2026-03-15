import { create } from 'zustand';
import type { AppMode, SignRecognitionResult, ChatMessage } from '../types';

const MAX_RECOGNITION_RESULTS = 200;
const MAX_CHAT_MESSAGES = 100;

interface AppState {
  // 应用模式
  mode: AppMode;
  setMode: (mode: AppMode) => void;

  // 手语识别
  recognitionResults: SignRecognitionResult[];
  addRecognitionResult: (result: SignRecognitionResult) => void;
  clearRecognitionResults: () => void;

  // AI对话
  chatMessages: ChatMessage[];
  addChatMessage: (message: ChatMessage) => void;
  clearChatMessages: () => void;

  // 摄像头状态
  isCameraActive: boolean;
  setCameraActive: (active: boolean) => void;

  // 加载状态
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  mode: 'recognition',
  setMode: (mode) => set({ mode }),

  recognitionResults: [],
  addRecognitionResult: (result) =>
    set((state) => ({
      recognitionResults: state.recognitionResults.length >= MAX_RECOGNITION_RESULTS
        ? [...state.recognitionResults.slice(1), result]
        : [...state.recognitionResults, result],
    })),
  clearRecognitionResults: () => set({ recognitionResults: [] }),

  chatMessages: [],
  addChatMessage: (message) =>
    set((state) => ({
      chatMessages: state.chatMessages.length >= MAX_CHAT_MESSAGES
        ? [...state.chatMessages.slice(1), message]
        : [...state.chatMessages, message],
    })),
  clearChatMessages: () => set({ chatMessages: [] }),

  isCameraActive: false,
  setCameraActive: (active) => set({ isCameraActive: active }),

  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),
}));
