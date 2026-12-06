/**
 * Intelligence Facade orchestrating stockout, expiry, redistribution, procurement, and AI narrative.
 * Guarantees deterministic engines compute all numeric metrics before requesting AI explanation.
 * Collaborators: features/stockout, features/expiry, features/redistribution, features/procurement, types/ports.ts
 * Governs: docs/DECISIONS.md › ADR-006 (Intelligence Facade), PROBLEM_ALIGNMENT.md › AI Decision Intelligence
 */
import type { SupplyPlanRequest } from '../../../shared/types/contracts.js';
import type {
  ExpiryRisk,
  ProcurementOrder,
  RedistributionProposal,
  StockoutForecast,
  SupplyPlanResponse,
} from '../../../shared/types/plan-contracts.js';
import type { AiInsightPort } from '../../types/ports.js';
import { analyzeExpiryRisk } from '../expiry/service.js';
import { planProcurement } from '../procurement/service.js';
import { proposeRedistributions } from '../redistribution/service.js';
import { analyzeStockouts } from '../stockout/service.js';

interface SummaryBuildInput {
  readonly stockouts: readonly StockoutForecast[];
  readonly expiries: readonly ExpiryRisk[];
  readonly transfers: readonly RedistributionProposal[];
  readonly procurement: readonly ProcurementOrder[];
}

function buildSummaryMetrics(input: SummaryBuildInput): SupplyPlanResponse['summaryMetrics'] {
  const criticalStockouts = input.stockouts.filter((s) => s.severity === 'critical').length;
  const atRiskExpiryUnits = input.expiries.reduce((sum, e) => sum + e.atRiskExpiryUnits, 0);
  const totalUnitsRedistributed = input.transfers.reduce((sum, t) => sum + t.transferUnits, 0);
  const totalProcurementCostInr = input.procurement.reduce((sum, p) => sum + p.estimatedCostInr, 0);
  return {
    totalRecords: input.stockouts.length,
    criticalStockouts,
    atRiskExpiryUnits,
    totalTransfersProposed: input.transfers.length,
    totalUnitsRedistributed,
    totalProcurementCostInr,
  };
}

function buildFactsSummary(
  metrics: SupplyPlanResponse['summaryMetrics'],
  topStockout: StockoutForecast | undefined,
  topTransfer: RedistributionProposal | undefined,
): string {
  const leadRisk = topStockout
    ? `${topStockout.facilityName} ${topStockout.medicineName} cover is ${String(topStockout.daysOfCover)}d`
    : 'No stockout risks';
  const leadMove = topTransfer
    ? `Top transfer moves ${String(topTransfer.transferUnits)}u ${topTransfer.medicineName} from ${topTransfer.fromFacilityName} to ${topTransfer.toFacilityName}`
    : 'No transfers needed';
  return `${String(metrics.criticalStockouts)} critical stockouts, ${String(metrics.atRiskExpiryUnits)} at-risk expiry units, ${String(metrics.totalUnitsRedistributed)} units matched for redistribution. ${leadRisk}. ${leadMove}.`;
}

/** Run the complete supply-chain intelligence pipeline and enrich with grounded AI explanation. */
export async function generateSupplyPlan(
  request: SupplyPlanRequest,
  insightPort: AiInsightPort,
): Promise<SupplyPlanResponse> {
  const stockouts = analyzeStockouts(request);
  const expiries = analyzeExpiryRisk(request);
  const transfers = proposeRedistributions(request);
  const procurement = planProcurement(request, transfers);
  const summaryMetrics = buildSummaryMetrics({ stockouts, expiries, transfers, procurement });
  const factsSummary = buildFactsSummary(summaryMetrics, stockouts[0], transfers[0]);

  const narrative = await insightPort.generate({
    locale: request.locale,
    role: request.role,
    scenario: request.scenario,
    ...(request.wardNote ? { wardNote: request.wardNote } : {}),
    factsSummary,
  });

  return {
    role: request.role,
    scenario: request.scenario,
    locale: request.locale,
    summaryMetrics,
    stockouts,
    expiries,
    transfers,
    procurement,
    narrative,
  };
}
