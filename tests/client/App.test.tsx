import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/client/App.js';

describe('MediLoom client shell', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders readiness status from /api/health and switches locale to Hindi', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 'ok',
            service: 'mediloom',
            aiConfigured: false,
            persistence: 'memory',
            timestamp: '2026-12-06T04:00:00.000Z',
          }),
          { status: 200 },
        ),
      ),
    );

    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Supply intelligence engine ready');
    });

    const langButton = screen.getByRole('button', { name: 'हिन्दी में देखें' });
    await user.click(langButton);
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('आवश्यक दवाओं');

    await user.click(screen.getByRole('button', { name: 'Switch to English' }));
    expect(document.documentElement.lang).toBe('en');
  });

  it('shows offline deterministic status when health endpoint fails or returns non-ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue('raw network error'));
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Offline deterministic mode active');
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('fail', { status: 503 })));
    const { unmount } = render(<App />);
    await waitFor(() => {
      expect(screen.getAllByRole('status').length).toBeGreaterThanOrEqual(2);
    });
    unmount();
  });
});
