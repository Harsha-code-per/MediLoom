/**
 * Dedicated Smart Redistribution Hub page at /app/redistribution.
 * Shows inter-facility transfer topology, constrained matching proposals, and staff approvals.
 * Collaborators: TransferProposalList.tsx
 * Governs: PROBLEM_ALIGNMENT.md › Smart Resource Redistribution
 */
import type { JSX } from 'react';
import type { Locale } from '../../shared/types/contracts.js';
import type {
  RedistributionProposal,
  SupplyPlanResponse,
} from '../../shared/types/plan-contracts.js';
import { TransferProposalList } from '../components/redistribution/TransferProposalList.js';
import type { TransferStatusMap } from '../hooks/use-transfer-actions.js';

/** Props for RedistributionPage view. */
export interface RedistributionPageProps {
  readonly locale: Locale;
  readonly plan: SupplyPlanResponse;
  readonly statuses: TransferStatusMap;
  readonly onUpdateStatus: (
    proposal: RedistributionProposal,
    status: 'approved' | 'dispatched',
  ) => Promise<void>;
}

/** Render focused inter-facility redistribution and authorization page. */
export function RedistributionPage({
  locale,
  plan,
  statuses,
  onUpdateStatus,
}: RedistributionPageProps): JSX.Element {
  return (
    <div className="page-stack">
      <div className="page-title-block">
        <h1>Smart Redistribution Hub</h1>
        <p className="hint-text">
          Review donor-to-recipient transfer matches, authorize dispatches, and export JSON
          manifests.
        </p>
      </div>
      <TransferProposalList
        locale={locale}
        transfers={plan.transfers}
        statuses={statuses}
        onUpdateStatus={onUpdateStatus}
      />
    </div>
  );
}
