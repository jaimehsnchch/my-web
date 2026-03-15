import { useState, useEffect, useRef, useDeferredValue } from 'react';
import { signDictionary, getAllCategories, getWordsByCategory, searchWords, type SignWord } from '../../utils/signDictionary';
import { useAppStore } from '../../stores/appStore';
import { PracticeModal } from './PracticeModal';

const STORAGE_KEY = 'sign_learned_words';

export const LearnCenter = () => {
  const { setMode } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [searchText, setSearchText] = useState('');
  const [selectedWord, setSelectedWord] = useState<SignWord | null>(null);
  const [practiceWord, setPracticeWord] = useState<SignWord | null>(null);
  const [learnedWords, setLearnedWords] = useState<Set<string>>(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? new Set(JSON.parse(s)) : new Set(); }
    catch { return new Set(); }
  });

  // localStorage 防抖写入（500ms），避免每次点击都触发 I/O
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...learnedWords]));
    }, 500);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [learnedWords]);

  // 搜索防抖：useDeferredValue 让搜索计算在空闲时执行，不阻塞输入
  const deferredSearch = useDeferredValue(searchText);

  const categories = getAllCategories();
  const filteredWords = deferredSearch ? searchWords(deferredSearch) : getWordsByCategory(selectedCategory);

  const toggleLearned = (id: string) => setLearnedWords(prev => {
    const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n;
  });

  const handleViewDemo = (word: SignWord) => {
    sessionStorage.setItem('sign_generate_word', word.word); setMode('generation');
  };

  const stats = {
    total: signDictionary.length,
    learned: learnedWords.size,
    pct: signDictionary.length > 0 ? Math.round((learnedWords.size / signDictionary.length) * 100) : 0,
  };

  const diffLabel = (d: string) => d === 'easy' ? '简单' : d === 'medium' ? '中等' : '困难';
  const diffStyle = (d: string): React.CSSProperties =>
    d === 'easy' ? { background: '#dcfce7', color: '#16a34a' } :
    d === 'medium' ? { background: '#fef9c3', color: '#ca8a04' } :
    { background: '#fee2e2', color: '#dc2626' };

  const catIcons: Record<string, string> = {
    '全部':'🌸','问候':'👋','礼貌用语':'🙏','代词':'👤',
    '动词':'⚡','形容词':'🎨','数字':'🔢','家庭':'👨‍👩‍👧',
    '日常':'🏠','疑问':'❓','常用':'💬',
  };

  const statCards = [
    { label: '总词汇', value: stats.total, icon: '📖', bg: '#ede9fe', color: '#7c3aed' },
    { label: '已学习', value: stats.learned, icon: '✅', bg: '#dcfce7', color: '#16a34a' },
    { label: '掌握度', value: `${stats.pct}%`, icon: '🎯', bg: '#fce7f3', color: '#db2777' },
    { label: '剩余', value: stats.total - stats.learned, icon: '📝', bg: '#fef9c3', color: '#ca8a04' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* 标题 */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
          style={{ background: 'linear-gradient(135deg, #fbbf24, #f472b6)', boxShadow: '0 4px 16px rgba(251,191,36,0.45)' }}>
          📚
        </div>
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#92400e' }}>学习中心</h2>
          <p className="text-base" style={{ color: '#fcd34d' }}>手语词汇学习与练习 🌟</p>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCards.map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
              style={{ background: s.bg }}>
              {s.icon}
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
              <p className="text-sm text-gray-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 进度条 */}
      <div className="card p-5">
        <div className="flex justify-between text-base mb-2">
          <span className="font-bold text-pink-500">学习进度 🌈</span>
          <span className="text-pink-400 font-semibold">{stats.learned} / {stats.total}</span>
        </div>
        <div className="w-full rounded-full h-4 overflow-hidden" style={{ background: '#fce7f3' }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${stats.pct}%`, background: 'linear-gradient(90deg, #f472b6, #c084fc, #818cf8)' }} />
        </div>
        <p className="text-sm text-pink-300 mt-2">
          {stats.pct === 0 ? '开始你的手语学习之旅吧！🌱' :
           stats.pct < 30 ? '继续加油，你已经开始了！🌸' :
           stats.pct < 60 ? '进展不错，保持下去！🌺' :
           stats.pct < 90 ? '快完成了，坚持！🌻' : '太棒了，几乎全部掌握！🏆'}
        </p>
      </div>

      {/* 搜索 + 分类 */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2">🔍</span>
          <input type="text" value={searchText} onChange={(e) => setSearchText(e.target.value)}
            placeholder="搜索词汇..."
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl text-sm outline-none"
            style={{ background: '#fdf2f8', border: '1.5px solid #fbcfe8', color: '#831843' }} />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => {
            const active = selectedCategory === cat && !searchText;
            return (
              <button key={cat} onClick={() => { setSelectedCategory(cat); setSearchText(''); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-sm font-semibold transition-all ${
                  active ? 'text-white shadow-md' : 'text-pink-400 hover:text-pink-600'
                }`}
                style={active
                  ? { background: 'linear-gradient(135deg, #f472b6, #c084fc)', boxShadow: '0 4px 12px rgba(244,114,182,0.35)' }
                  : { background: '#fce7f3' }}>
                <span>{catIcons[cat] || '📌'}</span>
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 词汇网格 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filteredWords.map(word => {
          const isLearned = learnedWords.has(word.id);
          return (
            <div key={word.id}
              className={`card p-4 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-200 ${
                selectedWord?.id === word.id ? 'ring-2 ring-pink-400' : ''
              }`}
              style={isLearned ? { borderColor: '#86efac', background: 'rgba(240,253,244,0.9)' } : {}}
              onClick={() => setSelectedWord(word)}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold truncate" style={{ color: '#831843' }}>{word.word}</h3>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <span className="px-2 py-0.5 text-xs rounded-xl font-medium"
                      style={{ background: '#fce7f3', color: '#db2777' }}>{word.category}</span>
                    <span className="px-2 py-0.5 text-xs rounded-xl font-medium" style={diffStyle(word.difficulty)}>
                      {diffLabel(word.difficulty)}
                    </span>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); toggleLearned(word.id); }}
                  className="text-xl ml-2 shrink-0 hover:scale-125 transition-transform">
                  {isLearned ? '✅' : '🔘'}
                </button>
              </div>
              <p className="text-sm mb-3 line-clamp-2 leading-relaxed" style={{ color: '#9d174d' }}>{word.description}</p>
              <div className="flex gap-2">
                <button onClick={(e) => { e.stopPropagation(); handleViewDemo(word); }}
                  className="flex-1 py-2 text-white rounded-2xl text-xs font-semibold"
                  style={{ background: 'linear-gradient(135deg, #f472b6, #c084fc)', boxShadow: '0 3px 10px rgba(244,114,182,0.35)' }}>
                  查看演示 ▶
                </button>
                <button onClick={(e) => { e.stopPropagation(); setPracticeWord(word); }}
                  className="px-3 py-2 rounded-2xl text-xs font-semibold transition-colors"
                  style={isLearned
                    ? { background: '#dcfce7', color: '#16a34a' }
                    : { background: '#ede9fe', color: '#7c3aed' }}>
                  {isLearned ? '已学 ✓' : '🎯 练习'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredWords.length === 0 && (
        <div className="card p-12 text-center">
          <p className="text-4xl mb-3">🌸</p>
          <p className="text-pink-400 mb-4">没有找到相关词汇</p>
          {(searchText || selectedCategory !== '全部') && (
            <button
              onClick={() => { setSearchText(''); setSelectedCategory('全部'); }}
              className="px-4 py-2 rounded-2xl text-sm font-semibold"
              style={{ background: '#fce7f3', color: '#db2777' }}>
              清除筛选
            </button>
          )}
        </div>
      )}

      {/* 详情弹窗 */}
      {selectedWord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(131,24,93,0.3)', backdropFilter: 'blur(6px)' }}
          onClick={() => setSelectedWord(null)}>
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl max-h-[85vh] overflow-y-auto"
            style={{ border: '2px solid #fbcfe8' }}
            onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-5">
              <div>
                <h2 className="text-3xl font-bold" style={{ color: '#831843' }}>{selectedWord.word}</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-3 py-1 text-sm rounded-2xl font-semibold"
                    style={{ background: '#fce7f3', color: '#db2777' }}>{selectedWord.category}</span>
                  <span className="px-3 py-1 text-sm rounded-2xl font-semibold" style={diffStyle(selectedWord.difficulty)}>
                    {diffLabel(selectedWord.difficulty)}
                  </span>
                </div>
              </div>
              <button onClick={() => setSelectedWord(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-pink-400 hover:bg-pink-50 text-xl">×</button>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl" style={{ background: '#fdf2f8' }}>
                <p className="text-xs font-bold text-pink-400 uppercase tracking-wide mb-1">手势描述</p>
                <p style={{ color: '#9d174d' }}>{selectedWord.description}</p>
              </div>
              {selectedWord.usage && (
                <div className="p-4 rounded-2xl" style={{ background: '#eff6ff' }}>
                  <p className="text-xs font-bold text-blue-400 uppercase tracking-wide mb-1">使用场景</p>
                  <p className="text-blue-700">{selectedWord.usage}</p>
                </div>
              )}
              {selectedWord.relatedWords && selectedWord.relatedWords.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-purple-400 uppercase tracking-wide mb-2">相关词汇</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedWord.relatedWords.map(w => (
                      <span key={w} className="px-3 py-1 rounded-2xl text-sm font-medium"
                        style={{ background: '#ede9fe', color: '#7c3aed' }}>{w}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button onClick={() => handleViewDemo(selectedWord)}
                  className="flex-1 py-3 text-white rounded-2xl font-semibold"
                  style={{ background: 'linear-gradient(135deg, #f472b6, #c084fc)', boxShadow: '0 4px 14px rgba(244,114,182,0.4)' }}>
                  ▶ 查看演示
                </button>
                <button onClick={() => { setPracticeWord(selectedWord); setSelectedWord(null); }}
                  className="flex-1 py-3 rounded-2xl font-semibold transition-colors"
                  style={{ background: '#ede9fe', color: '#7c3aed' }}>
                  🎯 练习
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 练习弹窗 */}
      {practiceWord && (
        <PracticeModal
          word={practiceWord}
          onClose={() => setPracticeWord(null)}
          onSuccess={() => { toggleLearned(practiceWord.id); setPracticeWord(null); }}
        />
      )}
    </div>
  );
};
