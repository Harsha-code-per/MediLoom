/**
 * Barrel re-exports for MediLoom server feature route factories.
 * Centralizes feature router wiring so app composition stays decoupled from internal folder layout.
 * Collaborators: src/server/app.ts, src/server/features/*
 * Governs: CODE_QUALITY.md › Modular Feature Verticals
 */
export { createExpiryRoutes } from './expiry/routes.js';
export { createHealthRoutes, type HealthRouteDeps } from './health/routes.js';
export { createIntelligenceRoutes, type IntelligenceRouteDeps } from './intelligence/routes.js';
export { createProcurementRoutes } from './procurement/routes.js';
export { createRedistributionRoutes } from './redistribution/routes.js';
export { createStockoutRoutes } from './stockout/routes.js';
