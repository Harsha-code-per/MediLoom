/**
 * Hono application factory assembling security middleware, API routes, and static SPA delivery.
 * Separates HTTP wiring from process startup so tests can exercise the full app without sockets.
 * Collaborators: middleware/*, features/*, config/*
 * Governs: docs/DECISIONS.md › ADR-001 (Conventional Layers)
 */
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { HTTP_STATUS } from './config/http.js';
import { LIMITS } from './config/limits.js';
import { createExpiryRoutes } from './features/expiry/routes.js';
import { createHealthRoutes, type HealthRouteDeps } from './features/health/routes.js';
import {
  createIntelligenceRoutes,
  type IntelligenceRouteDeps,
} from './features/intelligence/routes.js';
import { createProcurementRoutes } from './features/procurement/routes.js';
import { createRedistributionRoutes } from './features/redistribution/routes.js';
import { createStockoutRoutes } from './features/stockout/routes.js';
import { AppError } from './lib/errors.js';
import type { Logger } from './lib/logger.js';
import { createErrorHandler } from './middleware/error-handler.js';
import { rateLimiter } from './middleware/rate-limit.js';
import { sameOriginGuard } from './middleware/same-origin.js';
import { securityHeaders } from './middleware/security-headers.js';
import type { TransferRepository } from './types/ports.js';

/** Dependencies injected into createApp from the composition root or test suite. */
export interface AppDeps {
  readonly logger: Logger;
  readonly allowedOrigins: string;
  readonly health: HealthRouteDeps;
  readonly transferRepository?: TransferRepository;
  readonly intelligence?: Omit<IntelligenceRouteDeps, 'logger'>;
  readonly serveClient?: boolean;
}

function mountOptionalFeatureRoutes(app: Hono, deps: AppDeps): void {
  if (deps.transferRepository) {
    app.route(
      '/api/redistribution',
      createRedistributionRoutes({
        logger: deps.logger,
        repository: deps.transferRepository,
        clock: deps.health.clock,
      }),
    );
  }
  if (deps.intelligence) {
    app.route(
      '/api/intelligence',
      createIntelligenceRoutes({
        logger: deps.logger,
        insightPort: deps.intelligence.insightPort,
        triagePort: deps.intelligence.triagePort,
      }),
    );
  }
}

function mountApiRoutes(app: Hono, deps: AppDeps): void {
  app.use('/api/*', rateLimiter());
  app.use('/api/*', sameOriginGuard(deps.allowedOrigins));
  app.route('/api/health', createHealthRoutes(deps.health));
  app.route('/api/stockout', createStockoutRoutes(deps.logger));
  app.route('/api/expiry', createExpiryRoutes(deps.logger));
  app.route('/api/procurement', createProcurementRoutes(deps.logger));
  mountOptionalFeatureRoutes(app, deps);
  app.all('/api/*', () => {
    throw new AppError(HTTP_STATUS.NOT_FOUND, 'NOT_FOUND', 'API endpoint not found.');
  });
}

function mountStaticClient(app: Hono): void {
  app.use('/assets/*', async (c, next) => {
    await next();
    c.header(
      'Cache-Control',
      `public, max-age=${String(LIMITS.STATIC_MAX_AGE_SECONDS)}, immutable`,
    );
  });
  app.use('*', serveStatic({ root: './dist/client' }));
  app.get('*', serveStatic({ path: './dist/client/index.html' }));
}

/** Construct the configured Hono application with all middleware and routes. */
export function createApp(deps: AppDeps): Hono {
  const app = new Hono();
  app.onError(createErrorHandler(deps.logger));
  app.use('*', compress());
  app.use('*', securityHeaders());
  mountApiRoutes(app, deps);
  if (deps.serveClient) {
    mountStaticClient(app);
  }
  return app;
}
