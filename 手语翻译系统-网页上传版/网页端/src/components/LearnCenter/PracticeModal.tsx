import { useEffect, useRef, useState, useCallback } from 'react';
import { useCamera } from '../../hooks/useCamera';
import { useHandDetection } from '../../hooks/useHandDetection';
import { recognitionAPI } from '../../utils/api';
import type { SignWord } from '../../utils/signDictionary';

const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17],
];

interface Props {
  word: SignWord;
  onClose: () => void;
  onSuccess: () => void;
}

export const PracticeModal = ({ word, onClose, onSuccess }: Props) => {
  const { videoRef, isActive, startCamera, stopCamera } = useCamera();
  const { detectHands, isReady } = useHandDetection();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | undefined>(undefined);
  const lastCallRef = useRef(0);
  const pendingRef = useRef({ text: '', count: 0 });
  const [result, setResult] = useState('');
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // 成功后倒计时关闭（必须在 return 之前）
  useEffect(() => {
    if (!success) return;
    setCountdown(3);
    const t = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(t); onSuccess(); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [success, onSuccess]);

  const tryRecognize = useCallback(async (landmarks: number[][], handedness: string) => {
    const now = Date.now();
    if (now - lastCallRef.current < 600) return;
    lastCallRef.current = now;
    // 先静态识别，置信度不足时再补序列识别
    const r = await recognitionAPI.recognizeStatic(landmarks, handedness);
    let best = r;
    if (!r.text || r.confidence < 0.8) {
      const sr = await recognitionAPI.recognizeSequence(landmarks, handedness);
      if (sr.text && sr.confidence >= 0.8) best = sr;
    }
    if (!best.text || best.confidence < 0.6) return;
    setResult(best.text);
    const p = pendingRef.current;
    if (p.text === best.text) {
      p.count++;
      if (p.count >= 5 && best.text === word.word) setSuccess(true);
    } else {
      pendingRef.current = { text: best.text, count: 1 };
    }
  }, [word.word]);

  useEffect(() => {
    if (!isActive || !isReady || !videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    const loop = () => {
      if (!video.videoWidth) { animRef.current = requestAnimationFrame(loop); return; }
      canvas.width = video.videoWidth; canvas.height = video.videoHeight;
      ctx.save(); ctx.scale(-1, 1); ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height); ctx.restore();
      const hands = detectHands(video);
      if (hands.length > 0) {
        const h = hands[0];
        const pts = h.landmarks;
        const mx = (x: number) => (1 - x) * canvas.width;
        const my = (y: number) => y * canvas.height;
        ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 2.5; ctx.shadowColor = '#f472b6'; ctx.shadowBlur = 8;
        HAND_CONNECTIONS.forEach(([a, b]) => {
          ctx.beginPath(); ctx.moveTo(mx(pts[a].x), my(pts[a].y)); ctx.lineTo(mx(pts[b].x), my(pts[b].y)); ctx.stroke();
        });
        ctx.shadowBlur = 0;
        pts.forEach((pt, i) => {
          ctx.beginPath(); ctx.arc(mx(pt.x), my(pt.y), i === 0 ? 7 : 3.5, 0, 2 * Math.PI);
          ctx.fillStyle = i === 0 ? '#fff' : '#f472b6'; ctx.fill();
        });
        tryRecognize(pts.map((p: any) => [p.x, p.y, p.z]), h.handedness);
      }
      animRef.current = requestAnimationFrame(loop);
    };
    loop();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [isActive, isReady, detectHands, tryRecognize]);

  const handleClose = () => { stopCamera(); onClose(); };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="practice-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(131,24,93,0.35)', backdropFilter: 'blur(8px)' }}
      onClick={handleClose}>
      <div className="bg-white rounded-3xl overflow-hidden w-full max-w-lg shadow-2xl"
        style={{ border: '2px solid #fbcfe8' }}
        onClick={e => e.stopPropagation()}>

        {/* 顶部目标词 */}
        <div className="p-5 flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, #fdf2f8, #eff6ff)' }}>
          <div>
            <p className="text-xs text-pink-400 font-semibold mb-1">练习词汇</p>
            <p id="practice-title" className="text-4xl font-bold" style={{ color: '#831843' }}>{word.word}</p>
            <p className="text-sm text-pink-300 mt-1">{word.description}</p>
          </div>
          <button onClick={handleClose} aria-label="关闭练习"
            className="w-9 h-9 flex items-center justify-center rounded-full text-pink-400 hover:bg-pink-50 text-xl">×</button>
        </div>

        {/* 摄像头区域 */}
        <div className="relative aspect-video bg-gray-900">
          <video ref={videoRef} autoPlay playsInline muted
            className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none" />
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover"
            aria-hidden="true" />

          {!isActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="text-5xl animate-pulse" aria-hidden="true">📹</div>
              <button onClick={startCamera}
                className="px-6 py-2.5 rounded-2xl text-white font-semibold text-sm"
                style={{ background: 'linear-gradient(135deg, #f472b6, #c084fc)' }}>
                ▶ 开始练习
              </button>
            </div>
          )}

          {/* 识别结果浮层 */}
          {isActive && result && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center"
              aria-live="polite" aria-atomic="true">
              <div className="px-5 py-2 rounded-2xl text-lg font-bold transition-all text-white"
                style={{
                  background: result === word.word ? 'rgba(52,211,153,0.85)' : 'rgba(0,0,0,0.55)',
                  backdropFilter: 'blur(8px)',
                }}>
                {result}
              </div>
            </div>
          )}

          {/* 成功遮罩 */}
          {success && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3"
              style={{ background: 'rgba(52,211,153,0.85)' }}
              role="status" aria-live="assertive">
              <p className="text-6xl" aria-hidden="true">🎉</p>
              <p className="text-white text-2xl font-bold">太棒了！</p>
              <p className="text-white text-sm">{countdown} 秒后关闭...</p>
            </div>
          )}
        </div>

        {/* 底部提示 */}
        <div className="p-4 text-center text-sm" style={{ color: '#f9a8d4' }}
          aria-live="polite">
          {!isReady ? '⏳ 加载模型中...' : isActive ? `做出「${word.word}」的手势` : '点击开始练习'}
        </div>
      </div>
    </div>
  );
};
