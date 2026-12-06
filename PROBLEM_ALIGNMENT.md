# Problem Statement Alignment — MediLoom

## Chosen Vertical

**Hospital & District Pharmacy Supply Operations** — serving Hospital Pharmacy Leads, Rural PHC Medical Officers, and Regional Cold-Chain Coordinators managing essential medicines across connected last-mile facilities.

## Requirement Mapping (Scaffold -> Feature Roadmap)

| Brief Phrase                                       | Planned / Implemented Capability                                                                      | Code Location                                            | Verification                                   |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------- |
| Digital inventory & simulated supply-chain data    | Single Zod contract for facility inventory, consumption, expiry, lead time, and role/scenario context | `src/shared/types/contracts.ts`                          | `tests/server/app.test.ts`                     |
| Predictive Stockout Intelligence                   | Exponential-weighted runway forecast + Strategy Registry risk rules                                   | `src/server/features/stockout/` _(next milestone)_       | Unit + E2E                                     |
| Medicine Expiry Intelligence                       | FEFO near-expiry detection & wastage mitigation actions                                               | `src/server/features/expiry/` _(next milestone)_         | Unit + E2E                                     |
| Smart Resource Redistribution                      | Constraint-aware surplus-to-deficit matching & transfer authorization workflow                        | `src/server/features/redistribution/` _(next milestone)_ | Unit + E2E                                     |
| Intelligent Procurement Planning                   | Reorder point, safety stock, and inbound-adjusted purchase orders                                     | `src/server/features/procurement/` _(next milestone)_    | Unit + E2E                                     |
| AI Decision Intelligence & user context            | Grounded Gemini 2.5 narrative + ward alert parser with deterministic fallback                         | `src/server/features/intelligence/` _(next milestone)_   | Unit + E2E                                     |
| Practical real-world usability & bilingual support | Responsive clinical ledger UI, English + Hindi support, offline fallback                              | `src/client/`                                            | `tests/client/App.test.tsx`, `e2e/app.spec.ts` |
