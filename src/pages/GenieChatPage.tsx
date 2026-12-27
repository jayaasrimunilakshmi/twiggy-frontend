import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  History,
  Lock,
  MessageSquarePlus,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  Square,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import type { CheckoutPreviewOutput, OrderDto } from '@twiggy/shared';
import { api, ApiClientError, type AgentToolTraceItem } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { AllergenSafetyBanner } from '../components/SafetyBadges.js';
import { getDishImage, HERO_FEAST_IMAGE } from '../lib/foodImages.js';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';

interface ChatUiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolTrace?: AgentToolTraceItem[];
  safetyWarnings?: string[];
  order?: OrderDto | null;
}

interface StoredChatThread {
  id: string;
  backendSessionId?: string;
  title: string;
  messages: ChatUiMessage[];
  createdAt: number;
  updatedAt: number;
}

const MAX_STORED_THREADS = 40;

const STARTER_PROMPTS = [
  'Find open pure veg restaurants in Bengaluru under ₹400 with no peanuts',
  'Enakku Chennai la pure veg biriyanai ₹350 kulla venum, peanut illama',
  'எனக்கு சென்னையில் சைவ உணவு ₹300க்குள் வேண்டும்',
  'मुझे मुंबई में ₹400 के अंदर शाकाहारी खाना चाहिए',
  'Mujhe Hyderabad mein veg biryani chahiye under 400 bina peanut',
  'Show Jain-friendly options in Mumbai under ₹500',
] as const;

function storageKeyForUser(userId: string): string {
  return `twiggy_genie_chats_v1_${userId}`;
}

function deriveChatTitle(firstPrompt: string): string {
  const clean = firstPrompt.replace(/\s+/g, ' ').trim();
  if (!clean) return 'New chat';
  return clean.length > 46 ? `${clean.slice(0, 43)}...` : clean;
}

function loadStoredThreads(userId: string): StoredChatThread[] {
  try {
    const raw = window.localStorage.getItem(storageKeyForUser(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is StoredChatThread => {
        return (
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as StoredChatThread).id === 'string' &&
          typeof (item as StoredChatThread).title === 'string' &&
          Array.isArray((item as StoredChatThread).messages)
        );
      })
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_STORED_THREADS);
  } catch {
    return [];
  }
}

function sanitizeToolArgumentsForStorage(args: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(args)) {
    if (/token|secret|password|authorization|csrf/i.test(key)) {
      cleaned[key] = '[redacted]';
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

function saveStoredThreads(userId: string, threads: StoredChatThread[]): void {
  try {
    // Never persist checkout confirmationTokens or transient session secrets in localStorage.
    const sanitized = threads.slice(0, MAX_STORED_THREADS).map((t) => ({
      id: t.id,
      ...(t.backendSessionId ? { backendSessionId: t.backendSessionId } : {}),
      title: t.title,
      messages: t.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        ...(m.toolTrace
          ? {
              toolTrace: m.toolTrace.map(({ payload: _omit, arguments: rawArgs, ...rest }) => ({
                ...rest,
                arguments: sanitizeToolArgumentsForStorage(rawArgs ?? {}),
              })),
            }
          : {}),
        ...(m.safetyWarnings ? { safetyWarnings: m.safetyWarnings } : {}),
        ...(m.order ? { order: m.order } : {}),
      })),
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));
    window.localStorage.setItem(storageKeyForUser(userId), JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota or private-mode failures gracefully.
  }
}

function groupThreadsByDate(threads: StoredChatThread[]): Array<{ label: string; items: StoredChatThread[] }> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const sevenDaysAgo = startOfToday - 7 * 24 * 60 * 60 * 1000;

  const today: StoredChatThread[] = [];
  const week: StoredChatThread[] = [];
  const older: StoredChatThread[] = [];

  for (const t of threads) {
    if (t.updatedAt >= startOfToday) today.push(t);
    else if (t.updatedAt >= sevenDaysAgo) week.push(t);
    else older.push(t);
  }

  const groups: Array<{ label: string; items: StoredChatThread[] }> = [];
  if (today.length > 0) groups.push({ label: 'Today', items: today });
  if (week.length > 0) groups.push({ label: 'Previous 7 days', items: week });
  if (older.length > 0) groups.push({ label: 'Older', items: older });
  return groups;
}

export function GenieChatPage() {
  usePageTitle('Genie AI Concierge');
  const { user } = useAuth();
  const { cart, applyExternalCart, refreshCart, openDrawer } = useCart();

  const [threads, setThreads] = useState<StoredChatThread[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatUiMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [historyFilter, setHistoryFilter] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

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
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);
  const desktopSidebarId = useId();
  const mobileDialogId = useId();
  const desktopSearchId = useId();
  const mobileSearchId = useId();

  // Load user-scoped chat history on login/user change
  useEffect(() => {
    if (!user?.id) {
      setLoadedUserId(null);
      setThreads([]);
      setActiveThreadId(null);
      setSessionId(undefined);
      setMessages([]);
      setActivePreview(null);
      return;
    }

    const stored = loadStoredThreads(user.id);
    setThreads(stored);
    setLoadedUserId(user.id);

    // Non-blocking sync of active server-side session metadata (preserves local transcripts)
    void api
      .listAgentSessions()
      .then((res) => {
        if (!Array.isArray(res.sessions) || res.sessions.length === 0) return;
        setThreads((prev) => {
          const merged = [...prev];
          for (const srv of res.sessions) {
            const exists = merged.some(
              (t) => t.backendSessionId === srv.id || t.id === srv.id,
            );
            if (!exists && srv.messageCount > 0) {
              merged.push({
                id: srv.id,
                backendSessionId: srv.id,
                title: srv.title || 'Saved chat',
                messages: [],
                createdAt: srv.updatedAt,
                updatedAt: srv.updatedAt,
              });
            }
          }
          merged.sort((a, b) => b.updatedAt - a.updatedAt);
          return merged.slice(0, MAX_STORED_THREADS);
        });
      })
      .catch(() => {
        // Ignore offline/unavailable listing errors gracefully.
      });
  }, [user?.id]);

  // Persist user-scoped chat threads cleanly once that user's stored history has hydrated
  useEffect(() => {
    if (!user?.id || loadedUserId !== user.id) return;
    saveStoredThreads(user.id, threads);
  }, [user?.id, loadedUserId, threads]);

  // Keep native modal <dialog> synced for mobile history drawer
  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    if (mobileDrawerOpen && !dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else if (!mobileDrawerOpen && dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [mobileDrawerOpen]);

  const filteredGroups = useMemo(() => {
    const needle = historyFilter.trim().toLowerCase();
    const visible = needle
      ? threads.filter(
          (t) =>
            t.title.toLowerCase().includes(needle) ||
            t.messages.some((m) => m.content.toLowerCase().includes(needle)),
        )
      : threads;
    return groupThreadsByDate(visible);
  }, [threads, historyFilter]);

  function startNewChat() {
    const active = abortRef.current;
    abortRef.current = null;
    active?.abort();
    setStreaming(false);
    setActiveThreadId(null);
    setSessionId(undefined);
    setMessages([]);
    setActivePreview(null);
    setChatError(null);
    setLiveStreamText('');
    setLiveTools([]);
    setStatusLine(null);
    setMobileDrawerOpen(false);
  }

  function selectThread(thread: StoredChatThread) {
    if (streaming) {
      const active = abortRef.current;
      abortRef.current = null;
      active?.abort();
      setStreaming(false);
    }
    setActiveThreadId(thread.id);
    setSessionId(thread.backendSessionId);
    setMessages(thread.messages);
    setActivePreview(null);
    setChatError(null);
    setLiveStreamText('');
    setLiveTools([]);
    setStatusLine(null);
    setMobileDrawerOpen(false);
  }

  function deleteThread(thread: StoredChatThread) {
    setThreads((prev) => prev.filter((t) => t.id !== thread.id));
    if (thread.backendSessionId) {
      void api.deleteAgentSession(thread.backendSessionId).catch(() => {
        // Session may already be expired on the server after restart.
      });
    }
    if (activeThreadId === thread.id) {
      startNewChat();
    }
  }

  function upsertThreadState(
    threadId: string,
    title: string,
    nextMessages: ChatUiMessage[],
    nextBackendSessionId?: string,
  ) {
    const now = Date.now();
    setThreads((prev) => {
      const idx = prev.findIndex((t) => t.id === threadId);
      if (idx === -1) {
        return [
          {
            id: threadId,
            ...(nextBackendSessionId ? { backendSessionId: nextBackendSessionId } : {}),
            title,
            messages: nextMessages,
            createdAt: now,
            updatedAt: now,
          },
          ...prev,
        ].slice(0, MAX_STORED_THREADS);
      }
      const existing = prev[idx]!;
      const updated: StoredChatThread = {
        ...existing,
        ...(nextBackendSessionId ? { backendSessionId: nextBackendSessionId } : {}),
        title: existing.title === 'New chat' ? title : existing.title,
        messages: nextMessages,
        updatedAt: now,
      };
      return [updated, ...prev.slice(0, idx), ...prev.slice(idx + 1)].slice(0, MAX_STORED_THREADS);
    });
  }

  async function sendChat(text: string, explicitConfirmFlag = false) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const currentThreadId = activeThreadId ?? crypto.randomUUID();
    const isNewThread = activeThreadId === null;
    if (isNewThread) {
      setActiveThreadId(currentThreadId);
    }

    const threadTitle =
      threads.find((t) => t.id === currentThreadId)?.title ?? deriveChatTitle(trimmed);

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
    const nextWithUser = [...messages, userBubble];
    setMessages(nextWithUser);
    upsertThreadState(currentThreadId, threadTitle, nextWithUser, sessionId);

    const controller = new AbortController();
    abortRef.current = controller;

    const runStreamOnce = async (targetSessionId: string | undefined) => {
      let receivedSessionErrorNotFound = false;
      let streamFailedMessage: string | null = null;
      let finalBackendSessionId = targetSessionId;

      await api.streamAgentChat(
        {
          message: trimmed,
          ...(targetSessionId ? { sessionId: targetSessionId } : {}),
          ...(explicitConfirmFlag ? { explicitConfirmFlag: true } : {}),
        },
        {
          onSession: (sid) => {
            if (controller.signal.aborted) return;
            finalBackendSessionId = sid;
            setSessionId(sid);
            upsertThreadState(currentThreadId, threadTitle, nextWithUser, sid);
          },
          onStatus: (s) => {
            if (controller.signal.aborted) return;
            setStatusLine(s.message);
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
              const idx = prev.findIndex((item) => item.toolCallId === tr.toolCallId);
              if (idx === -1) return [...prev, tr];
              const copy = [...prev];
              copy[idx] = tr;
              return copy;
            });
          },
          onToken: (delta) => {
            if (controller.signal.aborted) return;
            setLiveStreamText((prev) => prev + delta);
          },
          onError: (err) => {
            if (controller.signal.aborted) return;
            if (err.code === 'NOT_FOUND' && targetSessionId) {
              receivedSessionErrorNotFound = true;
              return;
            }
            streamFailedMessage = `${err.code}: ${err.message}`;
            setChatError(streamFailedMessage);
          },
          onDone: (done) => {
            if (controller.signal.aborted) return;
            finalBackendSessionId = done.sessionId;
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

            const assistantBubble: ChatUiMessage = {
              id: crypto.randomUUID(),
              role: 'assistant',
              content: done.message,
              toolTrace: done.toolTrace,
              safetyWarnings: done.safetyWarnings,
              order: done.order,
            };
            const finalMessages = [...nextWithUser, assistantBubble];
            setMessages(finalMessages);
            upsertThreadState(currentThreadId, threadTitle, finalMessages, done.sessionId);
            setLiveStreamText('');
            setLiveTools([]);
            setStatusLine(null);
          },
        },
        controller.signal,
      );

      return { receivedSessionErrorNotFound, streamFailedMessage, finalBackendSessionId };
    };

    try {
      let attempt = await runStreamOnce(sessionId);
      // If a stored chat's backend session expired (e.g. after API restart), seamlessly open a fresh server session.
      if (attempt.receivedSessionErrorNotFound && sessionId) {
        setSessionId(undefined);
        attempt = await runStreamOnce(undefined);
      }
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') {
        if (abortRef.current === controller) {
          setChatError('Generation stopped.');
        }
      } else if (err instanceof ApiClientError) {
        if (err.status === 404 && sessionId) {
          setSessionId(undefined);
          try {
            await runStreamOnce(undefined);
            return;
          } catch (retryErr) {
            setChatError(
              retryErr instanceof Error ? retryErr.message : 'Unable to reach Genie AI.',
            );
          }
        } else {
          setChatError(`${err.code}: ${err.message}`);
        }
      } else {
        setChatError(err instanceof Error ? err.message : 'Unable to reach Genie AI.');
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setStreaming(false);
        setStatusLine(null);
      }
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

  function renderSidebarBody(searchInputId: string, showCloseButton: boolean) {
    return (
      <div className="flex h-full flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={startNewChat}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#C8431F] px-3 py-2 text-sm font-bold text-white hover:bg-[#A63314]"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            New Chat
          </button>
          {showCloseButton && (
            <button
              type="button"
              autoFocus
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close chat history"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#E8DFD5] bg-white text-[#1F1915] hover:bg-[#F7F1EA]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="relative">
          <label htmlFor={searchInputId} className="visually-hidden">
            Search saved chats
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#73675E]"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            value={historyFilter}
            onChange={(e) => setHistoryFilter(e.target.value)}
            placeholder="Search chats..."
            className="min-h-10 w-full rounded-xl border border-[#E8DFD5] bg-[#FAF6F1] py-1.5 pr-3 pl-9 text-xs text-[#1F1915]"
          />
        </div>

        <nav aria-label="Chat history" className="flex-1 space-y-4 overflow-y-auto pr-0.5">
          {filteredGroups.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E8DFD5] p-4 text-center text-xs text-[#73675E]">
              <History className="mx-auto mb-1.5 h-5 w-5 opacity-70" aria-hidden="true" />
              {historyFilter.trim()
                ? 'No saved chats match that search.'
                : 'Your past Genie chats will be saved here automatically.'}
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <h2 className="px-2 text-[11px] font-bold tracking-wide text-[#73675E] uppercase">
                  {group.label}
                </h2>
                <ul className="space-y-1">
                  {group.items.map((thread) => {
                    const isActive = thread.id === activeThreadId;
                    return (
                      <li
                        key={thread.id}
                        className={`flex items-center gap-1 rounded-xl px-1.5 transition-colors ${
                          isActive
                            ? 'bg-[#FCECE6] text-[#9A2D12]'
                            : 'text-[#1F1915] hover:bg-[#F7F1EA]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectThread(thread)}
                          aria-current={isActive ? 'true' : undefined}
                          className="flex min-h-10 min-w-0 flex-1 items-center gap-2 py-2 pl-1.5 text-left text-xs font-semibold"
                        >
                          <MessageSquareText
                            className="h-3.5 w-3.5 shrink-0 opacity-75"
                            aria-hidden="true"
                          />
                          <span className="truncate">{thread.title}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteThread(thread)}
                          aria-label={`Delete chat: ${thread.title}`}
                          className="inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-lg text-[#73675E] hover:bg-white hover:text-[#B42318]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </nav>

        <p className="border-t border-[#E8DFD5] pt-2 text-[11px] leading-snug text-[#73675E]">
          Saved locally per account ({threads.length} chat{threads.length === 1 ? '' : 's'}).
          Checkout tokens are never stored.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      {/* Desktop collapsible ChatGPT-style history sidebar */}
      {sidebarOpen && (
        <aside
          id={desktopSidebarId}
          aria-label="Saved chats sidebar"
          className="hidden h-[calc(100svh-8rem)] max-h-[52rem] w-64 shrink-0 rounded-3xl border border-[#E8DFD5] bg-white p-4 shadow-xs lg:sticky lg:top-24 lg:block"
        >
          {renderSidebarBody(desktopSearchId, false)}
        </aside>
      )}

      {/* Mobile native modal <dialog> history drawer */}
      <dialog
        ref={mobileDialogRef}
        id={mobileDialogId}
        aria-label="Chat history drawer"
        onCancel={() => setMobileDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) {
            setMobileDrawerOpen(false);
          }
        }}
        className="m-0 h-dvh max-h-none w-80 max-w-[85vw] border-r border-[#E8DFD5] bg-white p-4 shadow-xl backdrop:bg-black/40 lg:hidden"
      >
        {mobileDrawerOpen && renderSidebarBody(mobileSearchId, true)}
      </dialog>

      {/* Main chat area + contextual right-side cart/confirmation rail */}
      <div className="flex min-w-0 flex-1 flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DFD5] bg-white px-4 py-3.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              {/* Mobile drawer trigger */}
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-expanded={mobileDrawerOpen}
                aria-controls={mobileDialogId}
                aria-label="Open chat history"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-[#E8DFD5] bg-[#FAF6F1] text-[#1F1915] hover:bg-[#F7F1EA] lg:hidden"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Desktop sidebar toggle */}
              <button
                type="button"
                onClick={() => setSidebarOpen((open) => !open)}
                aria-expanded={sidebarOpen}
                aria-controls={desktopSidebarId}
                aria-label={sidebarOpen ? 'Hide chat history sidebar' : 'Show chat history sidebar'}
                className="hidden min-h-10 min-w-10 items-center justify-center rounded-xl border border-[#E8DFD5] bg-[#FAF6F1] text-[#1F1915] hover:bg-[#F7F1EA] lg:inline-flex"
              >
                {sidebarOpen ? (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C8431F] text-white">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1 id="main-heading" tabIndex={-1} className="truncate text-lg font-extrabold text-[#1F1915] sm:text-xl">
                  Twiggy Genie Concierge
                </h1>
                <p className="text-xs text-[#5C524B]">
                  MCP Streamable HTTP tools · English, Tamil, Tanglish, Hindi &amp; Hinglish
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {sessionId && (
                <span className="rounded-lg bg-[#FAF6F1] px-2.5 py-1 text-xs font-mono text-[#73675E]">
                  Session {sessionId.slice(0, 8)}
                </span>
              )}
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#E8DFD5] bg-[#FAF6F1] px-3 py-1.5 text-xs font-bold text-[#1F1915] hover:bg-[#F7F1EA]"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#C8431F]" aria-hidden="true" />
                Cart ({cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0})
              </button>
            </div>
          </div>

          <AllergenSafetyBanner />

          <div
            className="flex min-h-[26rem] flex-col space-y-4 rounded-3xl border border-[#E8DFD5] bg-white p-5 shadow-xs"
            aria-live="polite"
          >
            {messages.length === 0 && !streaming && (
              <div className="my-auto space-y-5 py-2 text-center">
                <div className="relative mx-auto overflow-hidden rounded-2xl border border-[#E8DFD5] bg-[#1F1915]">
                  <img
                    src={HERO_FEAST_IMAGE}
                    alt="Warm artisanal Indian food spread featured by Twiggy Genie"
                    decoding="async"
                    className="h-36 w-full object-cover opacity-85 sm:h-44"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915]/85 via-[#1F1915]/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-left text-white sm:p-5">
                    <div className="flex items-center gap-2">
                      <Bot className="h-5 w-5 text-[#F5CBB9]" aria-hidden="true" />
                      <h2 className="text-lg font-extrabold sm:text-xl">
                        Ask Genie to discover safe dishes or build an order
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-[#F4EDE5] sm:text-sm">
                      Active profile constraints: Diet <strong>{user?.diet ?? 'nonveg'}</strong> · Budget{' '}
                      <strong>{user?.budgetLimitInr ? `₹${user.budgetLimitInr}` : 'Unset'}</strong> · Excluded
                      allergens:{' '}
                      <strong>
                        {user && user.allergens.length > 0 ? user.allergens.join(', ') : 'None'}
                      </strong>
                    </p>
                  </div>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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

          <form
            ref={formRef}
            onSubmit={handleFormSubmit}
            className="rounded-2xl border border-[#E8DFD5] bg-white p-3 shadow-xs"
          >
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
                placeholder="Ask in English, Tamil, Tanglish, Hindi, or Hinglish (Enter to send, Shift+Enter for newline)..."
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

        {(activePreview || (cart && cart.items.length > 0)) && (
          <aside className="w-full space-y-4 xl:sticky xl:top-24 xl:w-80 xl:shrink-0">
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

            {cart && cart.items.length > 0 && (
              <div className="rounded-3xl border border-[#E8DFD5] bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-base font-bold">
                    <ShoppingBag className="h-4 w-4 shrink-0 text-[#C8431F]" aria-hidden="true" />
                    <span>Live Cart</span>
                  </h2>
                  <button
                    type="button"
                    onClick={openDrawer}
                    className="shrink-0 text-xs font-bold text-[#C8431F] hover:underline"
                  >
                    Open Drawer
                  </button>
                </div>

                <div className="mt-3 space-y-3 text-sm">
                  <p className="font-semibold text-[#1F1915]">{cart.restaurant?.name}</p>
                  <ul className="space-y-2 text-xs text-[#5C524B]">
                    {cart.items.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <img
                            src={getDishImage(item.dishName, cart.restaurant?.cuisine)}
                            alt={item.dishName}
                            loading="lazy"
                            decoding="async"
                            className="h-8 w-10 shrink-0 rounded-md object-cover"
                          />
                          <span className="truncate">
                            {item.quantity} × {item.dishName}
                          </span>
                        </div>
                        <span className="shrink-0 font-semibold tabular-nums">₹{item.lineTotalInr}</span>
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
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
