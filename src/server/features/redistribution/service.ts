/**
 * Smart resource redistribution engine matching surplus facilities to deficit clinics.
 * Prioritizes near-expiry surplus donors while enforcing buffer, shelf-life, and cold-chain rules.
 * Collaborators: src/server/config/domain-rules.ts, src/server/features/redistribution/strategies/registry.ts
 * Governs: PROBLEM_ALIGNMENT.md › Smart Resource Redistribution
 */
import type { FacilityStock, SupplyPlanRequest } from '../../../shared/types/contracts.js';
import type { RedistributionProposal } from '../../../shared/types/plan-contracts.js';
import {
  DOMAIN_CONSTANTS,
  resolveContextProfile,
  type ContextProfile,
} from '../../config/domain-rules.js';
import { estimateTransitDays, isTransferFeasible } from './strategies/registry.js';

interface DonorPoolEntry {
  readonly item: FacilityStock;
  available: number;
}

function roundTenth(value: number): number {
  return Math.round(value * DOMAIN_CONSTANTS.PRECISION_FACTOR) / DOMAIN_CONSTANTS.PRECISION_FACTOR;
}

function computeExcessUnits(donor: FacilityStock, context: ContextProfile): number {
  const burn = donor.dailyConsumption * context.demandMultiplier;
  const reserve = Math.ceil(burn * context.safetyBufferDays);
  return Math.max(0, Math.floor(donor.currentUnits - reserve));
}

function computeDeficitUnits(recipient: FacilityStock, context: ContextProfile): number {
  const burn = recipient.dailyConsumption * context.demandMultiplier;
  const target = Math.ceil(
    burn * (context.safetyBufferDays + DOMAIN_CONSTANTS.RECIPIENT_TARGET_EXTRA_DAYS),
  );
  return Math.max(0, Math.ceil(target - recipient.currentUnits));
}

interface ProposalBuildInput {
  readonly donor: FacilityStock;
  readonly recipient: FacilityStock;
  readonly units: number;
  readonly transitDays: number;
  readonly context: ContextProfile;
}

function formatUnitsLabel(count: number): string {
  return count === 1 ? '1 unit' : `${String(count)} units`;
}

function buildTransferRationale(units: number, preventsExpiryUnits: number): string {
  const transferLabel = formatUnitsLabel(units);
  if (preventsExpiryUnits > 0) {
    return `Transfers ${transferLabel} before expiry, saving ${formatUnitsLabel(preventsExpiryUnits)} from wastage.`;
  }
  return `Balances ${transferLabel} of surplus while preserving donor reserve buffer.`;
}

function buildProposal(input: ProposalBuildInput): RedistributionProposal {
  const { donor, recipient, units, transitDays, context } = input;
  const donorBurn = donor.dailyConsumption * context.demandMultiplier;
  const recBurn = recipient.dailyConsumption * context.demandMultiplier;
  const donorConsumable = Math.floor(donorBurn * donor.daysToExpiry);
  const preventsExpiryUnits = Math.min(
    units,
    Math.max(0, Math.round(donor.currentUnits - donorConsumable)),
  );
  return {
    id: `${donor.medicineId}-${donor.facilityId}-to-${recipient.facilityId}`,
    medicineId: donor.medicineId,
    medicineName: donor.medicineName,
    fromFacilityId: donor.facilityId,
    fromFacilityName: donor.facilityName,
    toFacilityId: recipient.facilityId,
    toFacilityName: recipient.facilityName,
    transferUnits: units,
    donorDaysAfterTransfer: roundTenth((donor.currentUnits - units) / donorBurn),
    recipientDaysAfterTransfer: roundTenth((recipient.currentUnits + units) / recBurn),
    estimatedTransitDays: transitDays,
    preventsExpiryUnits,
    coldChainCompliant: !donor.coldChainRequired || transitDays <= 2,
    rationale: buildTransferRationale(units, preventsExpiryUnits),
    status: 'proposed',
  };
}

interface MatchRecipientInput {
  readonly recipient: FacilityStock;
  readonly need: number;
  readonly donors: readonly DonorPoolEntry[];
  readonly context: ContextProfile;
}

function tryAllocateFromDonor(
  donorEntry: DonorPoolEntry,
  input: MatchRecipientInput,
  remainingNeed: number,
): RedistributionProposal | null {
  const { recipient, context } = input;
  const sameSite = donorEntry.item.facilityId === recipient.facilityId;
  if (
    sameSite ||
    donorEntry.available < DOMAIN_CONSTANTS.DONOR_MIN_EXCESS_UNITS ||
    remainingNeed <= 0
  ) {
    return null;
  }
  const transitDays = estimateTransitDays(donorEntry.item, recipient, context);
  const units = Math.min(remainingNeed, donorEntry.available);
  const candidate = {
    donor: donorEntry.item,
    recipient,
    context,
    proposedUnits: units,
    transitDays,
  };
  if (units <= 0 || !isTransferFeasible(candidate)) {
    return null;
  }
  donorEntry.available -= units;
  return buildProposal({ donor: donorEntry.item, recipient, units, transitDays, context });
}

function matchRecipient(input: MatchRecipientInput): RedistributionProposal[] {
  const proposals: RedistributionProposal[] = [];
  let remaining = input.need;
  for (const donorEntry of input.donors) {
    const proposal = tryAllocateFromDonor(donorEntry, input, remaining);
    if (proposal) {
      remaining -= proposal.transferUnits;
      proposals.push(proposal);
    }
  }
  return proposals;
}

function matchMedicineGroup(
  group: readonly FacilityStock[],
  context: ContextProfile,
): RedistributionProposal[] {
  const donors: DonorPoolEntry[] = group
    .map((item) => ({ item, available: computeExcessUnits(item, context) }))
    .filter((entry) => entry.available >= DOMAIN_CONSTANTS.DONOR_MIN_EXCESS_UNITS)
    .sort((a, b) => a.item.daysToExpiry - b.item.daysToExpiry);

  const recipients = group
    .map((item) => ({ item, need: computeDeficitUnits(item, context) }))
    .filter((entry) => entry.need > 0)
    .sort((a, b) => b.need - a.need);

  return recipients.flatMap((entry) =>
    matchRecipient({ recipient: entry.item, need: entry.need, donors, context }),
  );
}

/** Generate constraint-checked inter-facility redistribution proposals for a supply snapshot. */
export function proposeRedistributions(request: SupplyPlanRequest): RedistributionProposal[] {
  const context = resolveContextProfile(request.role, request.scenario);
  const byMedicine = new Map<string, FacilityStock[]>();
  for (const record of request.records) {
    const list = byMedicine.get(record.medicineId) ?? [];
    list.push(record);
    byMedicine.set(record.medicineId, list);
  }
  const allProposals: RedistributionProposal[] = [];
  for (const group of byMedicine.values()) {
    allProposals.push(...matchMedicineGroup(group, context));
  }
  return allProposals.sort((a, b) => b.transferUnits - a.transferUnits);
}
