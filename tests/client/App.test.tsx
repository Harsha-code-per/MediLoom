import { render, screen, waitFor } from '@testing-library/react';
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

  it('shows offline status when /api/health fails', async () => {
    window.history.replaceState({}, '', '/');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Offline rules active');
    });
  });
});
