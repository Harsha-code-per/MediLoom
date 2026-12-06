/**
 * Lazy-loaded clinical supply workbench uniting context controls, triage, and live intelligence.
 * Keeps initial landing payload minimal while rendering full analytics once loaded.
 * Collaborators: src/client/hooks/use-supply-plan.ts, src/client/components/*
 * Governs: EFFICIENCY.md › Route Code-Splitting, ACCESSIBILITY.md › Focus Management
 */
import type { JSX, RefObject } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { useSupplyPlan } from '../../hooks/use-supply-plan.js';
import { ExpiryHeatmap } from '../expiry/ExpiryHeatmap.js';
import { ContextBar } from '../intelligence/ContextBar.js';
import { DecisionVerdictCard } from '../intelligence/DecisionVerdictCard.js';
import { WardAlertTriage } from '../intelligence/WardAlertTriage.js';
import { ProcurementTable } from '../procurement/ProcurementTable.js';
import { TransferProposalList } from '../redistribution/TransferProposalList.js';
import { InventoryMatrix } from '../stockout/InventoryMatrix.js';
import { RunwayChartSvg } from '../stockout/RunwayChartSvg.js';

/** Props for SupplyWorkbench view. */
export interface SupplyWorkbenchProps {
  readonly locale: Locale;
  readonly verdictHeadingRef: RefObject<HTMLHeadingElement | null>;
}

/** Render interactive context controls, ward alert intake, and result-first supply intelligence. */
export function SupplyWorkbench({ locale, verdictHeadingRef }: SupplyWorkbenchProps): JSX.Element {
  const ctrl = useSupplyPlan(locale);

  return (
    <div className="workbench-stack">
      <ContextBar
        locale={locale}
        presetId={ctrl.presetId}
        role={ctrl.role}
        scenario={ctrl.scenario}
        onSelectPreset={ctrl.selectPreset}
        onChangeRole={ctrl.setRole}
        onChangeScenario={ctrl.setScenario}
      />
      <WardAlertTriage
        locale={locale}
        triageBanner={ctrl.triageBanner}
        onApplyAlert={ctrl.applyWardAlert}
      />
      {ctrl.planState.status === 'loading' ? (
        <p className="panel" role="status">
          Computing supply runway and constrained transfers...
        </p>
      ) : null}
      {ctrl.planState.status === 'error' ? (
        <p className="error-summary" role="alert">
          {ctrl.planState.message}
        </p>
      ) : null}
      {ctrl.planState.status === 'ready' ? (
        <div className="results-stack">
          <DecisionVerdictCard
            locale={locale}
            plan={ctrl.planState.data}
            headingRef={verdictHeadingRef}
          />
          <div className="two-col-grid">
            <RunwayChartSvg locale={locale} stockouts={ctrl.planState.data.stockouts} />
            <ExpiryHeatmap locale={locale} expiries={ctrl.planState.data.expiries} />
          </div>
          <TransferProposalList
            locale={locale}
            transfers={ctrl.planState.data.transfers}
            statuses={ctrl.transferStatuses}
            onUpdateStatus={ctrl.updateTransferStatus}
          />
          <InventoryMatrix
            locale={locale}
            stockouts={ctrl.planState.data.stockouts}
            onUpdateUnits={ctrl.updateUnits}
          />
          <ProcurementTable locale={locale} procurement={ctrl.planState.data.procurement} />
        </div>
      ) : null}
    </div>
  );
}
