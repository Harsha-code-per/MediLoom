/**
 * Natural-language ward alert intake form with accessible validation and linked error summary.
 * Classifies unstructured notes into role/scenario parameters via POST /api/intelligence/triage.
 * Collaborators: src/client/config/labels.ts, src/client/hooks/use-supply-plan.ts
 * Governs: ACCESSIBILITY.md › Forms and Error Summary, PROBLEM_ALIGNMENT.md › Plain-Language AI
 */
import { useState, type JSX, type SyntheticEvent } from 'react';
import type { Locale } from '../../../shared/types/contracts.js';
import { CLIENT_LIMITS, SHELL_COPY, type UiCopy } from '../../config/labels.js';

/** Props for WardAlertTriage form component. */
export interface WardAlertTriageProps {
  readonly locale: Locale;
  readonly triageBanner: string | null;
  readonly onApplyAlert: (note: string) => Promise<void>;
}

interface TriageFormBodyProps {
  readonly copy: UiCopy;
  readonly note: string;
  readonly errorMsg: string | null;
  readonly submitting: boolean;
  readonly onChangeNote: (val: string) => void;
  readonly onSubmit: (event: SyntheticEvent) => void;
}

function TriageFormBody({
  copy,
  note,
  errorMsg,
  submitting,
  onChangeNote,
  onSubmit,
}: TriageFormBodyProps): JSX.Element {
  return (
    <form noValidate className="triage-form" onSubmit={onSubmit}>
      <label htmlFor="ward-alert-input" className="sr-only">
        {copy.triageTitle}
      </label>
      <input
        id="ward-alert-input"
        type="text"
        value={note}
        maxLength={CLIENT_LIMITS.MAX_WARD_NOTE_CHARS}
        placeholder={copy.triagePlaceholder}
        aria-invalid={errorMsg !== null}
        aria-describedby="ward-alert-hint"
        onChange={(e) => {
          onChangeNote(e.target.value);
        }}
      />
      <button type="submit" className="secondary-btn" disabled={submitting}>
        {copy.triageButton}
      </button>
    </form>
  );
}

async function submitWardNote(params: {
  readonly trimmed: string;
  readonly fallbackError: string;
  readonly onApplyAlert: (note: string) => Promise<void>;
  readonly reportError: (msg: string | null) => void;
  readonly setSubmitting: (busy: boolean) => void;
}): Promise<void> {
  params.reportError(null);
  params.setSubmitting(true);
  try {
    await params.onApplyAlert(params.trimmed);
  } catch (err) {
    params.reportError(err instanceof Error ? err.message : params.fallbackError);
  } finally {
    params.setSubmitting(false);
  }
}

/** Render plain-language ward alert triage input with custom noValidate error handling. */
export function WardAlertTriage({
  locale,
  triageBanner,
  onApplyAlert,
}: WardAlertTriageProps): JSX.Element {
  const copy = SHELL_COPY[locale];
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(event: SyntheticEvent): void {
    event.preventDefault();
    const trimmed = note.trim();
    if (trimmed.length < CLIENT_LIMITS.MIN_WARD_NOTE_CHARS) {
      setErrorMsg(copy.triageErrorTooShort);
      return;
    }
    void submitWardNote({
      trimmed,
      fallbackError: copy.triageErrorTooShort,
      onApplyAlert,
      reportError: setErrorMsg,
      setSubmitting,
    });
  }

  return (
    <section className="panel triage-panel" aria-labelledby="triage-heading">
      <div className="panel-header-row">
        <h2 id="triage-heading" className="panel-title">
          {copy.triageTitle}
        </h2>
        <button
          type="button"
          className="text-link-btn"
          onClick={() => {
            setNote('Dengue fever surge in ward 4; road to rural PHC C flooded by monsoon.');
            setErrorMsg(null);
          }}
        >
          {copy.triageSample}
        </button>
      </div>
      {errorMsg ? (
        <div role="alert" className="error-summary">
          <a href="#ward-alert-input">{errorMsg}</a>
        </div>
      ) : null}
      <TriageFormBody
        copy={copy}
        note={note}
        errorMsg={errorMsg}
        submitting={submitting}
        onChangeNote={setNote}
        onSubmit={handleSubmit}
      />
      <p id="ward-alert-hint" className="hint-text">
        {triageBanner ?? copy.triagePlaceholder}
      </p>
    </section>
  );
}
