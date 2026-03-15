import axios from 'axios';
import type { ChatMessage } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// 统一实例：带超时 + 响应拦截器
const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
      return Promise.reject(new Error('请求超时，请检查网络连接后重试'));
    }
    if (!err.response) {
      return Promise.reject(new Error('无法连接到服务器，请稍后重试'));
    }
    const status = err.response?.status;
    if (status === 429) return Promise.reject(new Error('请求过于频繁，请稍后重试'));
    if (status >= 500) return Promise.reject(new Error('服务器暂时出现问题，请稍后重试'));
    return Promise.reject(err);
  }
);

export const chatAPI = {
  async sendMessage(messages: ChatMessage[]): Promise<string> {
    const response = await http.post('/api/chat/send', {
      messages: messages.map(msg => ({ role: msg.role, content: msg.content })),
      stream: false,
    });
    if (response.data.success) return response.data.response;
    throw new Error(response.data.message || '发送失败');
  },

  async explainWord(word: string): Promise<string> {
    const response = await http.post('/api/chat/explain', { word });
    if (response.data.success) return response.data.explanation;
    throw new Error('获取解释失败');
  },

  async correctGesture(description: string): Promise<string> {
    const response = await http.post('/api/chat/correct', { description });
    if (response.data.success) return response.data.correction;
    throw new Error('获取纠正建议失败');
  },

  async getLearningPlan(level: 'beginner' | 'intermediate' | 'advanced'): Promise<string> {
    const response = await http.post('/api/chat/learning-plan', { level });
    if (response.data.success) return response.data.plan;
    throw new Error('获取学习计划失败');
  },
};

export interface VocabularyResponse {
  words: string[];
  total: number;
}

export const recognitionAPI = {
  async recognizeStatic(landmarks: number[][], handedness: string): Promise<{
    text: string;
    confidence: number;
  }> {
    try {
      const response = await http.post('/api/recognition/static', { landmarks, handedness }, { timeout: 3000 });
      return { text: response.data.text, confidence: response.data.confidence };
    } catch {
      return { text: '', confidence: 0 };
    }
  },

  async recognizeSequence(landmarks: number[][], handedness: string): Promise<{
    text: string;
    confidence: number;
  }> {
    try {
      const response = await http.post('/api/recognition/sequence', { landmarks, handedness }, { timeout: 3000 });
      return { text: response.data.text, confidence: response.data.confidence };
    } catch {
      return { text: '', confidence: 0 };
    }
  },

  async clearBuffer(): Promise<void> {
    try {
      await http.post('/api/recognition/clear');
    } catch {
      // 清空缓冲区失败不影响主流程
    }
  },

  async getVocabulary(): Promise<VocabularyResponse | null> {
    try {
      const response = await http.get('/api/recognition/vocabulary');
      return response.data as VocabularyResponse;
    } catch {
      return null;
    }
  },
};
