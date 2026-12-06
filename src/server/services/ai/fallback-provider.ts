/**
 * Deterministic rule-based narrative generator implementing AiInsightPort.
 * Guarantees MediLoom explains root causes and next steps in plain human language offline.
 * Collaborators: src/server/types/ports.ts, src/shared/types/contracts.ts
 * Governs: docs/DECISIONS.md › ADR-003, PROBLEM_ALIGNMENT.md › Fail-Safe Operation
 */
import { ROLE_DISPLAY_NAMES, SCENARIO_DISPLAY_NAMES } from '../../../shared/types/contracts.js';
import type { AiInsightPort, DecisionNarrative, NarrativeInput } from '../../types/ports.js';

function lookupDisplayLabel(table: Readonly<Record<string, string>>, key: string): string {
  return table[key] ?? key;
}

/** Offline deterministic implementation of AiInsightPort using verified engine facts. */
export class DeterministicInsightProvider implements AiInsightPort {
  public readonly name = 'deterministic_fallback';

  /** Produce a localized, fact-grounded narrative without external network calls. */
  public generate(input: NarrativeInput): Promise<DecisionNarrative> {
    const roleLabel = lookupDisplayLabel(ROLE_DISPLAY_NAMES, input.role);
    const scenarioLabel = lookupDisplayLabel(SCENARIO_DISPLAY_NAMES, input.scenario);

    if (input.locale === 'hi') {
      return Promise.resolve({
        summary: `सक्रिय परिस्थिति — ${scenarioLabel}: आपूर्ति विश्लेषण पूर्ण हुआ। ${input.factsSummary}`,
        rootCause: 'उच्च दैनिक खपत, आपूर्तिकर्ता लीड-टाइम और समाप्ति के करीब बैच असंतुलन पैदा कर रहे हैं।',
        prioritizedAction:
          'प्रस्तावित अंतर-सुविधा स्थानांतरण को स्वीकृत करें और लीड-टाइम से कम स्टॉक वाली दवाओं का पुनः ऑर्डर जारी करें।',
        source: 'deterministic_fallback',
      });
    }
    return Promise.resolve({
      summary: `Supply plan for ${roleLabel} — ${scenarioLabel}: ${input.factsSummary}`,
      rootCause:
        'Elevated consumption velocity relative to supplier lead time and near-expiry surplus creates avoidable stockout exposure.',
      prioritizedAction:
        'Authorize matched surplus-to-deficit transfers immediately, then issue replenishment orders for facilities below reorder point.',
      source: 'deterministic_fallback',
    });
  }
}
