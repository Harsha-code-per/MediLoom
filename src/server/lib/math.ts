/**
 * Deterministic rounding utilities shared by stockout, expiry, and redistribution engines.
 * Keeps precision factors defined once via DOMAIN_CONSTANTS.
 * Collaborators: src/server/config/domain-rules.ts, src/server/features/*
 * Governs: CODE_QUALITY.md › Zero Duplication
 */
import { DOMAIN_CONSTANTS } from '../config/domain-rules.js';

/** Round a numeric metric to one decimal place (0.1 resolution). */
export function roundToTenth(value: number): number {
  return Math.round(value * DOMAIN_CONSTANTS.PRECISION_FACTOR) / DOMAIN_CONSTANTS.PRECISION_FACTOR;
}

/** Round a daily burn rate metric to two decimal places (0.01 resolution). */
export function roundToHundredth(value: number): number {
  return Math.round(value * DOMAIN_CONSTANTS.BURN_PRECISION) / DOMAIN_CONSTANTS.BURN_PRECISION;
}
