/**
 * Interactive inter-facility redistribution proposal list with approval state and manifest export.
 * Enables authorized staff to approve transfers, mark dispatches, and download JSON manifests.
 * Collaborators: src/shared/types/plan-contracts.ts, src/client/config/labels.ts
 * Governs: PROBLEM_ALIGNMENT.md › Transfer Authorization Workflow
 */
import type { JSX } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import type { RedistributionProposal } from '../../../shared/types/plan-contracts.js';
import { SHELL_COPY, type UiCopy } from '../../config/labels.js';
import { NetworkGraphSvg } from './NetworkGraphSvg.js';

/** Props for TransferProposalList component. */
export interface TransferProposalListProps {
  readonly locale: Locale;
  readonly transfers: readonly RedistributionProposal[];
  readonly statuses: Readonly<Record<string, RedistributionProposal['status']>>;
  readonly onUpdateStatus: (
    proposal: RedistributionProposal,
    status: 'approved' | 'dispatched',
  ) => Promise<void>;
}

function downloadManifest(transfers: readonly RedistributionProposal[]): void {
  const payload = JSON.stringify({ generatedAt: new Date().toISOString(), transfers }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'mediloom-transfer-manifest.json';
  anchor.click();
  URL.revokeObjectURL(url);
}

interface ProposalItemProps {
  readonly tx: RedistributionProposal;
  readonly currentStatus: RedistributionProposal['status'];
  readonly copy: UiCopy;
  readonly onUpdateStatus: TransferProposalListProps['onUpdateStatus'];
}

function ProposalItemCard({
  tx,
  currentStatus,
  copy,
  onUpdateStatus,
}: ProposalItemProps): JSX.Element {
  const badgeTone = currentStatus === 'proposed' ? 'warning' : 'healthy';
  return (
    <li className="proposal-card">
      <div className="proposal-main">
        <p className="proposal-route">
          <strong>{tx.medicineName}</strong>: {tx.fromFacilityName} → {tx.toFacilityName} (
          <span className="mono-cell">{tx.transferUnits} units</span>)
        </p>
        <p className="proposal-meta">
          {tx.rationale} Transit: {tx.estimatedTransitDays}d · Donor post-cover:{' '}
          {tx.donorDaysAfterTransfer}d · Recipient post-cover: {tx.recipientDaysAfterTransfer}d
        </p>
      </div>
      <div className="proposal-actions">
        <span className={`severity-badge severity-${badgeTone}`}>
          {currentStatus.toUpperCase()}
        </span>
        {currentStatus === 'proposed' ? (
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              void onUpdateStatus(tx, 'approved');
            }}
          >
            {copy.approveLabel}
          </button>
        ) : null}
        {currentStatus === 'approved' ? (
          <button
            type="button"
            className="primary-cta"
            onClick={() => {
              void onUpdateStatus(tx, 'dispatched');
            }}
          >
            {copy.dispatchLabel}
          </button>
        ) : null}
      </div>
    </li>
  );
}

/** Render matched redistribution transfer proposals with approval controls. */
export function TransferProposalList({
  locale,
  transfers,
  statuses,
  onUpdateStatus,
}: TransferProposalListProps): JSX.Element {
  const copy = SHELL_COPY[locale];

  return (
    <section className="panel" aria-labelledby="redistribution-heading">
      <div className="panel-header-row">
        <h2 id="redistribution-heading" className="panel-title">
          {copy.redistributionHeading}
        </h2>
        {transfers.length > 0 ? (
          <button
            type="button"
            className="text-link-btn"
            onClick={() => {
              downloadManifest(transfers);
            }}
          >
            {copy.exportManifestLabel}
          </button>
        ) : null}
      </div>
      {transfers.length === 0 ? (
        <p className="empty-state">
          No eligible inter-facility transfers under current stock buffers and transport limits.
        </p>
      ) : (
        <>
          <NetworkGraphSvg transfers={transfers} />
          <ul className="proposal-list">
            {transfers.map((tx) => (
              <ProposalItemCard
                key={tx.id}
                tx={tx}
                currentStatus={statuses[tx.id] ?? tx.status}
                copy={copy}
                onUpdateStatus={onUpdateStatus}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
