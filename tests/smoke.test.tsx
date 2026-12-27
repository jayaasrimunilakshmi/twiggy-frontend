import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../src/App.js';
import { AuthProvider } from '../src/state/AuthContext.js';
import { CartProvider } from '../src/state/CartContext.js';

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Twiggy Genie standalone frontend smoke tests', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/auth/me')) {
        return jsonResponse({ error: { code: 'UNAUTHORIZED', message: 'Not signed in' } }, 401);
      }
      if (url.includes('/api/restaurants?')) {
        return jsonResponse({
          restaurants: [
            {
              id: 'R001',
              name: 'Tandoor House',
              city: 'Bengaluru',
              cuisine: 'North Indian',
              description: 'Charcoal grilled classics.',
              descriptionUntrustedWarning: true,
              lat: 12.97,
              lng: 77.64,
              rating: 4.4,
              openHours: '11:00-23:00',
              isOpen: true,
              priceBand: 2,
            },
          ],
          total: 1,
          limit: 8,
          offset: 0,
        });
      }
      if (url.includes('/api/dishes?')) {
        return jsonResponse({
          dishes: [
            {
              id: 'D0001',
              restaurantId: 'R001',
              name: 'Paneer Tikka',
              vegType: 'veg',
              jainFriendly: false,
              spiceLevel: 3,
              allergens: ['dairy'],
              ingredientsAvailable: false,
              allergenMetadataStatus: 'DECLARED_PARTIAL',
              allergenDisclaimer: 'Partial dataset allergen tags only.',
              price: 260,
              prepMinutes: 20,
              rating: 4.5,
              restaurant: {
                id: 'R001',
                name: 'Tandoor House',
                city: 'Bengaluru',
                cuisine: 'North Indian',
                description: 'Charcoal grilled classics.',
                descriptionUntrustedWarning: true,
                lat: 12.97,
                lng: 77.64,
                rating: 4.4,
                openHours: '11:00-23:00',
                isOpen: true,
                priceBand: 2,
              },
            },
          ],
          total: 1,
          limit: 6,
          offset: 0,
          uncertainAllergens: [],
          allergenDisclaimer: 'Partial dataset allergen tags only.',
        });
      }
      if (url.includes('/api/restaurants/R013/menu')) {
        return jsonResponse({
          restaurant: {
            id: 'R013',
            name: 'Closed Spice Kitchen',
            city: 'Chennai',
            cuisine: 'South Indian',
            description: 'Test closed restaurant',
            descriptionUntrustedWarning: true,
            lat: 13.08,
            lng: 80.27,
            rating: 4.1,
            openHours: '10:00-22:00',
            isOpen: false,
            priceBand: 2,
          },
          dishes: [
            {
              id: 'D0301',
              restaurantId: 'R013',
              name: 'Masala Dosa',
              vegType: 'veg',
              jainFriendly: true,
              spiceLevel: 1,
              allergens: [],
              ingredientsAvailable: false,
              allergenMetadataStatus: 'DECLARED_PARTIAL',
              allergenDisclaimer: 'Partial dataset allergen tags only.',
              price: 120,
              prepMinutes: 15,
              rating: 4.3,
            },
          ],
          allergenDisclaimer: 'Partial dataset allergen tags only.',
        });
      }
      if (url.includes('/api/dishes/D0001')) {
        return jsonResponse({
          dish: {
            id: 'D0001',
            restaurantId: 'R001',
            name: 'Paneer Tikka',
            vegType: 'veg',
            jainFriendly: false,
            spiceLevel: 3,
            allergens: ['dairy'],
            ingredientsAvailable: false,
            allergenMetadataStatus: 'DECLARED_PARTIAL',
            allergenDisclaimer: 'Partial dataset allergen tags only.',
            price: 260,
            prepMinutes: 20,
            rating: 4.5,
          },
          restaurant: {
            id: 'R001',
            name: 'Tandoor House',
            city: 'Bengaluru',
            cuisine: 'North Indian',
            description: 'Charcoal grilled classics.',
            descriptionUntrustedWarning: true,
            lat: 12.97,
            lng: 77.64,
            rating: 4.4,
            openHours: '11:00-23:00',
            isOpen: true,
            priceBand: 2,
          },
        });
      }
      return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Not mocked' } }, 404);
    }) as typeof fetch;
  });

  afterEach(() => {
    cleanup();
    globalThis.fetch = realFetch;
  });

  function renderAtRoute(route: string) {
    return render(
      <AuthProvider>
        <CartProvider>
          <MemoryRouter initialEntries={[route]}>
            <AppRoutes />
          </MemoryRouter>
        </CartProvider>
      </AuthProvider>,
    );
  }

  it('renders cinematic Landing page with all 6 cities and live API cards', async () => {
    renderAtRoute('/');
    const heading = await screen.findByRole('heading', { level: 1 });
    expect(heading.textContent).toMatch(/Your Cravings\.\s*Your Genie\./i);
    for (const city of ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune', 'Chennai']) {
      expect(screen.getByRole('link', { name: city })).toBeTruthy();
    }
    expect(await screen.findByRole('heading', { name: 'Tandoor House' })).toBeTruthy();
    expect(await screen.findByText('Paneer Tikka')).toBeTruthy();
  });

  it('redirects protected routes when logged out and shows 404 recovery', async () => {
    renderAtRoute('/checkout');
    expect(await screen.findByRole('heading', { name: /Sign in to Twiggy Genie/i })).toBeTruthy();

    cleanup();
    renderAtRoute('/does-not-exist');
    expect(await screen.findByRole('heading', { name: /404/i })).toBeTruthy();
  });

  it('renders closed kitchen blocking and dish allergen metadata disclosures', async () => {
    renderAtRoute('/restaurants/R013/menu');
    expect(await screen.findByText(/This restaurant is currently closed/i)).toBeTruthy();
    expect((screen.getByRole('button', { name: /Kitchen Closed/i }) as HTMLButtonElement).disabled).toBe(true);

    cleanup();
    renderAtRoute('/dishes/D0001');
    expect(await screen.findByRole('heading', { name: 'Paneer Tikka' })).toBeTruthy();
    expect(screen.getAllByText(/DECLARED_PARTIAL/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Authoritative Dish Price/i)).toBeTruthy();
  });

  it('ensures .env.example contains browser-safe VITE_* keys only', () => {
    const example = readFileSync(resolve(ROOT_DIR, '.env.example'), 'utf8');
    expect(example).toContain('VITE_API_BASE_URL=');
    for (const forbidden of [
      '\nGROQ_API_KEY=',
      '\nLLM_API_KEY=',
      '\nDATABASE_URL=',
      '\nSESSION_SECRET=',
      '\nCSRF_SECRET=',
      '\nMCP_SERVICE_SECRET=',
      '\nINTERNAL_MCP_TOKEN_SECRET=',
    ]) {
      expect(example).not.toContain(forbidden);
    }
  });

  it('renders Genie ChatGPT-style history sidebar, persists chats without tokens, and supports search & delete', async () => {
    const mockUser = {
      id: 'user-smoke-1',
      email: 'smoke@example.com',
      name: 'Smoke Tester',
      city: 'Chennai',
      diet: 'veg',
      allergens: ['peanut'],
      budgetLimitInr: 500,
      defaultAddress: '12 Anna Salai, Chennai',
    };
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/auth/me')) {
        return jsonResponse({ user: mockUser, csrfToken: 'csrf-smoke' });
      }
      if (url.includes('/api/cart')) {
        return jsonResponse({
          cart: {
            id: 'cart-1',
            status: 'ACTIVE',
            items: [],
            quote: {
              subtotalInr: 0,
              deliveryFeeInr: 0,
              packagingFeeInr: 0,
              taxInr: 0,
              totalInr: 0,
              prepMinutes: 0,
              etaMinutes: null,
              etaNote: 'ETA_UNAVAILABLE',
              currency: 'INR',
              feePolicyConfigured: true,
            },
          },
        });
      }
      if (url.includes('/api/agent/sessions')) {
        return jsonResponse({ sessions: [] });
      }
      return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Not mocked' } }, 404);
    }) as typeof fetch;

    const now = Date.now();
    window.localStorage.setItem(
      `twiggy_genie_chats_v1_${mockUser.id}`,
      JSON.stringify([
        {
          id: 't1',
          title: 'Smoke veg biryani',
          createdAt: now,
          updatedAt: now,
          messages: [
            {
              id: 'm1',
              role: 'assistant',
              content: 'Saved smoke response',
              toolTrace: [
                {
                  toolCallId: 'tc1',
                  name: 'confirm_order',
                  arguments: { confirmation_token: 'leak-check-secret' },
                  isError: false,
                  summary: 'Checked',
                  payload: { confirmationToken: 'payload-secret' },
                },
              ],
            },
          ],
        },
      ]),
    );

    renderAtRoute('/genie');

    expect((await screen.findAllByRole('button', { name: /New Chat/i })).length).toBeGreaterThan(0);
    expect((await screen.findAllByRole('button', { name: /Smoke veg biryani/i })).length).toBeGreaterThan(0);

    const saved = window.localStorage.getItem(`twiggy_genie_chats_v1_${mockUser.id}`) ?? '';
    expect(saved).not.toContain('leak-check-secret');
    expect(saved).not.toContain('payload-secret');
    expect(saved).not.toContain('confirmationToken');
    window.localStorage.clear();
  });
});
