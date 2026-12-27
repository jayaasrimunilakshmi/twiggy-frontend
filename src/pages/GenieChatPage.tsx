import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Lock,
  RefreshCw,
  Send,
  ShoppingBag,
  Sparkles,
  Square,
  User,
  Wrench,
} from 'lucide-react';
import type { CheckoutPreviewOutput, OrderDto } from '@twiggy/shared';
import { api, ApiClientError, type AgentToolTraceItem } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { AllergenSafetyBanner } from '../components/SafetyBadges.js';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';

interface ChatUiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolTrace?: AgentToolTraceItem[];
  safetyWarnings?: string[];
  preview?: CheckoutPreviewOutput | null;
  order?: OrderDto | null;
}

const STARTER_PROMPTS = [
  'Find open pure veg restaurants in Bengaluru under ₹400 with no peanuts',
  'Enakku Chennai la pure veg saapadu ₹350 kulla venum, peanut illama',
  'எனக்கு சென்னையில் சைவ உணவு ₹300க்குள் வேண்டும்',
  'Show Jain-friendly options in Mumbai under ₹500',
] as const;

export function GenieChatPage() {
  usePageTitle('Genie AI Concierge');
  const { user } = useAuth();
  const { cart, applyExternalCart, refreshCart, openDrawer } = useCart();

  const [sessionId, setSessionId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatUiMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [statusLine, setStatusLine] = useState<string | null>(null);
  const [liveTools, setLiveTools] = useState<AgentToolTraceItem[]>([]);
  const [liveStreamText, setLiveStreamText] = useState('');
  const [activePreview, setActivePreview] = useState<CheckoutPreviewOutput | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastUserMessage, setLastUserMessage] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const lastCompositionEndRef = useRef<number | null>(null);

  async function sendChat(text: string, explicitConfirmFlag = false) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    setChatError(null);
    setLastUserMessage(trimmed);
    setStreaming(true);
    setStatusLine('Connecting to Twiggy MCP server...');
    setLiveTools([]);
    setLiveStreamText('');

    const userBubble: ChatUiMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, userBubble]);

    const controller = new AbortController();
    abortRef.current = controller;

    let streamFailedMessage: string | null = null;

    try {
      await api.streamAgentChat(
        {
          message: trimmed,
          ...(sessionId ? { sessionId } : {}),
          ...(explicitConfirmFlag ? { explicitConfirmFlag: true } : {}),
        },
        {
          onSession: (sid) => setSessionId(sid),
          onStatus: (s) => setStatusLine(s.message),
          onToolCall: (tc) => {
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
            setLiveTools((prev) => {
              const idx = prev.findIndex((item) => item.toolCallId === tr.toolCallId);
              if (idx === -1) return [...prev, tr];
              const copy = [...prev];
              copy[idx] = tr;
              return copy;
            });
          },
          onToken: (delta) => setLiveStreamText((prev) => prev + delta),
          onError: (err) => {
            streamFailedMessage = `${err.code}: ${err.message}`;
            setChatError(streamFailedMessage);
          },
          onDone: (done) => {
            setSessionId(done.sessionId);
            if (done.cart) {
              applyExternalCart(done.cart);
            } else {
              void refreshCart();
            }
            if (done.preview && !done.order) {
              setActivePreview(done.preview);
            } else if (done.order) {
              setActivePreview(null);
            }

            setMessages((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: done.message,
                toolTrace: done.toolTrace,
                safetyWarnings: done.safetyWarnings,
                preview: done.preview,
                order: done.order,
              },
            ]);
            setLiveStreamText('');
            setLiveTools([]);
            setStatusLine(null);
          },
        },
        controller.signal,
      );
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') {
        setChatError('Generation stopped.');
      } else if (err instanceof ApiClientError) {
        setChatError(`${err.code}: ${err.message}`);
      } else if (!streamFailedMessage) {
        setChatError(err instanceof Error ? err.message : 'Unable to reach Genie AI.');
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
      setStatusLine(null);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!inputText.trim() || streaming) return;
    const msg = inputText;
    setInputText('');
    void sendChat(msg, false);
  }

  // IME-safe Enter handling per Modern Web Guidance
  function handleTextareaKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) {
        return;
      }
      if (
        lastCompositionEndRef.current !== null &&
        Math.abs(e.timeStamp - lastCompositionEndRef.current) < 50
      ) {
        return;
      }
      formRef.current?.requestSubmit();
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="flex flex-col space-y-4 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DFD5] bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8431F] text-white">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 id="main-heading" tabIndex={-1} className="text-xl font-extrabold text-[#1F1915]">
                Twiggy Genie Concierge
              </h1>
              <p className="text-xs text-[#5C524B]">
                Executes commerce actions strictly via MCP Streamable HTTP tools · English, Tamil &amp; Tanglish
              </p>
            </div>
          </div>
          {sessionId && (
            <span className="rounded-lg bg-[#FAF6F1] px-2.5 py-1 text-xs font-mono text-[#73675E]">
              Session {sessionId.slice(0, 8)}
            </span>
          )}
        </div>

        <AllergenSafetyBanner />

        <div
          className="flex min-h-[26rem] flex-col space-y-4 rounded-3xl border border-[#E8DFD5] bg-white p-5 shadow-xs"
          aria-live="polite"
        >
          {messages.length === 0 && !streaming && (
            <div className="my-auto space-y-5 py-6 text-center">
              <Bot className="mx-auto h-10 w-10 text-[#C8431F]" aria-hidden="true" />
              <div>
                <h2 className="text-lg font-bold text-[#1F1915]">
                  Ask Genie to discover safe dishes or build an order
                </h2>
                <p className="mt-1 text-sm text-[#5C524B]">
                  Active profile constraints: Diet <strong>{user?.diet ?? 'nonveg'}</strong> · Budget{' '}
                  <strong>{user?.budgetLimitInr ? `₹${user.budgetLimitInr}` : 'Unset'}</strong> · Excluded
                  allergens:{' '}
                  <strong>
                    {user && user.allergens.length > 0 ? user.allergens.join(', ') : 'None'}
                  </strong>
                </p>
              </div>
              <div className="mx-auto grid max-w-2xl gap-2 sm:grid-cols-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendChat(prompt)}
                    className="min-h-11 rounded-xl border border-[#E8DFD5] bg-[#FAF6F1] p-3 text-left text-xs font-semibold text-[#1F1915] hover:border-[#C8431F] hover:bg-[#FFF4EE]"
                  >
                    {prompt}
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
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FCECE6] text-[#C8431F]">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
              )}

              <div
                className={`max-w-[85%] space-y-2.5 rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-[#1F1915] text-white'
                    : 'border border-[#E8DFD5] bg-[#FAF6F1] text-[#1F1915]'
                }`}
              >
                {msg.safetyWarnings && msg.safetyWarnings.length > 0 && (
                  <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B]">
                    <div className="flex items-center gap-1.5 font-bold">
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                      Safety Guardrail Triggered
                    </div>
                    <ul className="mt-1 list-disc pl-4">
                      {msg.safetyWarnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {msg.toolTrace && msg.toolTrace.length > 0 && (
                  <details className="rounded-xl border border-[#E8DFD5] bg-white p-2.5 text-xs">
                    <summary className="cursor-pointer font-semibold text-[#5C524B]">
                      MCP Tools Executed ({msg.toolTrace.length})
                    </summary>
                    <ul className="mt-2 space-y-1.5">
                      {msg.toolTrace.map((t) => (
                        <li
                          key={t.toolCallId}
                          className={`rounded-lg px-2.5 py-1.5 ${
                            t.isError ? 'bg-[#FEF2F2] text-[#B42318]' : 'bg-[#ECFDF3] text-[#1D6A46]'
                          }`}
                        >
                          <span className="font-mono font-bold">{t.name}</span> — {t.summary}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}

                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                {msg.order && (
                  <div className="rounded-xl border border-[#B6E2C8] bg-[#ECFDF3] p-3 text-xs text-[#1D6A46]">
                    <div className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Order Placed · ₹{msg.order.totalInr} ({msg.order.status})
                    </div>
                    <Link
                      to={`/orders/${msg.order.id}`}
                      className="mt-1.5 inline-block font-bold underline"
                    >
                      Open Live Tracking →
                    </Link>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1F1915] text-white">
                  <User className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
            </div>
          ))}

          {streaming && (
            <div className="flex gap-3">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FCECE6] text-[#C8431F]">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="max-w-[85%] space-y-2 rounded-2xl border border-[#E8DFD5] bg-[#FAF6F1] px-4 py-3 text-sm">
                {statusLine && <p className="text-xs font-semibold text-[#C8431F]">{statusLine}</p>}
                {liveTools.length > 0 && (
                  <ul className="space-y-1 text-xs">
                    {liveTools.map((lt) => (
                      <li key={lt.toolCallId} className="flex items-center gap-1.5 text-[#5C524B]">
                        <Wrench className="h-3.5 w-3.5 text-[#C8431F]" aria-hidden="true" />
                        <span className="font-mono font-bold">{lt.name}</span>: {lt.summary}
                      </li>
                    ))}
                  </ul>
                )}
                {liveStreamText && (
                  <p className="leading-relaxed whitespace-pre-wrap">{liveStreamText}</p>
                )}
              </div>
            </div>
          )}

          {chatError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#B42318]"
            >
              <span>{chatError}</span>
              {lastUserMessage && !streaming && (
                <button
                  type="button"
                  onClick={() => void sendChat(lastUserMessage)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-white px-3 py-1 text-xs font-bold text-[#B42318] shadow-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        <form ref={formRef} onSubmit={handleFormSubmit} className="rounded-2xl border border-[#E8DFD5] bg-white p-3 shadow-xs">
          <label htmlFor="genie-chat-input" className="visually-hidden">
            Ask Genie for restaurants, menus, cart updates, or checkout
          </label>
          <div className="flex items-end gap-2">
            <textarea
              id="genie-chat-input"
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onCompositionEnd={(e) => {
                lastCompositionEndRef.current = e.timeStamp;
              }}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Ask in English, Tamil, or Tanglish (Enter to send, Shift+Enter for newline)..."
              className="min-h-12 flex-1 resize-y rounded-xl border border-[#D4C7BA] px-3.5 py-2.5 text-sm"
            />
            {streaming ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                aria-label="Stop response generation"
                className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-[#B42318] px-4 py-2.5 text-sm font-bold text-white"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-[#C8431F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#A63314] disabled:bg-[#D4C7BA]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Send
              </button>
            )}
          </div>
        </form>
      </div>

      <aside className="space-y-4 lg:col-span-4">
        {activePreview && (
          <div className="rounded-3xl border-2 border-[#C8431F] bg-[#FFF8F5] p-5 shadow-sm">
            <p className="text-xs font-extrabold tracking-wide text-[#C8431F] uppercase">
              Pending Explicit Confirmation
            </p>
            <h2 className="mt-1 text-lg font-bold">{activePreview.restaurant.name}</h2>
            <p className="mt-1 text-sm font-bold tabular-nums text-[#1F1915]">
              Quoted Total: ₹{activePreview.quote.totalInr}
            </p>
            <p className="mt-1 text-xs text-[#5C524B]">{activePreview.quote.etaNote}</p>
            {activePreview.requiresHighValueReconfirmation && (
              <p className="mt-2 rounded-lg bg-[#FEF8EA] p-2 text-xs font-bold text-[#9A5804]">
                High-value order above ₹{activePreview.highValueThresholdInr}. Verify carefully.
              </p>
            )}
            <button
              type="button"
              disabled={streaming}
              onClick={() =>
                void sendChat('Yes, please confirm and place this order now.', true)
              }
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C8431F] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#A63314] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              Confirm &amp; Place Order via Genie
            </button>
          </div>
        )}

        <div className="rounded-3xl border border-[#E8DFD5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <ShoppingBag className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
              Live Cart Summary
            </h2>
            <button
              type="button"
              onClick={openDrawer}
              className="text-xs font-bold text-[#C8431F] hover:underline"
            >
              Open Drawer
            </button>
          </div>

          {!cart || cart.items.length === 0 ? (
            <p className="mt-3 text-xs text-[#5C524B]">
              No items in cart yet. Genie will reflect changes here immediately after MCP{' '}
              <code>add_to_cart</code> calls.
            </p>
          ) : (
            <div className="mt-3 space-y-3 text-sm">
              <p className="font-semibold text-[#1F1915]">{cart.restaurant?.name}</p>
              <ul className="space-y-1.5 text-xs text-[#5C524B]">
                {cart.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.quantity} × {item.dishName}
                    </span>
                    <span className="font-semibold tabular-nums">₹{item.lineTotalInr}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t border-[#E8DFD5] pt-2 font-bold">
                <span>Estimated Total</span>
                <span className="tabular-nums text-[#C8431F]">₹{cart.quote.totalInr}</span>
              </div>
              <Link
                to="/checkout"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[#D4C7BA] px-4 py-2 text-xs font-bold hover:bg-[#F7F1EA]"
              >
                Or Checkout Manually →
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
