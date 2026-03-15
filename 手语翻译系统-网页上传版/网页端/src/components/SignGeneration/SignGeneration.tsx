import { useState, useEffect, useRef } from 'react';
import { Hand3DViewer } from '../Hand3DViewer/Hand3DViewer';
import { findSignAnimation, getHandPoseAtTime, signAnimations, type SignAnimation } from '../../utils/signAnimations';

export const SignGeneration = () => {
  const [inputText, setInputText] = useState(() => {
    const w = sessionStorage.getItem('sign_generate_word');
    if (w) { sessionStorage.removeItem('sign_generate_word'); return w; }
    return '';
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAnimation, setCurrentAnimation] = useState<SignAnimation | null>(null);
  const [currentLandmarks, setCurrentLandmarks] = useState<number[][] | undefined>();
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [queue, setQueue] = useState<string[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [notFound, setNotFound] = useState<string[]>([]);
  const animRef = useRef<number | undefined>(undefined);
  const startRef = useRef<number>(0);
  const queueRef = useRef<string[]>([]);
  const queueIdxRef = useRef(0);
  const speedRef = useRef(1.0);
  speedRef.current = playbackSpeed;

  const parseWords = (text: string) => {
    const all = signAnimations.map(a => a.word).sort((a, b) => b.length - a.length);
    const found: string[] = [], missing: string[] = [];
    let rem = text.trim();
    while (rem.length > 0) {
      const m = all.find(w => rem.startsWith(w));
      if (m) { found.push(m); rem = rem.slice(m.length); }
      else { if (rem[0].trim()) missing.push(rem[0]); rem = rem.slice(1); }
    }
    return { found, missing };
  };

  // 词间停顿（毫秒，让手部有时间过渡到下一个姿势）
  const WORD_PAUSE_MS = 350;  // 增加停顿时间，让动画更自然

  const playWord = (words: string[], idx: number) => {
    if (idx >= words.length) {
      setIsPlaying(false);
      setCurrentAnimation(null);
      // 播放完成后显示完成提示
      setTimeout(() => setNotFound([]), 3000);
      return;
    }
    const anim = findSignAnimation(words[idx]);
    if (!anim) { playWord(words, idx + 1); return; }
    setCurrentAnimation(anim); setQueueIndex(idx); queueIdxRef.current = idx;
    startRef.current = Date.now(); setIsPlaying(true);
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const animate = () => {
      const elapsed = (Date.now() - startRef.current) * speedRef.current;
      // 使用缓动函数让动画更流畅
      const progress = Math.min(elapsed / anim.duration, 1);
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      setCurrentLandmarks(getHandPoseAtTime(anim, eased * anim.duration));
      if (elapsed >= anim.duration + WORD_PAUSE_MS) {
        const n = queueIdxRef.current + 1; queueIdxRef.current = n; setQueueIndex(n);
        playWord(queueRef.current, n); return;
      }
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
  };

  const playQueue = (words: string[]) => {
    if (!words.length) return;
    queueRef.current = words; queueIdxRef.current = 0; setQueue(words); setQueueIndex(0); playWord(words, 0);
  };

  useEffect(() => () => { if (animRef.current) cancelAnimationFrame(animRef.current); }, []);

  const handleGenerate = () => {
    if (!inputText.trim()) return;
    const { found, missing } = parseWords(inputText);
    setNotFound(missing);
    if (!found.length) {
      setNotFound([inputText]);
      // 提示用户没有找到匹配的手语
      setTimeout(() => setNotFound([]), 3000);
      return;
    }
    if (animRef.current) cancelAnimationFrame(animRef.current);
    playQueue(found);
  };

  const handleStop = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsPlaying(false); setCurrentLandmarks(undefined); setCurrentAnimation(null); setQueue([]); setQueueIndex(0);
  };

  const handleReplay = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    playQueue(queueRef.current.length > 0 ? queueRef.current : parseWords(inputText).found);
  };

  const speeds = [0.5, 0.75, 1.0, 1.5, 2.0];
  const handleSpeed = () => setPlaybackSpeed(speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length]);

  const [openCat, setOpenCat] = useState<string | null>('问候');

  const catIcons: Record<string, string> = {
    '问候': '👋', '礼貌用语': '🙏', '代词': '👤', '动词': '🏃',
    '形容词': '✨', '数字': '🔢', '家庭': '👨‍👩‍👧', '日常': '🌿',
    '疑问': '❓', '常用': '💬',
  };

  const allCats = Array.from(
    signAnimations.reduce((map, a) => {
      if (!map.has(a.category)) map.set(a.category, []);
      map.get(a.category)!.push(a.word);
      return map;
    }, new Map<string, string[]>())
  ).map(([label, words]) => ({ label, words }));

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
          style={{ background: 'linear-gradient(135deg, #f472b6, #c084fc)', boxShadow: '0 4px 16px rgba(244,114,182,0.45)' }}>
          🤟
        </div>
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#be185d' }}>手语生成</h2>
          <p className="text-base" style={{ color: '#f9a8d4' }}>输入文字，生成 3D 手语动画</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-3">
          <div className="card overflow-hidden">
            <div className="relative aspect-video"
              style={{ background: 'linear-gradient(135deg, #2d1b69 0%, #1a0533 50%, #0c1445 100%)' }}>
              {currentLandmarks ? (
                <Hand3DViewer landmarks={currentLandmarks} isAnimating={isPlaying} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl"
                    style={{ background: 'rgba(244,114,182,0.15)', border: '2px solid rgba(244,114,182,0.4)' }}>
                    🤟
                  </div>
                </div>
              )}

              {currentAnimation && isPlaying && (
                <div className="absolute top-4 left-4 px-4 py-2 rounded-2xl"
                  style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
                  <p className="text-white font-bold text-lg">{currentAnimation.word}</p>
                  <p className="text-pink-300 text-xs">{currentAnimation.description}</p>
                </div>
              )}

              {queue.length > 1 && isPlaying && (
                <div className="absolute bottom-0 left-0 right-0 p-4"
                  style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }}>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {queue.map((w, i) => (
                      <span key={i} className={`px-3 py-1 rounded-xl text-sm font-semibold transition-all ${
                        i === queueIndex ? 'text-white scale-110' :
                        i < queueIndex ? 'text-gray-500 line-through' : 'text-pink-200'
                      }`}
                        style={i === queueIndex ? { background: 'linear-gradient(135deg, #f472b6, #c084fc)' } : {}}>
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 flex items-center justify-between"
              style={{ background: 'linear-gradient(135deg, #fdf2f8, #f5f3ff)' }}>
              <span className="text-sm font-medium text-pink-400">
                {isPlaying ? `🎵 ${currentAnimation?.word}` : queue.length > 0 ? '✅' : '🌸'}
              </span>
              <div className="flex items-center gap-2">
                {isPlaying ? (
                  <>
                    <button onClick={handleStop}
                      className="px-4 py-2 bg-red-400 hover:bg-red-500 text-white rounded-2xl text-sm font-semibold">
                      ⏹ 停止
                    </button>
                    <button onClick={handleSpeed}
                      className="px-3 py-2 rounded-2xl text-sm font-semibold"
                      style={{ background: '#fce7f3', color: '#ec4899' }}>
                      ⚡ {playbackSpeed}x
                    </button>
                  </>
                ) : (
                  <>
                    {queue.length > 0 && (
                      <button onClick={handleReplay}
                        className="px-4 py-2 rounded-2xl text-sm font-semibold"
                        style={{ background: '#ede9fe', color: '#7c3aed' }}>
                        🔄 重播
                      </button>
                    )}
                    <button onClick={handleGenerate} disabled={!inputText.trim()}
                      className="px-5 py-2 text-white rounded-2xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ background: 'linear-gradient(135deg, #f472b6, #c084fc)', boxShadow: '0 4px 14px rgba(244,114,182,0.4)' }}>
                      ▶ 生成手语
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {notFound.length > 0 && (
            <div className="card p-3 flex items-center gap-2" style={{ background: '#fffbeb', borderColor: '#fde68a' }}>
              <span>🌼</span>
              <p className="text-sm text-amber-600">以下字符暂无手语动画，已跳过：{notFound.join('、')}</p>
            </div>
          )}
        </div>

        {/* 输入区 */}
        <div className="card p-4 flex flex-col gap-4">
          <h3 className="font-bold text-pink-500">✏️</h3>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
            placeholder={'你好 谢谢 再见'}
            className="w-full h-28 p-3 rounded-2xl text-sm outline-none resize-none"
            style={{ background: '#fdf2f8', border: '1.5px solid #fbcfe8', color: '#831843' }}
          />

          <div className="space-y-1.5 flex-1 overflow-y-auto">
            {allCats.map(cat => (
              <div key={cat.label} className="rounded-2xl overflow-hidden"
                style={{ border: '1.5px solid #fbcfe8' }}>
                <button
                  onClick={() => setOpenCat(openCat === cat.label ? null : cat.label)}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold"
                  style={{ background: openCat === cat.label ? '#fce7f3' : '#fff5f9', color: '#db2777' }}>
                  <span>{catIcons[cat.label] ?? '🤟'} {cat.label}</span>
                  <span className="flex items-center gap-1.5">
                    <span className="text-xs px-1.5 py-0.5 rounded-full"
                      style={{ background: '#fbcfe8', color: '#be185d' }}>{cat.words.length}</span>
                    <span style={{ color: '#f9a8d4' }}>{openCat === cat.label ? '▲' : '▼'}</span>
                  </span>
                </button>
                {openCat === cat.label && (
                  <div className="flex flex-wrap gap-1.5 p-2.5" style={{ background: '#fff' }}>
                    {cat.words.map(w => (
                      <button key={w} onClick={() => setInputText(p => p + w)}
                        className="px-2.5 py-1 rounded-xl text-sm font-medium transition-all hover:scale-105"
                        style={{ background: '#fce7f3', color: '#db2777' }}>
                        {w}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="p-3 rounded-2xl text-center text-lg"
            style={{ background: 'linear-gradient(135deg, #fdf2f8, #ede9fe)', color: '#9333ea' }}>
            🤟 × {signAnimations.length}
          </div>
        </div>
      </div>
    </div>
  );
};
