/**
 * Composition root for the MediLoom Node server.
 * Validates environment configuration once, instantiates concrete ports, and starts HTTP listening.
 * Collaborators: src/server/config/env.ts, src/server/app.ts, src/server/lib/logger.ts
 * Governs: CODE_QUALITY.md › Composition Root
 */
import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { parseEnv } from './config/env.js';
import { createLogger } from './lib/logger.js';
import { InMemoryTransferRepository } from './services/repository/memory-repo.js';

const env = parseEnv(process.env);
const logger = createLogger(env.LOG_LEVEL);
const transferRepository = new InMemoryTransferRepository();

const app = createApp({
  logger,
  allowedOrigins: env.ALLOWED_ORIGINS,
  serveClient: env.NODE_ENV === 'production',
  transferRepository,
  health: {
    aiConfigured: Boolean(env.GEMINI_API_KEY),
    persistence: env.FIRESTORE_PROJECT_ID ? 'firestore' : 'memory',
    clock: { now: () => new Date() },
  },
});

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info('mediloom_server_started', {
    port: info.port,
    env: env.NODE_ENV,
    aiConfigured: Boolean(env.GEMINI_API_KEY),
  });
});

function shutdown(signal: string): void {
  logger.info('mediloom_server_stopping', { signal });
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});
process.on('SIGINT', () => {
  shutdown('SIGINT');
});
