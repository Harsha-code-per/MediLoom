/**
 * React hook managing authorization statuses for proposed inter-facility transfers.
 * Persists approved and dispatched states to /api/redistribution/decisions.
 * Collaborators: src/client/lib/api-client.ts, src/shared/types/plan-contracts.ts
 * Governs: PROBLEM_ALIGNMENT.md › Transfer Authorization Workflow
 */
import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';
import type { RedistributionProposal } from '../../shared/types/plan-contracts.js';
import { saveTransferDecision } from '../lib/api-client.js';

/** Map from transfer proposal ID to current workflow authorization status. */
export type TransferStatusMap = Readonly<Record<string, RedistributionProposal['status']>>;

/** Return shape of useTransferActions hook. */
export interface TransferActionsState {
  readonly transferStatuses: TransferStatusMap;
  readonly setTransferStatuses: Dispatch<SetStateAction<TransferStatusMap>>;
  readonly updateTransferStatus: (
    proposal: RedistributionProposal,
    status: 'approved' | 'dispatched',
  ) => Promise<void>;
}

/** Manage transfer approval/dispatch state synchronized with backend persistence. */
export function useTransferActions(): TransferActionsState {
  const [transferStatuses, setTransferStatuses] = useState<TransferStatusMap>({});

  const updateTransferStatus = useCallback(
    async (proposal: RedistributionProposal, status: 'approved' | 'dispatched') => {
      await saveTransferDecision({
        id: proposal.id,
        medicineName: proposal.medicineName,
        fromFacility: proposal.fromFacilityName,
        toFacility: proposal.toFacilityName,
        units: proposal.transferUnits,
        status,
      });
      setTransferStatuses((prev) => ({ ...prev, [proposal.id]: status }));
    },
    [],
  );

  return { transferStatuses, setTransferStatuses, updateTransferStatus };
}
