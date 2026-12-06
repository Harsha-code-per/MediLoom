/**
 * Named SVG geometry constants for MediLoom runway, network topology, and hero graphics.
 * Keeps coordinate systems, padding, and stroke radii centralized outside TSX components.
 * Collaborators: src/client/components/stockout/RunwayChartSvg.tsx, NetworkGraphSvg.tsx, HeroEquilibrium.tsx
 * Governs: CODE_QUALITY.md › No Magic Numbers, EFFICIENCY.md › Native SVG Graphics
 */

/** Shared SVG canvas dimensions and coordinate constants. */
export const CHART_GEOMETRY = {
  RUNWAY_WIDTH: 640,
  RUNWAY_HEIGHT: 260,
  PAD_LEFT: 48,
  PAD_RIGHT: 20,
  PAD_TOP: 20,
  PAD_BOTTOM: 36,
  HORIZON_DAYS: 14,
  CRITICAL_DAYS_X: 5,
  TICK_COUNT: 4,
  HERO_WIDTH: 520,
  HERO_HEIGHT: 220,
  NETWORK_WIDTH: 560,
  NETWORK_HEIGHT: 220,
  NODE_RADIUS: 26,
  SERIES_LIMIT: 4,
} as const;

/** Colorblind-safe palette strokes paired with dash patterns for runway curves. */
export const SERIES_STROKES = [
  { color: '#b91c1c', dash: 'none' },
  { color: '#0d6e6e', dash: '6 3' },
  { color: '#b45309', dash: '2 3' },
  { color: '#1d4ed8', dash: '10 4 2 4' },
] as const;
