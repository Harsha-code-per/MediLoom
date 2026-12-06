/**
 * React hook orchestrating MediLoom supply plan state, context changes, and ward triage.
 * Keeps UI state typed as a discriminated union and re-computes plans whenever context shifts.
 * Collaborators: src/client/lib/api-client.ts, src/client/hooks/use-transfer-actions.ts
 * Governs: PROBLEM_ALIGNMENT.md › Context-Driven Decisions, CODE_QUALITY.md › State Machine
 */
import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type {
  FacilityStock,
  Locale,
  ScenarioMode,
  UserRole,
} from '../../shared/types/contracts.js';
import type {
  RedistributionProposal,
  SupplyPlanResponse,
} from '../../shared/types/plan-contracts.js';
import { SUPPLY_PRESETS } from '../config/scenarios.js';
import { requestSupplyPlan, requestWardTriage } from '../lib/api-client.js';
import type { AsyncState } from '../types/ui-state.js';
import { useTransferActions, type TransferStatusMap } from './use-transfer-actions.js';

/** Interactive supply workbench controller state and actions. */
export interface SupplyPlanController {
  readonly presetId: string;
  readonly role: UserRole;
  readonly scenario: ScenarioMode;
  readonly records: readonly FacilityStock[];
  readonly planState: AsyncState<SupplyPlanResponse>;
  readonly transferStatuses: TransferStatusMap;
  readonly triageBanner: string | null;
  readonly selectPreset: (id: string) => void;
  readonly setRole: (role: UserRole) => void;
  readonly setScenario: (scenario: ScenarioMode) => void;
  readonly updateUnits: (facilityId: string, medicineId: string, nextUnits: number) => void;
  readonly applyWardAlert: (note: string) => Promise<void>;
  readonly updateTransferStatus: (
    proposal: RedistributionProposal,
    status: 'approved' | 'dispatched',
  ) => Promise<void>;
}

interface PlanParams {
  readonly role: UserRole;
  readonly scenario: ScenarioMode;
  readonly locale: Locale;
  readonly records: readonly FacilityStock[];
  readonly wardNote: string | undefined;
}

interface WorkbenchDraft {
  readonly presetId: string;
  readonly role: UserRole;
  readonly scenario: ScenarioMode;
  readonly records: readonly FacilityStock[];
  readonly wardNote: string | undefined;
  readonly triageBanner: string | null;
}

function useFetchedPlan(params: PlanParams): AsyncState<SupplyPlanResponse> {
  const [planState, setPlanState] = useState<AsyncState<SupplyPlanResponse>>({ status: 'loading' });
  const { role, scenario, locale, records, wardNote } = params;

  useEffect(() => {
    let active = true;
    const body = {
      role,
      scenario,
      locale,
      records: [...records],
      ...(wardNote ? { wardNote } : {}),
    };
    requestSupplyPlan(body)
      .then((data) => {
        if (active) setPlanState({ status: 'ready', data });
      })
      .catch((err: unknown) => {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Unable to compute supply plan.';
          setPlanState({ status: 'error', message: msg });
        }
      });
    return () => {
      active = false;
    };
  }, [role, scenario, locale, records, wardNote]);

  return planState;
}

function replaceRecordUnits(
  prev: readonly FacilityStock[],
  patch: { readonly facilityId: string; readonly medicineId: string; readonly nextUnits: number },
): readonly FacilityStock[] {
  const clamped = Math.max(0, Math.round(patch.nextUnits));
  return prev.map((row) =>
    row.facilityId === patch.facilityId && row.medicineId === patch.medicineId
      ? { ...row, currentUnits: clamped }
      : row,
  );
}

function createInitialDraft(): WorkbenchDraft {
  const base = SUPPLY_PRESETS[0];
  if (!base) {
    throw new Error('At least one benchmark preset must be configured.');
  }
  return {
    presetId: base.id,
    role: base.defaultRole,
    scenario: base.defaultScenario,
    records: base.records,
    wardNote: undefined,
    triageBanner: null,
  };
}

function usePresetSelector(
  setDraft: Dispatch<SetStateAction<WorkbenchDraft>>,
  setTransferStatuses: Dispatch<SetStateAction<TransferStatusMap>>,
): (id: string) => void {
  return useCallback(
    (id: string) => {
      const found = SUPPLY_PRESETS.find((preset) => preset.id === id);
      if (!found) return;
      setDraft({
        presetId: found.id,
        role: found.defaultRole,
        scenario: found.defaultScenario,
        records: found.records,
        wardNote: undefined,
        triageBanner: null,
      });
      setTransferStatuses({});
    },
    [setDraft, setTransferStatuses],
  );
}

function useContextMutators(setDraft: Dispatch<SetStateAction<WorkbenchDraft>>) {
  const setRole = useCallback(
    (role: UserRole) => {
      setDraft((prev) => ({ ...prev, role }));
    },
    [setDraft],
  );
  const setScenario = useCallback(
    (scenario: ScenarioMode) => {
      setDraft((prev) => ({ ...prev, scenario }));
    },
    [setDraft],
  );
  const updateUnits = useCallback(
    (facilityId: string, medicineId: string, nextUnits: number) => {
      setDraft((prev) => ({
        ...prev,
        records: replaceRecordUnits(prev.records, { facilityId, medicineId, nextUnits }),
      }));
    },
    [setDraft],
  );
  return { setRole, setScenario, updateUnits };
}

function useWardAlertAction(
  locale: Locale,
  setDraft: Dispatch<SetStateAction<WorkbenchDraft>>,
): (note: string) => Promise<void> {
  return useCallback(
    async (note: string) => {
      const triage = await requestWardTriage(note, locale);
      setDraft((prev) => ({
        ...prev,
        role: triage.suggestedRole,
        scenario: triage.suggestedScenario,
        wardNote: note,
        triageBanner: triage.urgencyNote,
      }));
    },
    [locale, setDraft],
  );
}

/** Manage supply planning inputs, live backend forecasts, and transfer authorizations. */
export function useSupplyPlan(locale: Locale): SupplyPlanController {
  const [draft, setDraft] = useState<WorkbenchDraft>(createInitialDraft);
  const { transferStatuses, setTransferStatuses, updateTransferStatus } = useTransferActions();
  const planState = useFetchedPlan({
    role: draft.role,
    scenario: draft.scenario,
    locale,
    records: draft.records,
    wardNote: draft.wardNote,
  });
  const selectPreset = usePresetSelector(setDraft, setTransferStatuses);
  const applyWardAlert = useWardAlertAction(locale, setDraft);
  const mutators = useContextMutators(setDraft);

  return {
    ...draft,
    planState,
    transferStatuses,
    selectPreset,
    applyWardAlert,
    ...mutators,
    updateTransferStatus,
  };
}
