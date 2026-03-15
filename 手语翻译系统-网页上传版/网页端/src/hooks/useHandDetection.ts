import { useEffect, useRef, useState, useCallback } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type { HandGesture } from '../types';

export const useHandDetection = () => {
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks('/mediapipe');
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/models/hand_landmarker.task',
            delegate: 'GPU',  // 优先使用GPU加速
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.5,  // 提高检测阈值
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        if (cancelled) { landmarker.close(); return; }
        landmarkerRef.current = landmarker;
        setIsReady(true);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '初始化失败');
          console.error('HandLandmarker 初始化失败:', err);
        }
      }
    };
    init();
    return () => {
      cancelled = true;
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, []);

  // useCallback 保证引用稳定，避免 SignRecognition useEffect 每帧重建
  const detectHands = useCallback((video: HTMLVideoElement): HandGesture[] => {
    const lm = landmarkerRef.current;
    if (!lm || !isReady) return [];
    try {
      const results = lm.detectForVideo(video, performance.now());
      if (!results.landmarks?.length) return [];
      return results.landmarks.map((landmarks, i) => ({
        landmarks: landmarks.map(p => ({ x: p.x, y: p.y, z: p.z ?? 0 })),
        handedness: results.handednesses?.[i]?.[0]?.categoryName === 'Left' ? 'Left' : 'Right',
      }));
    } catch (err) {
      console.error('手势检测失败:', err);
      return [];
    }
  }, [isReady]);

  return { detectHands, isReady, error };
};
