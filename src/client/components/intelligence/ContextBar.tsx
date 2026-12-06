/**
 * Context selector panel using native fieldset/legend radio groups and preset triggers.
 * Demonstrates context-driven decision shifts across roles, scenarios, and benchmark datasets.
 * Collaborators: src/client/config/labels.ts, src/client/config/scenarios.ts
 * Governs: ACCESSIBILITY.md › Native Controls, PROBLEM_ALIGNMENT.md › Context Decisions
 */
import type { JSX } from 'react';
import type { Locale, ScenarioMode, UserRole } from '../../../shared/types/contracts.js';
import { SHELL_COPY, type UiCopy } from '../../config/labels.js';
import { SUPPLY_PRESETS } from '../../config/scenarios.js';

/** Props for ContextBar component. */
export interface ContextBarProps {
  readonly locale: Locale;
  readonly presetId: string;
  readonly role: UserRole;
  readonly scenario: ScenarioMode;
  readonly onSelectPreset: (id: string) => void;
  readonly onChangeRole: (role: UserRole) => void;
  readonly onChangeScenario: (scenario: ScenarioMode) => void;
}

const ROLES: readonly UserRole[] = [
  'hospital_pharmacist',
  'rural_phc_officer',
  'regional_coordinator',
];

const SCENARIOS: readonly ScenarioMode[] = [
  'normal',
  'outbreak_surge',
  'monsoon_disruption',
  'budget_constrained',
];

function RoleFieldset({
  role,
  copy,
  onChangeRole,
}: {
  readonly role: UserRole;
  readonly copy: UiCopy;
  readonly onChangeRole: (r: UserRole) => void;
}): JSX.Element {
  return (
    <fieldset className="choice-fieldset">
      <legend>{copy.roleLegend}</legend>
      <div className="radio-row">
        {ROLES.map((item) => (
          <label
            key={item}
            className={item === role ? 'radio-chip radio-chip-active' : 'radio-chip'}
          >
            <input
              type="radio"
              name="supply-role"
              value={item}
              checked={item === role}
              onChange={() => {
                onChangeRole(item);
              }}
            />
            <span>{copy.roleNames[item]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ScenarioFieldset({
  scenario,
  copy,
  onChangeScenario,
}: {
  readonly scenario: ScenarioMode;
  readonly copy: UiCopy;
  readonly onChangeScenario: (s: ScenarioMode) => void;
}): JSX.Element {
  return (
    <fieldset className="choice-fieldset">
      <legend>{copy.scenarioLegend}</legend>
      <div className="radio-row">
        {SCENARIOS.map((item) => (
          <label
            key={item}
            className={item === scenario ? 'radio-chip radio-chip-active' : 'radio-chip'}
          >
            <input
              type="radio"
              name="supply-scenario"
              value={item}
              checked={item === scenario}
              onChange={() => {
                onChangeScenario(item);
              }}
            />
            <span>{copy.scenarioNames[item]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Render accessible benchmark preset buttons and role/scenario radio fieldsets. */
export function ContextBar({
  locale,
  presetId,
  role,
  scenario,
  onSelectPreset,
  onChangeRole,
  onChangeScenario,
}: ContextBarProps): JSX.Element {
  const copy = SHELL_COPY[locale];

  return (
    <section className="panel context-panel" aria-label={copy.presetLabel}>
      <div className="preset-group">
        <h2 className="panel-title">{copy.presetLabel}</h2>
        <div className="chip-row">
          {SUPPLY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={preset.id === presetId ? 'chip-btn chip-btn-active' : 'chip-btn'}
              aria-pressed={preset.id === presetId}
              onClick={() => {
                onSelectPreset(preset.id);
              }}
            >
              <span>{locale === 'hi' ? preset.labelHi : preset.labelEn}</span>
              <small>{locale === 'hi' ? preset.summaryHi : preset.summaryEn}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="fieldset-grid">
        <RoleFieldset role={role} copy={copy} onChangeRole={onChangeRole} />
        <ScenarioFieldset scenario={scenario} copy={copy} onChangeScenario={onChangeScenario} />
      </div>
    </section>
  );
}
