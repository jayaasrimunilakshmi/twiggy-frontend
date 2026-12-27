import type {
  AddToCartInput,
  CartDto,
  CheckoutPreviewInput,
  CheckoutPreviewOutput,
  ConfirmOrderInput,
  DishDto,
  DishSearchQuery,
  GetMenuOutput,
  LoginRequest,
  OrderDto,
  RegisterRequest,
  RestaurantDto,
  RestaurantSearchQuery,
  UpdateCartItemInput,
  UpdateProfileRequest,
  UserProfile,
} from '@twiggy/shared';

export interface ApiErrorPayload {
  code: string;
  message: string;
  requestId?: string;
  details?: Record<string, unknown>;
}

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export interface AgentToolTraceItem {
  toolCallId: string;
  name: string;
  arguments: Record<string, unknown>;
  isError: boolean;
  summary: string;
  payload?: Record<string, unknown> | null;
}

export interface AgentSessionSummary {
  id: string;
  title: string;
  messageCount: number;
  updatedAt: number;
}

export interface AgentChatTurnResult {
  sessionId: string;
  message: string;
  toolTrace: AgentToolTraceItem[];
  cart: CartDto | null;
  preview: CheckoutPreviewOutput | null;
  order: OrderDto | null;
  safetyWarnings: string[];
  clarifyingQuestionAsked: boolean;
}

export interface AgentStreamCallbacks {
  onSession?: (sessionId: string) => void;
  onStatus?: (data: { phase: string; message: string }) => void;
  onToolCall?: (data: { toolCallId: string; name: string; arguments: Record<string, unknown> }) => void;
  onToolResult?: (data: AgentToolTraceItem) => void;
  onToken?: (delta: string) => void;
  onDone?: (result: AgentChatTurnResult) => void;
  onError?: (err: { code: string; message: string }) => void;
}

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';
const API_BASE = RAW_API_BASE.replace(/\/+$/, '');

function buildUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (API_BASE.endsWith('/api') && normalized.startsWith('/api')) {
    return `${API_BASE}${normalized.slice(4)}`;
  }
  return `${API_BASE}${normalized}`;
}

let inMemoryCsrfToken: string | null = null;

export function setCsrfToken(token: string | null): void {
  inMemoryCsrfToken = token;
}

export function getCsrfToken(): string | null {
  return inMemoryCsrfToken;
}

async function ensureCsrfToken(): Promise<string | null> {
  if (inMemoryCsrfToken) return inMemoryCsrfToken;
  try {
    const res = await fetch(buildUrl('/api/auth/csrf'), {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { csrfToken?: string };
    if (data.csrfToken) {
      inMemoryCsrfToken = data.csrfToken;
      return inMemoryCsrfToken;
    }
    return null;
  } catch {
    return null;
  }
}

async function apiRequest<T>(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  path: string,
  options: {
    body?: unknown;
    requiresCsrf?: boolean;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.requiresCsrf) {
    const csrf = await ensureCsrfToken();
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
  }

  const res = await fetch(buildUrl(path), {
    method,
    credentials: 'include',
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    ...(options.signal ? { signal: options.signal } : {}),
  });

  const headerCsrf = res.headers.get('X-CSRF-Token');
  if (headerCsrf) {
    inMemoryCsrfToken = headerCsrf;
  }

  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    json = {};
  }

  if (!res.ok) {
    const errObj =
      json.error && typeof json.error === 'object'
        ? (json.error as Partial<ApiErrorPayload>)
        : {};
    throw new ApiClientError(
      res.status,
      typeof errObj.code === 'string' ? errObj.code : `HTTP_${res.status}`,
      typeof errObj.message === 'string' ? errObj.message : `Request failed with HTTP ${res.status}.`,
      errObj.details,
    );
  }

  return json as T;
}

export const api = {
  // Auth & Profile
  async register(payload: RegisterRequest): Promise<{ user: UserProfile; csrfToken: string }> {
    const data = await apiRequest<{ user: UserProfile; csrfToken: string }>(
      'POST',
      '/api/auth/register',
      { body: payload },
    );
    setCsrfToken(data.csrfToken);
    return data;
  },

  async login(payload: LoginRequest): Promise<{ user: UserProfile; csrfToken: string }> {
    const data = await apiRequest<{ user: UserProfile; csrfToken: string }>(
      'POST',
      '/api/auth/login',
      { body: payload },
    );
    setCsrfToken(data.csrfToken);
    return data;
  },

  async logout(): Promise<void> {
    await apiRequest<{ loggedOut: boolean }>('POST', '/api/auth/logout', {
      requiresCsrf: true,
    });
    setCsrfToken(null);
  },

  async me(): Promise<{ user: UserProfile; csrfToken: string }> {
    const data = await apiRequest<{ user: UserProfile; csrfToken: string }>('GET', '/api/auth/me');
    setCsrfToken(data.csrfToken);
    return data;
  },

  async updateProfile(payload: UpdateProfileRequest): Promise<{ user: UserProfile }> {
    return apiRequest('PATCH', '/api/profile', { body: payload, requiresCsrf: true });
  },

  // Discovery
  async searchRestaurants(query: Partial<RestaurantSearchQuery>): Promise<{
    restaurants: RestaurantDto[];
    total: number;
    limit: number;
    offset: number;
  }> {
    const params = new URLSearchParams();
    if (query.city) params.set('city', query.city);
    if (query.cuisine) params.set('cuisine', query.cuisine);
    if (query.q) params.set('q', query.q);
    if (query.openOnly) params.set('openOnly', 'true');
    if (query.priceBand) params.set('priceBand', String(query.priceBand));
    if (query.minRating) params.set('minRating', String(query.minRating));
    if (query.limit) params.set('limit', String(query.limit));
    if (query.offset) params.set('offset', String(query.offset));
    const qs = params.toString();
    return apiRequest('GET', `/api/restaurants${qs ? `?${qs}` : ''}`);
  },

  async getRestaurant(restaurantId: string): Promise<{
    restaurant: RestaurantDto;
    availability: { isCurrentlyOpen: boolean; reason?: string };
  }> {
    return apiRequest('GET', `/api/restaurants/${encodeURIComponent(restaurantId)}`);
  },

  async getMenu(restaurantId: string): Promise<GetMenuOutput> {
    return apiRequest('GET', `/api/restaurants/${encodeURIComponent(restaurantId)}/menu`);
  },

  async getDish(dishId: string): Promise<{ dish: DishDto; restaurant: RestaurantDto }> {
    return apiRequest('GET', `/api/dishes/${encodeURIComponent(dishId)}`);
  },

  async searchDishes(query: Partial<DishSearchQuery>): Promise<{
    dishes: Array<DishDto & { restaurant: RestaurantDto }>;
    total: number;
    limit: number;
    offset: number;
    uncertainAllergens: string[];
    allergenDisclaimer: string;
    safetyNotice?: string;
  }> {
    const params = new URLSearchParams();
    if (query.city) params.set('city', query.city);
    if (query.cuisine) params.set('cuisine', query.cuisine);
    if (query.restaurantId) params.set('restaurantId', query.restaurantId);
    if (query.q) params.set('q', query.q);
    if (query.diet) params.set('diet', query.diet);
    if (query.excludeAllergens && query.excludeAllergens.length > 0) {
      params.set('excludeAllergens', query.excludeAllergens.join(','));
    }
    if (query.maxPrice) params.set('maxPrice', String(query.maxPrice));
    if (query.minSpiceLevel !== undefined) params.set('minSpiceLevel', String(query.minSpiceLevel));
    if (query.maxSpiceLevel !== undefined) params.set('maxSpiceLevel', String(query.maxSpiceLevel));
    if (query.maxPrepMinutes) params.set('maxPrepMinutes', String(query.maxPrepMinutes));
    if (query.openOnly) params.set('openOnly', 'true');
    if (query.limit) params.set('limit', String(query.limit));
    if (query.offset) params.set('offset', String(query.offset));
    const qs = params.toString();
    return apiRequest('GET', `/api/dishes${qs ? `?${qs}` : ''}`);
  },

  // Cart & Checkout
  async getCart(): Promise<{ cart: CartDto }> {
    return apiRequest('GET', '/api/cart');
  },

  async addToCart(input: AddToCartInput): Promise<{ cart: CartDto }> {
    return apiRequest('POST', '/api/cart/items', { body: input, requiresCsrf: true });
  },

  async updateCartItem(input: UpdateCartItemInput): Promise<{ cart: CartDto }> {
    return apiRequest('PATCH', `/api/cart/items/${encodeURIComponent(input.dish_id)}`, {
      body: { quantity: input.quantity },
      requiresCsrf: true,
    });
  },

  async removeCartItem(dishId: string): Promise<{ cart: CartDto }> {
    return apiRequest('DELETE', `/api/cart/items/${encodeURIComponent(dishId)}`, {
      requiresCsrf: true,
    });
  },

  async abandonCart(): Promise<{ cart: CartDto }> {
    return apiRequest('POST', '/api/cart/abandon', { body: {}, requiresCsrf: true });
  },

  async previewCheckout(input: CheckoutPreviewInput): Promise<CheckoutPreviewOutput> {
    return apiRequest('POST', '/api/checkout/preview', { body: input, requiresCsrf: true });
  },

  async confirmOrder(
    input: ConfirmOrderInput,
  ): Promise<{ order: OrderDto; idempotentReplay: boolean }> {
    return apiRequest('POST', '/api/checkout/confirm', { body: input, requiresCsrf: true });
  },

  async listOrders(limit = 20, offset = 0): Promise<{
    orders: OrderDto[];
    total: number;
    limit: number;
    offset: number;
  }> {
    return apiRequest('GET', `/api/orders?limit=${limit}&offset=${offset}`);
  },

  async getOrder(orderId: string): Promise<{ order: OrderDto }> {
    return apiRequest('GET', `/api/orders/${encodeURIComponent(orderId)}`);
  },

  async listAgentSessions(): Promise<{ sessions: AgentSessionSummary[] }> {
    return apiRequest('GET', '/api/agent/sessions');
  },

  async deleteAgentSession(sessionId: string): Promise<{ deleted: boolean }> {
    return apiRequest('DELETE', `/api/agent/sessions/${encodeURIComponent(sessionId)}`, {
      requiresCsrf: true,
    });
  },

  // Genie Streaming Chat
  async streamAgentChat(
    input: { message: string; sessionId?: string; explicitConfirmFlag?: boolean },
    callbacks: AgentStreamCallbacks,
    signal?: AbortSignal,
  ): Promise<void> {
    const csrf = await ensureCsrfToken();
    const res = await fetch(buildUrl('/api/agent/chat/stream'), {
      method: 'POST',
      credentials: 'include',
      headers: {
        Accept: 'text/event-stream',
        'Content-Type': 'application/json',
        ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
      },
      body: JSON.stringify(input),
      ...(signal ? { signal } : {}),
    });

    if (!res.ok || !res.body) {
      let msg = `Genie stream failed (HTTP ${res.status}).`;
      let code = `HTTP_${res.status}`;
      try {
        const err = (await res.json()) as { error?: { code?: string; message?: string } };
        if (err.error?.message) msg = err.error.message;
        if (err.error?.code) code = err.error.code;
      } catch {
        // fallback text
      }
      throw new ApiClientError(res.status, code, msg);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const rawBlock = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        boundary = buffer.indexOf('\n\n');

        let eventType = 'message';
        const dataLines: string[] = [];
        for (const line of rawBlock.split('\n')) {
          if (line.startsWith('event:')) {
            eventType = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trim());
          }
        }

        if (dataLines.length === 0) continue;
        let parsed: Record<string, unknown>;
        try {
          const decoded = JSON.parse(dataLines.join('\n')) as unknown;
          if (!decoded || typeof decoded !== 'object' || Array.isArray(decoded)) {
            continue;
          }
          parsed = decoded as Record<string, unknown>;
        } catch {
          callbacks.onError?.({
            code: 'STREAM_PARSE_ERROR',
            message: 'Received a malformed event chunk from Genie stream.',
          });
          continue;
        }

        if (eventType === 'session' && typeof parsed.sessionId === 'string') {
          callbacks.onSession?.(parsed.sessionId);
        } else if (eventType === 'status') {
          callbacks.onStatus?.(parsed as { phase: string; message: string });
        } else if (eventType === 'tool_call') {
          callbacks.onToolCall?.(
            parsed as { toolCallId: string; name: string; arguments: Record<string, unknown> },
          );
        } else if (eventType === 'tool_result') {
          callbacks.onToolResult?.(parsed as unknown as AgentToolTraceItem);
        } else if (eventType === 'token' && typeof parsed.delta === 'string') {
          callbacks.onToken?.(parsed.delta);
        } else if (eventType === 'done') {
          callbacks.onDone?.(parsed as unknown as AgentChatTurnResult);
        } else if (eventType === 'error') {
          callbacks.onError?.(parsed as { code: string; message: string });
        }
      }
    }
  },
};
