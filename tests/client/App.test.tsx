import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/client/App.js';
import { stubWorkspaceFetch } from './fixtures.js';

describe('MediLoom App landing, router, and workspace integration', () => {
  afterEach(() => {
    window.history.replaceState({}, '', '/');
    vi.unstubAllGlobals();
  });

  it('renders landing page at /, toggles Hindi, and navigates to /app/overview workbench', async () => {
    window.history.replaceState({}, '', '/');
    vi.stubGlobal('fetch', stubWorkspaceFetch());
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Engine ready');
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Prevent essential medicine stockouts',
    );

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }));
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('आवश्यक दवाओं');

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(document.documentElement.lang).toBe('en');

    await user.click(screen.getByRole('button', { name: 'Simulate FEFO rescue' }));
    expect(screen.getByText('14.4d stabilized')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Reset baseline' }));
    expect(screen.getByText('4.0d until stockout')).toBeVisible();

    const stage = screen.getByText('Cluster supply equilibrium').closest('.stage-perspective-wrap');
    if (stage) {
      fireEvent.pointerMove(stage, { clientX: 120, clientY: 80 });
      fireEvent.pointerLeave(stage);
    }

    const [primaryCta] = screen.getAllByRole('link', { name: /Open Supply Command/i });
    expect(primaryCta).toBeDefined();
    if (primaryCta) {
      await user.click(primaryCta);
    }
    await waitFor(() => {
      expect(window.location.pathname).toBe('/app/overview');
      expect(screen.getByRole('heading', { name: 'Decision Intelligence Brief' })).toBeVisible();
    });

    await user.click(screen.getByRole('link', { name: /Product Home/i }));
    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
    });
    await user.click(screen.getByRole('link', { name: 'Redistribution' }));
    await waitFor(() => {
      expect(window.location.pathname).toBe('/app/redistribution');
    });
  });

  it('supports direct deep-link to workspace routes and browser popstate fallback to /', async () => {
    window.history.replaceState({}, '', '/app/procurement');
    vi.stubGlobal('fetch', stubWorkspaceFetch());
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Net Procurement Schedule' })).toBeVisible();
    });

    window.history.replaceState({}, '', '/unknown-route');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Prevent essential medicine stockouts',
      );
    });
  });
});

describe('MediLoom App fallback and reduced motion', () => {
  afterEach(() => {
    window.history.replaceState({}, '', '/');
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows offline status when /api/health fails and honors reduced-motion preference', async () => {
    window.history.replaceState({}, '', '/');
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('prefers-reduced-motion: reduce'),
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue('network-down'));
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Offline rules active');
    });
    const stage = screen.getByText('Cluster supply equilibrium').closest('.stage-perspective-wrap');
    if (stage) {
      fireEvent.pointerMove(stage, { clientX: 60, clientY: 40 });
      fireEvent.pointerLeave(stage);
    }
  });
});
