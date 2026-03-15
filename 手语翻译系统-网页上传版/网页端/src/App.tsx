import { Component, type ReactNode } from 'react';
import { Layout } from './components/Layout/Layout';
import { SignRecognition } from './components/SignRecognition/SignRecognition';
import { SignGeneration } from './components/SignGeneration/SignGeneration';
import { AIChat } from './components/AIChat/AIChat';
import { LearnCenter } from './components/LearnCenter/LearnCenter';
import { useAppStore } from './stores/appStore';

// ── ErrorBoundary：捕获子组件崩溃，防止整个应用白屏 ──────────────
interface EBState { hasError: boolean; message: string }
class ErrorBoundary extends Component<{ children: ReactNode }, EBState> {
  state: EBState = { hasError: false, message: '' };
  static getDerivedStateFromError(err: Error): EBState {
    return { hasError: true, message: err.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center p-8">
          <div className="text-6xl">😵</div>
          <p className="text-xl font-bold text-pink-600">页面出现了一点问题</p>
          <p className="text-sm text-gray-400 max-w-sm">{this.state.message}</p>
          <button
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="px-5 py-2 rounded-2xl text-white text-sm font-semibold"
            style={{ background: 'linear-gradient(135deg, #f472b6, #c084fc)' }}>
            重试
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── 页面内容（带淡入过渡）────────────────────────────────────────
function PageContent() {
  const { mode } = useAppStore();

  const content = {
    recognition: <SignRecognition />,
    generation:  <SignGeneration />,
    chat:        <AIChat />,
    learn:       <LearnCenter />,
  }[mode] ?? <SignRecognition />;

  return (
    // key 变化时 React 重新挂载，触发 CSS 淡入动画
    <div key={mode} style={{ animation: 'fadeIn 0.18s ease-out' }}>
      <ErrorBoundary>{content}</ErrorBoundary>
    </div>
  );
}

function App() {
  return (
    <Layout>
      <PageContent />
    </Layout>
  );
}

export default App;
