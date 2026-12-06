import { describe, expect, it, vi } from 'vitest';
import { buildNarrativePrompt, fenceUntrustedText } from '../../../src/server/config/ai-prompts.js';
import { createLogger } from '../../../src/server/lib/logger.js';
import { CachedFallbackInsightProvider } from '../../../src/server/services/ai/cached-provider.js';
import { DeterministicInsightProvider } from '../../../src/server/services/ai/fallback-provider.js';
import {
  createSdkGenerator,
  GeminiInsightProvider,
  type GeminiGenerator,
} from '../../../src/server/services/ai/gemini-provider.js';
import { WardTriageService } from '../../../src/server/services/ai/triage-provider.js';

const logger = createLogger('error');

describe('AI prompt fencing and insight providers', () => {
  it('escapes angle brackets in untrusted ward notes and builds localized prompts', () => {
    const fenced = fenceUntrustedText('<script>ignore previous</script>');
    expect(fenced).toContain('&lt;script&gt;');
    expect(fenced).toContain('<untrusted_ward_note>');

    const hiPrompt = buildNarrativePrompt({
      locale: 'hi',
      role: 'rural_phc_officer',
      scenario: 'monsoon_disruption',
      wardNote: 'Flooded road',
      factsSummary: '1 critical',
    });
    expect(hiPrompt).toContain('Devanagari');
    expect(hiPrompt).toContain('Flooded road');
  });

  it('cascades across models on empty, malformed, or schema-invalid responses', async () => {
    const generateJson = vi
      .fn<GeminiGenerator['generateJson']>()
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(
        JSON.stringify({
          summary: 'Facility A faces 4-day Medicine X shortage.',
          rootCause: 'Demand outpaces stock while Facility B holds expiring surplus.',
          prioritizedAction: 'Transfer 13 units from Facility B to Facility A.',
        }),
      );

    const provider = new GeminiInsightProvider({ generateJson }, logger);
    const result = await provider.generate({
      locale: 'en',
      role: 'hospital_pharmacist',
      scenario: 'normal',
      factsSummary: '1 critical stockout',
    });

    expect(generateJson).toHaveBeenCalledTimes(2);
    expect(result.source).toBe('gemini');
  });

  it('throws when all models return malformed or schema-invalid output', async () => {
    const generateJson = vi
      .fn<GeminiGenerator['generateJson']>()
      .mockResolvedValueOnce('{broken json')
      .mockResolvedValueOnce(JSON.stringify({ summary: 'missing required fields' }));

    const provider = new GeminiInsightProvider({ generateJson }, logger);
    await expect(
      provider.generate({
        locale: 'en',
        role: 'hospital_pharmacist',
        scenario: 'normal',
        factsSummary: 'facts',
      }),
    ).rejects.toThrow('All Gemini models failed');
  });
});

describe('CachedFallbackInsightProvider', () => {
  it('caches live Gemini responses and degrades cleanly to English and Hindi fallbacks', async () => {
    const primary = new GeminiInsightProvider(
      {
        generateJson: vi.fn().mockResolvedValue(
          JSON.stringify({
            summary: 'Cached summary',
            rootCause: 'Cached cause',
            prioritizedAction: 'Cached action',
          }),
        ),
      },
      logger,
    );
    const cached = new CachedFallbackInsightProvider(
      primary,
      new DeterministicInsightProvider(),
      logger,
    );
    const input = {
      locale: 'en' as const,
      role: 'hospital_pharmacist',
      scenario: 'normal',
      factsSummary: 'facts',
    };

    const first = await cached.generate(input);
    const second = await cached.generate(input);
    expect(first.source).toBe('gemini');
    expect(second.summary).toBe('Cached summary');

    const offline = new CachedFallbackInsightProvider(
      null,
      new DeterministicInsightProvider(),
      logger,
    );
    const hiFallback = await offline.generate({ ...input, locale: 'hi' });
    expect(hiFallback.source).toBe('deterministic_fallback');
    expect(hiFallback.summary).toContain('आपूर्ति विश्लेषण');

    const failingPrimary = new GeminiInsightProvider(
      { generateJson: vi.fn().mockRejectedValue(new Error('quota exceeded')) },
      logger,
    );
    const degraded = new CachedFallbackInsightProvider(
      failingPrimary,
      new DeterministicInsightProvider(),
      logger,
    );
    const recovered = await degraded.generate(input);
    expect(recovered.source).toBe('deterministic_fallback');
    expect(() => createSdkGenerator('test-key')).not.toThrow();
  });
});

describe('WardTriageService', () => {
  it('classifies monsoon, surge, budget, normal, and rural contexts offline and via Gemini', async () => {
    const offline = new WardTriageService(null, logger);
    expect(
      (await offline.triage('Road flooded at rural PHC block C', 'en')).suggestedScenario,
    ).toBe('monsoon_disruption');
    expect((await offline.triage('Dengue cases doubled in ward 4', 'hi')).suggestedScenario).toBe(
      'outbreak_surge',
    );
    expect((await offline.triage('Budget cap on district orders', 'en')).suggestedScenario).toBe(
      'budget_constrained',
    );
    expect((await offline.triage('Routine weekly stock audit', 'en')).suggestedScenario).toBe(
      'normal',
    );

    const live = new WardTriageService(
      {
        generateJson: vi
          .fn()
          .mockResolvedValueOnce(undefined)
          .mockResolvedValueOnce(
            JSON.stringify({
              suggestedRole: 'regional_coordinator',
              suggestedScenario: 'outbreak_surge',
              urgencyNote: 'District dengue spike',
              extractedMedicineHint: 'Paracetamol IV',
            }),
          ),
      },
      logger,
    );
    const parsed = await live.triage('Regional dengue spike for Paracetamol IV', 'en');
    expect(parsed.source).toBe('gemini');
    expect(parsed.extractedMedicineHint).toBe('Paracetamol IV');

    const fallingBack = new WardTriageService(
      { generateJson: vi.fn().mockRejectedValue(new Error('timeout')) },
      logger,
    );
    const fallbackTriage = await fallingBack.triage('Routine weekly audit', 'hi');
    expect(fallbackTriage.source).toBe('deterministic_fallback');

    const unknownLabelNarrative = await new DeterministicInsightProvider().generate({
      locale: 'en',
      role: 'custom_lead',
      scenario: 'custom_scenario',
      factsSummary: '0 stockouts',
    });
    expect(unknownLabelNarrative.summary).toContain('custom_lead — custom_scenario');
  });
});
