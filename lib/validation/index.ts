// lib/validation/index.ts
// Future Wallet - Gold Standard for Bitcoin Multisig Custody
// Punto de entrada del módulo de validación

export * from './xpubValidator';
export * from './descriptorValidator';

// Re-export types from types.ts que son usados por los validators
export type { XpubValidationResult } from '../core/types';