import type { ReactNode } from 'react';
import { useAppStore } from '../../stores/appStore';

interface LayoutProps { children: ReactNode; }

const modes = [
  { id: 'recognition' as const, label: '手语识别', icon: '🎥' },
  { id: 'generation'  as const, label: '手语生成', icon: '🤟' },
  { id: 'chat'        as const, label: 'AI 助手',  icon: '✨' },
  { id: 'learn'       as const, label: '学习中心', icon: '📚' },
];

const tabColors: Record<string, string> = {
  recognition: 'linear-gradient(135deg, #60a5fa, #818cf8)',
  generation:  'linear-gradient(135deg, #f472b6, #c084fc)',
  chat:        'linear-gradient(135deg, #34d399, #60a5fa)',
  learn:       'linear-gradient(135deg, #fbbf24, #f472b6)',
};

export const Layout = ({ children }: LayoutProps) => {
  const { mode, setMode } = useAppStore();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass sticky top-0 z-50 border-b border-white/60"
        style={{ boxShadow: '0 2px 20px rgba(244,114,182,0.12)' }}>
        <div className="max-w-5xl mx-auto px-4 h-20 flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
              style={{ background: 'linear-gradient(135deg, #f472b6, #c084fc)', boxShadow: '0 4px 16px rgba(244,114,182,0.45)' }}>
              🤟
            </div>
            <span className="text-xl font-bold hidden sm:block" style={{ color: '#be185d' }}>手语翻译</span>
          </div>

          {/* 导航 */}
          <nav className="flex items-center gap-2" role="navigation" aria-label="主导航">
            {modes.map((m) => {
              const active = mode === m.id;
              return (
                <button key={m.id} onClick={() => setMode(m.id)}
                  aria-label={m.label}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center gap-1 px-4 py-2 rounded-2xl font-semibold transition-all ${
                    active ? 'text-white shadow-lg scale-105' : 'text-pink-400 hover:bg-pink-50 hover:scale-105'
                  }`}
                  style={active ? { background: tabColors[m.id], boxShadow: '0 4px 14px rgba(244,114,182,0.35)' } : {}}>
                  <span className="text-2xl" aria-hidden="true">{m.icon}</span>
                  <span className="text-xs font-semibold">{m.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
};
