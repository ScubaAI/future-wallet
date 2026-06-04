// lib/core/types.test.ts
// Future Wallet - Tests de tipos y validaciones

import { describe, it, expect } from 'vitest';
import { 
  isPolicyConfig, 
  isCosigner, 
  isTimelock,
  timeToBlocks,
  BLOCKS_PER_DAY,
  BLOCKS_PER_WEEK,
  BLOCKS_PER_MONTH,
  BLOCKS_PER_YEAR,
} from './types';

describe('Type Guards', () => {
  it('isPolicyConfig should return true for valid policy', () => {
    const policy = {
      id: 'test-id',
      name: 'Test Policy',
      network: 'testnet' as const,
      version: '1.0.0',
      threshold: 2,
      cosigners: [],
      spendingPaths: [],
      globalTimelocks: [],
      policyType: 'standard' as const,
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      validated: false,
    };

    expect(isPolicyConfig(policy)).toBe(true);
  });

  it('isPolicyConfig should return false for invalid policy', () => {
    expect(isPolicyConfig(null)).toBe(false);
    expect(isPolicyConfig({})).toBe(false);
    expect(isPolicyConfig({ id: 'test' })).toBe(false);
  });

  it('isCosigner should return true for valid cosigner', () => {
    const cosigner = {
      id: 'cosigner-id',
      name: 'Ledger',
      xpub: 'zpub...',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    expect(isCosigner(cosigner)).toBe(true);
  });

  it('isTimelock should return true for valid timelock', () => {
    const timelock = {
      id: 'timelock-id',
      type: 'relative' as const,
      value: 4320,
      humanReadable: '6 months',
    };

    expect(isTimelock(timelock)).toBe(true);

    const absoluteTimelock = {
      id: 'timelock-id',
      type: 'absolute' as const,
      value: 840000,
      humanReadable: 'block 840000',
    };

    expect(isTimelock(absoluteTimelock)).toBe(true);
  });
});

describe('timeToBlocks', () => {
  it('should convert days to blocks correctly', () => {
    expect(timeToBlocks(1, 'days')).toBe(BLOCKS_PER_DAY);
    expect(timeToBlocks(30, 'days')).toBe(30 * BLOCKS_PER_DAY);
  });

  it('should convert months to blocks correctly', () => {
    expect(timeToBlocks(1, 'months')).toBe(BLOCKS_PER_MONTH);
    expect(timeToBlocks(6, 'months')).toBe(6 * BLOCKS_PER_MONTH);
  });

  it('should convert years to blocks correctly', () => {
    expect(timeToBlocks(1, 'years')).toBe(BLOCKS_PER_YEAR);
  });
});