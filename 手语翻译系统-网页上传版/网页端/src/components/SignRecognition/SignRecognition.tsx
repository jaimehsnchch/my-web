import { useEffect, useRef, useState, useCallback } from 'react';
import { useCamera } from '../../hooks/useCamera';
import { useHandDetection } from '../../hooks/useHandDetection';
import { useAppStore } from '../../stores/appStore';
import { recognizeStatic, DynamicRecognizer } from '../../utils/gestureRecognizer';

const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17],
];

// 时间窗口投票：最近 N 帧中出现最多的结果才输出
const VOTE_WINDOW = 8;  // 增加投票窗口，提高稳定性
// 最低置信度
const MIN_CONF = 0.72;  // 降低阈值，提高灵敏度
// 同一结果最少连续出现次数才触发
const MIN_VOTES = 5;  // 增加最少投票数，减少误识别
// 关键点指数移动平均平滑系数（0=不平滑，1=完全平滑）
const SMOOTH_ALPHA = 0.6;  // 增加平滑度，减少抖动
// 手势消失后多少毫秒清除显示
const CLEAR_DELAY_MS = 2500;  // 延长显示时间

export const SignRecognition = () => {
  const { videoRef, isActive, error: cameraError, startCamera, stopCamera } = useCamera();
  const { detectHands, isReady, error: detectionError } = useHandDetection();
  const { recognitionResults, addRecognitionResult } = useAppStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | undefined>(undefined);

  const [currentText, setCurrentText] = useState('');
  const [pendingText, setPendingText] = useState('');   // 候选词（还没达到投票阈值）
  const [handsDetected, setHandsDetected] = useState(0);
  const [copied, setCopied] = useState(false);

  // 平滑后的关键点（指数移动平均）
  const smoothedRef = useRef<{ x: number; y: number; z: number }[] | null>(null);
  // 投票窗口
  const voteWindowRef = useRef<string[]>([]);
  // 动态识别器
  const dynRef = useRef(new DynamicRecognizer());
  // 当前显示的文字（用 ref 避免 useCallback 依赖）
  const currentTextRef = useRef('');
  // 自动清除定时器
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleToggle = () => {
    if (isActive) {
      stopCamera();
      setHandsDetected(0);
      setCurrentText('');
      setPendingText('');
      currentTextRef.current = '';
      smoothedRef.current = null;
      voteWindowRef.current = [];
      dynRef.current.clear();
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    } else {
      startCamera();
    }
  };

  const processGesture = useCallback((rawLandmarks: { x: number; y: number; z: number }[]) => {
    // ── 1. 指数移动平均平滑关键点 ──────────────────────────────
    if (!smoothedRef.current) {
      smoothedRef.current = rawLandmarks.map(p => ({ ...p }));
    } else {
      smoothedRef.current = smoothedRef.current.map((s, i) => ({
        x: s.x * SMOOTH_ALPHA + rawLandmarks[i].x * (1 - SMOOTH_ALPHA),
        y: s.y * SMOOTH_ALPHA + rawLandmarks[i].y * (1 - SMOOTH_ALPHA),
        z: s.z * SMOOTH_ALPHA + rawLandmarks[i].z * (1 - SMOOTH_ALPHA),
      }));
    }
    const lm = smoothedRef.current;

    // ── 2. 动态识别器喂帧 ──────────────────────────────────────
    dynRef.current.push(lm);

    // ── 3. 静态识别 ────────────────────────────────────────────
    const staticResult = recognizeStatic(lm);

    // ── 4. 动态识别（仅在静态置信度不足时） ───────────────────
    let best = staticResult;
    if (best.confidence < MIN_CONF) {
      const dynResult = dynRef.current.recognize();
      if (dynResult.confidence > best.confidence) best = dynResult;
    }

    // 实时显示候选词
    if (best.confidence >= MIN_CONF) {
      setPendingText(best.text);
    } else {
      setPendingText('');
    }

    // ── 5. 时间窗口投票 ────────────────────────────────────────
    const win = voteWindowRef.current;
    win.push(best.confidence >= MIN_CONF ? best.text : '');
    if (win.length > VOTE_WINDOW) win.shift();

    // 统计窗口内各结果出现次数
    const counts: Record<string, number> = {};
    for (const t of win) if (t) counts[t] = (counts[t] ?? 0) + 1;

    const topText = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (topText && topText[1] >= MIN_VOTES && topText[0] !== currentTextRef.current) {
      const text = topText[0];
      currentTextRef.current = text;
      setCurrentText(text);
      setPendingText('');
      addRecognitionResult({ text, confidence: best.confidence, timestamp: Date.now() });
      dynRef.current.clear();
    }

    // 重置自动清除定时器
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    clearTimerRef.current = setTimeout(() => {
      setCurrentText('');
      currentTextRef.current = '';
    }, CLEAR_DELAY_MS);
  }, [addRecognitionResult]);

  useEffect(() => {
    if (!isActive || !isReady || !videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;

    const processFrame = () => {
      if (!video.videoWidth) { rafRef.current = requestAnimationFrame(processFrame); return; }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // 镜像绘制
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
      ctx.restore();

      const hands = detectHands(video);
      setHandsDetected(hands.length);

      if (hands.length > 0) {
        hands.forEach((hand) => {
          const color = hand.handedness === 'Left' ? '#60a5fa' : '#f472b6';
          const pts = hand.landmarks;
          const mx = (x: number) => (1 - x) * canvas.width;
          const my = (y: number) => y * canvas.height;

          // 连线
          ctx.shadowColor = color; ctx.shadowBlur = 10;
          ctx.strokeStyle = color; ctx.lineWidth = 3;
          HAND_CONNECTIONS.forEach(([a, b]) => {
            ctx.beginPath();
            ctx.moveTo(mx(pts[a].x), my(pts[a].y));
            ctx.lineTo(mx(pts[b].x), my(pts[b].y));
            ctx.stroke();
          });

          // 关键点
          ctx.shadowBlur = 0;
          pts.forEach((pt, i) => {
            const r = i === 0 ? 8 : i % 4 === 0 ? 6 : 4;
            ctx.beginPath();
            ctx.arc(mx(pt.x), my(pt.y), r, 0, 2 * Math.PI);
            ctx.fillStyle = i === 0 ? '#fff' : color;
            ctx.fill();
            if (i === 0) { ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke(); }
          });
        });

        // 只处理第一只手
        processGesture(hands[0].landmarks);
      } else {
        // 没有手时重置平滑和投票，启动清除定时器
        smoothedRef.current = null;
        voteWindowRef.current = [];
        setPendingText('');
        if (!clearTimerRef.current) {
          clearTimerRef.current = setTimeout(() => {
            setCurrentText('');
            currentTextRef.current = '';
            clearTimerRef.current = null;
          }, CLEAR_DELAY_MS);
        }
      }

      rafRef.current = requestAnimationFrame(processFrame);
    };

    processFrame();
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isActive, isReady, detectHands, processGesture]);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* 标题 */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
          style={{ background: 'linear-gradient(135deg, #60a5fa, #818cf8)', boxShadow: '0 4px 16px rgba(96,165,250,0.45)' }}>
          🎥
        </div>
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#1e40af' }}>手语识别</h2>
          <p className="text-base" style={{ color: '#93c5fd' }}>对着摄像头做手势，实时识别</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div className="card overflow-hidden">
            <div className="relative aspect-video"
              style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #0c1445 50%, #1a0533 100%)' }}>
              <video ref={videoRef} autoPlay playsInline muted
                className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none" />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />

              {!isActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
                  <div className="w-32 h-32 rounded-full flex items-center justify-center text-6xl animate-pulse"
                    style={{ background: 'rgba(96,165,250,0.15)', border: '2px solid rgba(96,165,250,0.4)' }}>
                    📹
                  </div>
                  <p className="text-white text-lg font-semibold opacity-70">点击下方按钮开始</p>
                </div>
              )}

              {isActive && (
                <div className="absolute top-4 left-4 flex items-center gap-2 px-4 py-2 rounded-full font-semibold"
                  style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
                  <span className={`w-3 h-3 rounded-full ${handsDetected > 0 ? 'bg-green-400 animate-pulse' : 'bg-yellow-300'}`} />
                  <span className="text-white text-base">
                    {handsDetected > 0 ? `✋ 检测到 ${handsDetected} 只手` : '👀 等待手势...'}
                  </span>
                </div>
              )}

              {currentText && (
                <div className="absolute inset-0 flex items-end justify-center pb-8">
                  <div className="px-10 py-6 rounded-3xl text-center flex flex-col items-center gap-3"
                    style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(14px)' }}>
                    <p className="text-white font-bold" style={{ fontSize: '4.5rem', lineHeight: 1 }}>{currentText}</p>
                    <button onClick={() => handleCopy(currentText)}
                      className="px-5 py-2 rounded-2xl text-base font-semibold transition-all"
                      style={{ background: copied ? 'rgba(52,211,153,0.8)' : 'rgba(255,255,255,0.25)', color: 'white' }}>
                      {copied ? '✅ 已复制' : '📋 复制'}
                    </button>
                  </div>
                </div>
              )}

              {/* 候选词预览（还没确认的识别结果） */}
              {!currentText && pendingText && (
                <div className="absolute inset-0 flex items-end justify-center pb-8">
                  <div className="px-8 py-4 rounded-3xl text-center"
                    style={{ background: 'rgba(0,0,0,0.40)', backdropFilter: 'blur(8px)' }}>
                    <p className="font-bold" style={{ fontSize: '3rem', lineHeight: 1, color: 'rgba(255,255,255,0.55)' }}>
                      {pendingText}
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>识别中...</p>
                  </div>
                </div>
              )}
            </div>

            {/* 控制栏 */}
            <div className="p-5 flex items-center justify-between"
              style={{ background: 'linear-gradient(135deg, #eff6ff, #fdf2f8)' }}>
              <div className="text-base font-semibold" style={{ color: '#60a5fa' }}>
                {!isReady ? '⏳ 模型加载中...' : isActive ? '🟢 识别中（本地推理）' : '⚪ 已停止'}
              </div>
              <button onClick={handleToggle} disabled={!isReady}
                className={`px-8 py-3 rounded-2xl font-bold text-base shadow-lg disabled:opacity-40 disabled:cursor-not-allowed ${
                  isActive ? 'bg-red-400 hover:bg-red-500 text-white' : ''
                }`}
                style={!isActive ? { background: 'linear-gradient(135deg, #60a5fa, #818cf8)', color: 'white', boxShadow: '0 4px 14px rgba(96,165,250,0.4)' } : {}}>
                {isActive ? '⏹ 停止识别' : '▶ 开始识别'}
              </button>
            </div>
          </div>

          {(cameraError || detectionError) && (
            <div className="card p-4 border border-red-200" style={{ background: '#fff1f2' }}>
              <p className="text-red-500 text-base">⚠️ {cameraError || detectionError}</p>
            </div>
          )}
          {!isReady && (
            <div className="card p-4 flex items-center gap-3" style={{ background: '#eff6ff' }}>
              <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-base text-blue-500">正在加载手势识别模型...</span>
            </div>
          )}
        </div>

        {/* 识别历史 */}
        <div className="card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-pink-500">识别历史 💬</h3>
            <span className="text-sm px-3 py-1 rounded-full font-semibold"
              style={{ background: '#fce7f3', color: '#ec4899' }}>
              {recognitionResults.length} 条
            </span>
          </div>
          <div className="space-y-2 flex-1 overflow-y-auto max-h-96">
            {recognitionResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 gap-2">
                <span className="text-4xl">🌸</span>
                <p className="text-base text-pink-300">暂无识别记录</p>
              </div>
            ) : (
              recognitionResults.slice().reverse().map((r, i) => (
                <div key={i} className="p-3 rounded-2xl cursor-pointer hover:brightness-95 transition-all"
                  style={{ background: 'linear-gradient(135deg, #fdf2f8, #eff6ff)' }}
                  onClick={() => handleCopy(r.text)}
                  title="点击复制">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold text-purple-700">{r.text}</p>
                    <span className="text-sm text-pink-300">📋</span>
                  </div>
                  <div className="flex justify-between items-center mt-1.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 rounded-full overflow-hidden" style={{ background: '#fce7f3' }}>
                        <div className="h-full rounded-full"
                          style={{ width: `${r.confidence * 100}%`, background: 'linear-gradient(90deg, #f472b6, #c084fc)' }} />
                      </div>
                      <span className="text-sm text-pink-400">{(r.confidence * 100).toFixed(0)}%</span>
                    </div>
                    <span className="text-sm text-blue-300">{new Date(r.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 支持的手势速查 */}
      <div className="card p-5">
        <h3 className="text-lg font-bold text-blue-500 mb-4">支持的手势 ✋</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {[
            { gesture: '👍', label: '好' },       { gesture: '👎', label: '不好' },
            { gesture: '✊', label: '加油' },      { gesture: '☝️', label: '一 / 我' },
            { gesture: '✌️', label: '二 / 和平' }, { gesture: '🤟', label: '爱' },
            { gesture: '👌', label: 'OK' },        { gesture: '🤙', label: '电话' },
            { gesture: '🖐️', label: '五 / 再见' }, { gesture: '🤞', label: '你' },
            { gesture: '🌊', label: '你好（挥手）'},{ gesture: '🙏', label: '谢谢' },
            { gesture: '🖖', label: '三' },        { gesture: '🖐', label: '四' },
            { gesture: '🤘', label: '六' },        { gesture: '👆', label: '七' },
            { gesture: '🤏', label: '八' },        { gesture: '☝', label: '九' },
            { gesture: '✊', label: '十' },        { gesture: '👋', label: '去/来' },
          ].map(({ gesture, label }) => (
            <div key={label} className="flex flex-col items-center gap-2 px-3 py-3 rounded-2xl hover:scale-105 transition-transform cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #eff6ff, #fdf2f8)' }}
              title={`手势：${label}`}>
              <span className="text-3xl">{gesture}</span>
              <span className="text-sm font-semibold text-purple-600">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
