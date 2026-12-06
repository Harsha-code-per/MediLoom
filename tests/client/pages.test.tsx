import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NetworkGraphSvg } from '../../src/client/components/redistribution/NetworkGraphSvg.js';
import { RunwayChartSvg } from '../../src/client/components/stockout/RunwayChartSvg.js';
import { SupplyWorkbench } from '../../src/client/components/workbench/SupplyWorkbench.js';
import { stubWorkspaceFetch } from './fixtures.js';

function renderModule(
  route: '/app/stockout' | '/app/expiry' | '/app/redistribution' | '/app/procurement',
) {
  return (
    <SupplyWorkbench
      route={route}
      locale="en"
      engineStatusText="Engine ready"
      onToggleLocale={vi.fn()}
      onNavigate={vi.fn()}
    />
  );
}

describe('SupplyWorkbench dedicated module pages', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('supports unit edits on /app/stockout and FEFO cards on /app/expiry', async () => {
    const fetchMock = stubWorkspaceFetch();
    vi.stubGlobal('fetch', fetchMock);
    const { rerender } = render(renderModule('/app/stockout'));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: '14-Day Stockout Runway Forecast' }),
      ).toBeVisible();
    });

    const unitInput = screen.getByLabelText('Units for Facility A District Referral Medicine X');
    fireEvent.change(unitInput, { target: { value: '42' } });
    expect(fetchMock).toHaveBeenCalled();

    rerender(renderModule('/app/expiry'));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'FEFO Expiry Wastage Intelligence' }),
      ).toBeVisible();
    });
  });

  it('supports transfer workflow on /app/redistribution and orders on /app/procurement', async () => {
    vi.stubGlobal('fetch', stubWorkspaceFetch());
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn(() => 'blob:mock'),
      revokeObjectURL: vi.fn(),
    });
    const user = userEvent.setup();
    const { rerender } = render(renderModule('/app/redistribution'));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Approve Transfer' })).toBeVisible();
    });
    await user.click(screen.getByRole('button', { name: 'Approve Transfer' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Mark Dispatched' })).toBeVisible();
    });
    await user.click(screen.getByRole('button', { name: 'Mark Dispatched' }));
    await user.click(screen.getByRole('button', { name: 'Export Manifest' }));

    rerender(renderModule('/app/procurement'));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Net Procurement Schedule' })).toBeVisible();
    });

    const { container } = render(<NetworkGraphSvg transfers={[]} />);
    expect(container.firstChild).toBeNull();
    const { container: emptyChart } = render(<RunwayChartSvg locale="en" stockouts={[]} />);
    expect(emptyChart.querySelector('polyline')).toBeNull();
  });
});
