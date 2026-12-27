import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Lock,
  Send,
  Sparkles,
  Square,
  User,
  Wrench,
} from 'lucide-react';
import { api, ApiClientError, type AgentToolTraceItem } from '../api/client.js';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';

interface MiniMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolTrace?: AgentToolTraceItem[];
  safetyWarnings?: string[];
}

const SAMPLE_PROMPTS = [
  'Veg biryani in Chennai under ₹350, no peanuts',
  'Enakku pure veg dinner ₹300 kulla venum',
  'मुझे मुंबई में ₹400 के अंदर शाकाहारी खाना चाहिए',
] as const;

export function GenieShowcasePanel() {
  const { user } = useAuth();
  const { applyExternalCart, refreshCart } = useCart();
  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState<string | undefined>();
  const [messages, setMessages] = useState<MiniMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [statusLine, setStatusLine] = useState<string | null>(null);
  const [liveTools, setLiveTools] = useState<AgentToolTraceItem[]>([]);
  const [liveText, setLiveText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  async function sendLiveMessage(prompt: string) {
    const trimmed = prompt.trim();
    if (!trimmed || streaming) return;

    if (!user) {
      navigate('/login', { state: { from: '/genie' } });
      return;
    }

    setError(null);
    setInput('');
    setStreaming(true);
    setStatusLine('Connecting to Twiggy MCP server...');
    setLiveTools([]);
    setLiveText('');

    const userMsg: MiniMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await api.streamAgentChat(
        { message: trimmed, ...(sessionId ? { sessionId } : {}) },
        {
          onSession: (sid) => {
            if (!controller.signal.aborted) setSessionId(sid);
          },
          onStatus: (s) => {
            if (!controller.signal.aborted) setStatusLine(s.message);
          },
          onToolCall: (tc) => {
            if (controller.signal.aborted) return;
            setLiveTools((prev) => [
              ...prev,
              {
                toolCallId: tc.toolCallId,
                name: tc.name,
                arguments: tc.arguments,
                isError: false,
                summary: `Running ${tc.name}...`,
              },
            ]);
          },
          onToolResult: (tr) => {
            if (controller.signal.aborted) return;
            setLiveTools((prev) => {
              const idx = prev.findIndex((i) => i.toolCallId === tr.toolCallId);
              if (idx === -1) return [...prev, tr];
              const copy = [...prev];
              copy[idx] = tr;
              return copy;
            });
          },
          onToken: (delta) => {
            if (!controller.signal.aborted) setLiveText((prev) => prev + delta);
          },
          onError: (err) => {
            if (!controller.signal.aborted) setError(`${err.code}: ${err.message}`);
          },
          onDone: (done) => {
            if (controller.signal.aborted) return;
            setSessionId(done.sessionId);
            if (done.cart) applyExternalCart(done.cart);
            else void refreshCart();
            setMessages((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: done.message,
                toolTrace: done.toolTrace,
                safetyWarnings: done.safetyWarnings,
              },
            ]);
            setLiveText('');
            setLiveTools([]);
          },
        },
        controller.signal,
      );
    } catch (err) {
      if ((err as { name?: string }).name !== 'AbortError') {
        setError(
          err instanceof ApiClientError
            ? `${err.code}: ${err.message}`
            : err instanceof Error
              ? err.message
              : 'Unable to reach Genie AI.',
        );
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setStreaming(false);
        setStatusLine(null);
      }
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendLiveMessage(input);
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#161412]/90 shadow-2xl backdrop-blur-md">
      {/* Terminal / Genie top chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#1B1815] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4B942]/18 text-[#F4B942]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#F6F2EC]">Twiggy Genie Live Console</p>
            <p className="text-[11px] text-[#B8AEA2]">
              Groq · <code>openai/gpt-oss-120b</code> · Authenticated MCP Streamable HTTP
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#6EE7B7]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" aria-hidden="true" />
            {user ? 'Live API Ready' : 'Sign in for Live Chat'}
          </span>
          <Link
            to="/genie"
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#F6F2EC] hover:border-[#F4B942] hover:text-[#F4B942]"
          >
            Full Workspace
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="flex min-h-[21rem] flex-col space-y-4 p-5" aria-live="polite">
        {!user && messages.length === 0 && (
          <div className="my-auto space-y-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-center">
            <Lock className="mx-auto h-7 w-7 text-[#F4B942]" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold text-[#F6F2EC]">
                Real AI, never simulated responses
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#B8AEA2]">
                Genie executes authenticated MCP tools scoped to your account, dietary profile, and
                hard budget. Sign in to chat live with Groq + PostgreSQL.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link
                to="/login"
                state={{ from: '/genie' }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#F4B942] px-5 py-2 text-xs font-bold text-[#141210] hover:bg-[#F7C965]"
              >
                Sign in to Chat Live
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-5 py-2 text-xs font-semibold text-[#F6F2EC] hover:bg-white/10"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}

        {user && messages.length === 0 && !streaming && (
          <div className="my-auto space-y-4 text-center">
            <Bot className="mx-auto h-8 w-8 text-[#F4B942]" aria-hidden="true" />
            <p className="text-sm text-[#D6CEC3]">
              Ask in English, Tamil, Tanglish, Hindi, or Hinglish. Every dish comes from your live
              PostgreSQL catalog via MCP.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => void sendLiveMessage(sample)}
                  className="min-h-10 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-[#EFE8DC] transition-colors hover:border-[#F4B942] hover:bg-[#F4B942]/12"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4B942]/20 text-[#F4B942]">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <div
              className={`max-w-[85%] space-y-2 rounded-2xl px-4 py-3 text-sm ${
                msg.role === 'user'
                  ? 'bg-[#F4B942] font-medium text-[#141210]'
                  : 'border border-white/10 bg-[#201D1A] text-[#F2ECE3]'
              }`}
            >
              {msg.safetyWarnings && msg.safetyWarnings.length > 0 && (
                <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    Safety Guardrail Active
                  </div>
                  <p className="mt-1">{msg.safetyWarnings[0]}</p>
                </div>
              )}
              {msg.toolTrace && msg.toolTrace.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {msg.toolTrace.map((t) => (
                    <span
                      key={t.toolCallId}
                      className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        t.isError
                          ? 'bg-red-500/15 text-red-300'
                          : 'bg-[#34D399]/15 text-[#6EE7B7]'
                      }`}
                    >
                      {t.name}
                    </span>
                  ))}
                </div>
              )}
              <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
            </div>
            {msg.role === 'user' && (
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#F6F2EC]">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
          </div>
        ))}

        {streaming && (
          <div className="flex gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4B942]/20 text-[#F4B942]">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="max-w-[85%] space-y-2 rounded-2xl border border-white/10 bg-[#201D1A] px-4 py-3 text-sm text-[#F2ECE3]">
              {statusLine && <p className="text-xs font-semibold text-[#F4B942]">{statusLine}</p>}
              {liveTools.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {liveTools.map((lt) => (
                    <span
                      key={lt.toolCallId}
                      className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px]"
                    >
                      <Wrench className="h-2.5 w-2.5 text-[#F4B942]" aria-hidden="true" />
                      {lt.name}
                    </span>
                  ))}
                </div>
              )}
              {liveText && <p className="leading-relaxed whitespace-pre-wrap">{liveText}</p>}
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
          >
            {error}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-white/10 bg-[#1B1815] p-3.5">
        <div className="flex items-center gap-2">
          <label htmlFor="landing-genie-input" className="visually-hidden">
            Ask Twiggy Genie for recommendations
          </label>
          <input
            id="landing-genie-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              user
                ? 'Try: Chennai la veg biryani under 350, peanut illama...'
                : 'Sign in to ask Genie live via MCP...'
            }
            className="min-h-11 flex-1 rounded-xl border border-white/15 bg-[#0F0E0D] px-4 py-2 text-sm text-[#F6F2EC] placeholder:text-[#8F8579]"
          />
          {streaming ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              aria-label="Stop generation"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={user ? !input.trim() : false}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#F4B942] px-5 py-2 text-xs font-bold text-[#141210] hover:bg-[#F7C965] disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              {user ? 'Ask Genie' : 'Sign in'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
