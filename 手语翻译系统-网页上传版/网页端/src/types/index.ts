// 手语识别结果
export interface SignRecognitionResult {
  text: string;
  confidence: number;
  timestamp: number;
}

// 手部关键点
export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

// 手势数据
export interface HandGesture {
  landmarks: HandLandmark[];
  handedness: 'Left' | 'Right';
}

// 动画关键帧
export interface AnimationKeyFrame {
  time: number;           // 相对时间 0-1
  landmarks: number[][];  // 21 个关键点 [x, y, z]
  handedness: 'Left' | 'Right' | 'Both';
}

// 手语词汇
export interface SignWord {
  id: string;
  word: string;
  category: string;
  videoUrl?: string;
  animationData?: {
    keyframes: AnimationKeyFrame[];
    duration: number;
  };
  description?: string;
}

// AI对话消息
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

// 应用模式
export type AppMode = 'recognition' | 'generation' | 'chat' | 'learn';
