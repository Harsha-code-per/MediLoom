/**
 * Discriminated union state types for MediLoom client workflows.
 * Makes illegal UI state combinations unrepresentable at compile time.
 * Collaborators: src/client/hooks/*, src/client/components/*
 * Governs: CODE_QUALITY.md › Type Safety
 */

/** Async request lifecycle discriminated union. */
export type AsyncState<T> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly data: T }
  | { readonly status: 'error'; readonly message: string };
