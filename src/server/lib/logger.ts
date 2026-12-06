/**
 * Structured JSON logger with configurable severity thresholds.
 * Centralizes all server log emission so other modules never call raw console methods.
 * Collaborators: src/server/config/env.ts, src/server/middleware/error-handler.ts
 * Governs: CODE_QUALITY.md › Observability
 */

/** Supported log severity levels ordered from most verbose to critical. */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_RANK: Readonly<Record<LogLevel, number>> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

/** Structured logger contract injected into server services and middleware. */
export interface Logger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

interface LogEvent {
  readonly minLevel: LogLevel;
  readonly level: LogLevel;
  readonly message: string;
  readonly meta?: Record<string, unknown>;
}

function emit(event: LogEvent): void {
  if (LEVEL_RANK[event.level] < LEVEL_RANK[event.minLevel]) {
    return;
  }
  const entry = JSON.stringify({
    ts: new Date().toISOString(),
    level: event.level,
    message: event.message,
    ...(event.meta ? { meta: event.meta } : {}),
  });
  if (event.level === 'error') {
    console.error(entry);
    return;
  }
  if (event.level === 'warn') {
    console.warn(entry);
    return;
  }
  console.info(entry);
}

/** Create a structured JSON logger filtering entries below minLevel. */
export function createLogger(minLevel: LogLevel = 'info'): Logger {
  return {
    debug: (message, meta) => {
      emit({ minLevel, level: 'debug', message, ...(meta ? { meta } : {}) });
    },
    info: (message, meta) => {
      emit({ minLevel, level: 'info', message, ...(meta ? { meta } : {}) });
    },
    warn: (message, meta) => {
      emit({ minLevel, level: 'warn', message, ...(meta ? { meta } : {}) });
    },
    error: (message, meta) => {
      emit({ minLevel, level: 'error', message, ...(meta ? { meta } : {}) });
    },
  };
}
