import { useEffect, useRef, useState } from 'react';

export const useCamera = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
  };

  const startCamera = async () => {
    // 先停止已有 stream，防止快速重复调用时资源泄漏
    stopCamera();

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('当前浏览器不支持摄像头访问');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: false,
      });

      // 组件可能在 await 期间已卸载，检查 ref 是否还有效
      if (!videoRef.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }

      videoRef.current.srcObject = stream;
      streamRef.current = stream;
      setIsActive(true);
      setError(null);
    } catch (err) {
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError') setError('摄像头权限被拒绝，请在浏览器设置中允许访问');
        else if (err.name === 'NotFoundError') setError('未找到摄像头设备');
        else if (err.name === 'NotReadableError') setError('摄像头被其他应用占用');
        else setError(`摄像头错误：${err.message}`);
      } else {
        setError('无法访问摄像头');
      }
      console.error('摄像头访问失败:', err);
    }
  };

  useEffect(() => {
    return () => { stopCamera(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { videoRef, isActive, error, startCamera, stopCamera };
};
