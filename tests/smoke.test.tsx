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

  it('renders Landing page with all 6 cities', async () => {
    renderAtRoute('/');
    const heading = await screen.findByRole('heading', { level: 1 });
    expect(heading.textContent).toMatch(/never guesses/i);
    for (const city of ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune', 'Chennai']) {
      expect(screen.getByRole('link', { name: city })).toBeTruthy();
    }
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
      '\nGEMINI_API_KEY=',
      '\nDATABASE_URL=',
      '\nSESSION_SECRET=',
      '\nCSRF_SECRET=',
      '\nMCP_SERVICE_SECRET=',
      '\nINTERNAL_MCP_TOKEN_SECRET=',
      '\nHF_TOKEN=',
    ]) {
      expect(example).not.toContain(forbidden);
    }
  });
});
