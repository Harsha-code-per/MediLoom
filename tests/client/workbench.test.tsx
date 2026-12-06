import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SupplyWorkbench } from '../../src/client/components/workbench/SupplyWorkbench.js';
import { saveTransferDecision } from '../../src/client/lib/api-client.js';
import { mockSupplyPlan, stubWorkspaceFetch } from './fixtures.js';

describe('SupplyWorkbench overview, sidebar, and triage flows', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('drives sidebar collapse, ward triage validation, context switches, and module links', async () => {
    vi.stubGlobal('fetch', stubWorkspaceFetch());
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <SupplyWorkbench
        route="/app/overview"
        locale="en"
        engineStatusText="Engine ready"
        onToggleLocale={vi.fn()}
        onNavigate={onNavigate}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Gemini 2.5 Grounded Brief')).toBeVisible();
    });

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    await user.click(screen.getByRole('link', { name: 'Stock' }));
    expect(onNavigate).toHaveBeenCalledWith('/app/stockout');

    await user.click(screen.getByRole('button', { name: 'Apply Alert Context' }));
    expect(screen.getByRole('alert')).toHaveTextContent('at least 5 characters');

    await user.click(screen.getByRole('button', { name: 'Try dengue flood alert' }));
    await user.click(screen.getByRole('button', { name: 'Apply Alert Context' }));
    await waitFor(() => {
      expect(screen.getByText('Monsoon road alert active')).toBeVisible();
    });

    await user.click(screen.getByRole('radio', { name: 'Regional Coordinator' }));
    await user.click(screen.getByRole('radio', { name: 'Outbreak Surge (+40%)' }));
    await user.click(screen.getByRole('button', { name: /Rural Dengue Surge/i }));
    await user.click(screen.getByRole('link', { name: /Critical Stockouts/i }));
    expect(onNavigate).toHaveBeenCalledWith('/app/stockout');
  });
});

describe('SupplyWorkbench edge and Hindi states', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders Hindi labels, empty-transfer state, and error recovery states', async () => {
    const healthyEmptyPlan = {
      ...mockSupplyPlan,
      locale: 'hi' as const,
      summaryMetrics: {
        ...mockSupplyPlan.summaryMetrics,
        criticalStockouts: 0,
        atRiskExpiryUnits: 0,
        totalTransfersProposed: 0,
        totalUnitsRedistributed: 0,
      },
      transfers: [],
      narrative: {
        ...mockSupplyPlan.narrative,
        source: 'deterministic_fallback' as const,
      },
    };
    vi.stubGlobal('fetch', stubWorkspaceFetch({ plan: healthyEmptyPlan, triageFail: true }));

    const user = userEvent.setup();
    const { rerender } = render(
      <SupplyWorkbench
        route="/app/redistribution"
        locale="hi"
        engineStatusText="आपूर्ति इंजन तैयार"
        onToggleLocale={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/No eligible inter-facility transfers/i)).toBeVisible();
    });

    rerender(
      <SupplyWorkbench
        route="/app/overview"
        locale="hi"
        engineStatusText="आपूर्ति इंजन तैयार"
        onToggleLocale={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('नियम-आधारित इंजन सारांश')).toBeVisible();
    });

    await user.click(screen.getByRole('button', { name: 'डेंगू अलर्ट उदाहरण भरें' }));
    await user.click(screen.getByRole('button', { name: 'परिस्थिति लागू करें' }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeVisible();
    });

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue('string failure'));
    await user.click(screen.getByRole('radio', { name: 'क्षेत्रीय समन्वयक' }));
    await waitFor(() => {
      expect(screen.getAllByText('Unable to compute supply plan.')).toHaveLength(1);
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('bad', { status: 500 })));
    await expect(
      saveTransferDecision({
        id: 't1',
        medicineName: 'Med X',
        fromFacility: 'B',
        toFacility: 'A',
        units: 10,
        status: 'approved',
      }),
    ).rejects.toThrow('Could not save transfer authorization.');
  });
});
