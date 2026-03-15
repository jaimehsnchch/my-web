import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../stores/appStore';
import { chatAPI } from '../../utils/api';

const QUICK_QUESTIONS = [
  { icon: '👋', text: '你好怎么用手语表达？' },
  { icon: '📚', text: '手语入门怎么学？' },
  { icon: '🔢', text: '手语数字 1-10 怎么做？' },
  { icon: '💬', text: '手语语法和普通话有什么不同？' },
];

const uid = () => crypto.randomUUID();

// 简单 Markdown 渲染：加粗、列表、换行
function renderMarkdown(text: string) {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 空行
    if (!line.trim()) {
      elements.push(<div key={key++} className="h-2" />);
      continue;
    }

    // 标题 ##
    if (line.startsWith('## ')) {
      elements.push(
        <p key={key++} className="font-bold text-lg mt-2 mb-1" style={{ color: '#065f46' }}>
          {renderInline(line.slice(3))}
        </p>
      );
      continue;
    }

    // 列表项 - 或 *
    if (/^[-*]\s/.test(line)) {
      elements.push(
        <div key={key++} className="flex gap-2 items-start">
          <span className="mt-1 shrink-0" style={{ color: '#34d399' }}>•</span>
          <span>{renderInline(line.slice(2))}</span>
        </div>
      );
      continue;
    }

    // 普通段落
    elements.push(<p key={key++}>{renderInline(line)}</p>);
  }

  return <div className="space-y-0.5 leading-relaxed">{elements}</div>;
}

function renderInline(text: string): React.ReactNode {
  // 加粗 **text**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export const AIChat = () => {
  const { chatMessages, addChatMessage, clearChatMessages } = useAppStore();
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isLoading]);

  const handleSend = async (text?: string) => {
    const content = (text ?? inputText).trim();
    if (!content || isLoading) return;
    const userMsg = { id: uid(), role: 'user' as const, content, timestamp: Date.now() };
    addChatMessage(userMsg);
    setInputText('');
    setIsLoading(true);
    try {
      const res = await chatAPI.sendMessage(chatMessages.concat(userMsg));
      addChatMessage({ id: uid(), role: 'assistant', content: res, timestamp: Date.now() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '连接失败，请确认后端服务已启动。';
      addChatMessage({ id: uid(), role: 'assistant', content: `⚠️ ${msg}`, timestamp: Date.now() });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
            style={{ background: 'linear-gradient(135deg, #34d399, #60a5fa)', boxShadow: '0 4px 16px rgba(52,211,153,0.45)' }}>
            ✨
          </div>
          <div>
            <h2 className="text-2xl font-bold" style={{ color: '#065f46' }}>AI 助手</h2>
            <p className="text-base" style={{ color: '#6ee7b7' }}>手语学习问答，随时解答</p>
          </div>
        </div>
        {chatMessages.length > 0 && (
          <button onClick={clearChatMessages}
            className="px-4 py-2 rounded-2xl text-sm font-semibold transition-all hover:brightness-95"
            style={{ background: '#fee2e2', color: '#dc2626' }}>
            🗑️ 清空
          </button>
        )}
      </div>

      <div className="card flex flex-col overflow-hidden" style={{ height: 'calc(100vh - 280px)', minHeight: '480px' }}>
        {/* 消息区 */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {chatMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-6">
              <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl"
                style={{ background: 'linear-gradient(135deg, #d1fae5, #dbeafe)' }}>
                🤟
              </div>
              <p className="text-base font-semibold" style={{ color: '#6ee7b7' }}>试试这些问题</p>
              <div className="w-full grid grid-cols-2 gap-3">
                {QUICK_QUESTIONS.map(q => (
                  <button key={q.text} onClick={() => handleSend(q.text)}
                    className="p-4 rounded-2xl text-left flex items-start gap-3 transition-all hover:-translate-y-0.5 hover:shadow-md"
                    style={{ background: 'linear-gradient(135deg, #d1fae5, #dbeafe)', color: '#065f46', border: '1.5px solid #a7f3d0' }}>
                    <span className="text-2xl shrink-0">{q.icon}</span>
                    <span className="text-sm leading-snug font-medium">{q.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {chatMessages.map(msg => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* 头像 */}
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-base font-bold shrink-0"
                    style={msg.role === 'user'
                      ? { background: 'linear-gradient(135deg, #f472b6, #c084fc)', color: 'white' }
                      : { background: 'linear-gradient(135deg, #34d399, #60a5fa)', color: 'white' }}>
                    {msg.role === 'user' ? '你' : '✨'}
                  </div>
                  {/* 气泡 */}
                  <div className={`max-w-[78%] flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className="px-4 py-3 rounded-3xl text-base"
                      style={msg.role === 'user'
                        ? { background: 'linear-gradient(135deg, #f472b6, #c084fc)', color: 'white', borderBottomRightRadius: '6px' }
                        : { background: 'linear-gradient(135deg, #d1fae5, #dbeafe)', color: '#065f46', borderBottomLeftRadius: '6px' }}>
                      {msg.role === 'assistant'
                        ? renderMarkdown(msg.content)
                        : <p className="whitespace-pre-wrap">{msg.content}</p>
                      }
                    </div>
                    <span className="text-xs px-1" style={{ color: '#a7f3d0' }}>
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-base"
                    style={{ background: 'linear-gradient(135deg, #34d399, #60a5fa)', color: 'white' }}>✨</div>
                  <div className="px-5 py-4 rounded-3xl rounded-bl-md"
                    style={{ background: 'linear-gradient(135deg, #d1fae5, #dbeafe)' }}>
                    <div className="flex gap-2 items-center">
                      {[0, 0.18, 0.36].map((d, i) => (
                        <div key={i} className="w-2.5 h-2.5 rounded-full animate-bounce"
                          style={{ background: '#34d399', animationDelay: `${d}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* 输入区 */}
        <div className="p-4 border-t" style={{ borderColor: '#d1fae5', background: 'rgba(209,250,229,0.25)' }}>
          <div className="flex gap-3 items-end">
            <textarea value={inputText} onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入问题，按 Enter 发送..."
              rows={2}
              className="flex-1 px-4 py-3 rounded-2xl text-base outline-none resize-none"
              style={{ background: 'white', border: '1.5px solid #a7f3d0', color: '#065f46' }} />
            <button onClick={() => handleSend()} disabled={!inputText.trim() || isLoading}
              className="flex items-center justify-center rounded-2xl text-white shadow-lg disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              style={{ width: 52, height: 52, background: 'linear-gradient(135deg, #34d399, #60a5fa)', boxShadow: '0 4px 14px rgba(52,211,153,0.4)' }}>
              {isLoading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <svg className="w-6 h-6 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
