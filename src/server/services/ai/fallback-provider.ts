/**
 * Deterministic rule-based narrative generator implementing AiInsightPort.
 * Guarantees MediLoom explains root causes and next steps cleanly even when AI is offline.
 * Collaborators: src/server/types/ports.ts, src/server/services/ai/cached-provider.ts
 * Governs: docs/DECISIONS.md › ADR-003, PROBLEM_ALIGNMENT.md › Fail-Safe Operation
 */
import type { AiInsightPort, DecisionNarrative, NarrativeInput } from '../../types/ports.js';

/** Offline deterministic implementation of AiInsightPort using verified engine facts. */
export class DeterministicInsightProvider implements AiInsightPort {
  public readonly name = 'deterministic_fallback';

  /** Produce a localized, fact-grounded narrative without external network calls. */
  public generate(input: NarrativeInput): Promise<DecisionNarrative> {
    if (input.locale === 'hi') {
      return Promise.resolve({
        summary: `सक्रिय स्थिति (${input.scenario}) के आधार पर आपूर्ति विश्लेषण पूर्ण हुआ। ${input.factsSummary}`,
        rootCause: 'उच्च दैनिक खपत, आपूर्तिकर्ता लीड-टाइम और समाप्ति के करीब बैच असंतुलन पैदा कर रहे हैं।',
        prioritizedAction:
          'प्रस्तावित अंतर-सुविधा स्थानांतरण को स्वीकृत करें और लीड-टाइम से कम स्टॉक वाली दवाओं का पुनः ऑर्डर जारी करें।',
        source: 'deterministic_fallback',
      });
    }
    return Promise.resolve({
      summary: `Supply intelligence evaluated for ${input.role} under ${input.scenario}. ${input.factsSummary}`,
      rootCause:
        'Elevated consumption velocity relative to supplier lead time and near-expiry surplus creates avoidable stockout exposure.',
      prioritizedAction:
        'Authorize matched surplus-to-deficit transfers immediately, then issue replenishment orders for facilities below reorder point.',
      source: 'deterministic_fallback',
    });
  }
}
