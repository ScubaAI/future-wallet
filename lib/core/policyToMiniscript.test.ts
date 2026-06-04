// lib/core/policyToMiniscript.test.ts
// Future Wallet - Tests del generador de miniscript

import { describe, it, expect } from 'vitest';
import { policyToMiniscript, validateMiniscriptSyntax } from './policyToMiniscript';
import { PolicyConfig, Cosigner } from './types';

// Helper para crear fechas de test
const mockDate = new Date('2026-06-04');

function createMockCosigner(id: string, name: string, xpub: string): Cosigner {
  return {
    id,
    name,
    xpub,
    createdAt: mockDate,
    updatedAt: mockDate,
  };
}

describe('policyToMiniscript', () => {
  it('should throw for empty cosigners', () => {
    const policy = {
      id: 'test-id',
      name: 'Test',
      network: 'testnet' as const,
      version: '1.0.0',
      threshold: 1,
      cosigners: [],
      spendingPaths: [],
      globalTimelocks: [],
      policyType: 'standard' as const,
      tags: [],
      createdAt: mockDate,
      updatedAt: mockDate,
      validated: false,
    } satisfies PolicyConfig;

    expect(() => policyToMiniscript(policy)).toThrow('Policy must have at least one cosigner');
  });

  it('should throw for threshold less than 1', () => {
    const policy = {
      id: 'test-id',
      name: 'Test',
      network: 'testnet' as const,
      version: '1.0.0',
      threshold: 0,
      cosigners: [createMockCosigner('1', 'A', 'xpub1')],
      spendingPaths: [],
      globalTimelocks: [],
      policyType: 'standard' as const,
      tags: [],
      createdAt: mockDate,
      updatedAt: mockDate,
      validated: false,
    } satisfies PolicyConfig;

    expect(() => policyToMiniscript(policy)).toThrow('Threshold must be at least 1');
  });

  it('should generate simple 2-of-3 miniscript', () => {
    const policy = {
      id: 'test-id',
      name: 'Test',
      network: 'testnet' as const,
      version: '1.0.0',
      threshold: 2,
      cosigners: [
        createMockCosigner('1', 'A', 'xpub1'),
        createMockCosigner('2', 'B', 'xpub2'),
        createMockCosigner('3', 'C', 'xpub3'),
      ],
      spendingPaths: [],
      globalTimelocks: [],
      policyType: 'standard' as const,
      tags: [],
      createdAt: mockDate,
      updatedAt: mockDate,
      validated: false,
    } satisfies PolicyConfig;

    const result = policyToMiniscript(policy);
    
    expect(result.miniscript).toContain('thresh(2');
    expect(result.miniscript).toContain('pk(KEY1)');
    expect(result.miniscript).toContain('pk(KEY2)');
    expect(result.miniscript).toContain('pk(KEY3)');
    expect(result.warnings.length).toBe(0);
  });

  it('should generate 1-of-1 miniscript correctly', () => {
    const policy = {
      id: 'test-id',
      name: 'Test',
      network: 'testnet' as const,
      version: '1.0.0',
      threshold: 1,
      cosigners: [createMockCosigner('1', 'Solo', 'xpub1')],
      spendingPaths: [],
      globalTimelocks: [],
      policyType: 'standard' as const,
      tags: [],
      createdAt: mockDate,
      updatedAt: mockDate,
      validated: false,
    } satisfies PolicyConfig;

    const result = policyToMiniscript(policy);
    
    expect(result.miniscript).toBe('pk(KEY1)');
  });

  it('should reduce threshold if it exceeds cosigners count', () => {
    const policy = {
      id: 'test-id',
      name: 'Test',
      network: 'testnet' as const,
      version: '1.0.0',
      threshold: 5,
      cosigners: [
        createMockCosigner('1', 'A', 'xpub1'),
        createMockCosigner('2', 'B', 'xpub2'),
      ],
      spendingPaths: [],
      globalTimelocks: [],
      policyType: 'standard' as const,
      tags: [],
      createdAt: mockDate,
      updatedAt: mockDate,
      validated: false,
    } satisfies PolicyConfig;

    const result = policyToMiniscript(policy);
    
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.warnings[0]).toContain('exceeds');
  });
});

describe('validateMiniscriptSyntax', () => {
  it('should return invalid for empty string', () => {
    const result = validateMiniscriptSyntax('');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Miniscript is empty');
  });

  it('should return invalid for unmatched parentheses', () => {
    const result = validateMiniscriptSyntax('thresh(2, pk(KEY1)');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Unmatched');
  });

  it('should return valid for correct syntax', () => {
    const result = validateMiniscriptSyntax('thresh(2, pk(KEY1), pk(KEY2), pk(KEY3))');
    expect(result.isValid).toBe(true);
  });

  it('should return invalid for no keys', () => {
    const result = validateMiniscriptSyntax('or(pk(A), pk(B))');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('No KEY');
  });
});