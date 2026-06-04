// lib/validation/xpubValidator.test.ts
// Future Wallet - Tests de validación de xpubs

import { describe, it, expect } from 'vitest';
import {
  isValidXpub,
  detectXpubType,
  getXpubNetwork,
  isValidFingerprint,
  isValidDerivationPath,
  validateXpubComplete,
  validateCosigner,
} from './xpubValidator';
import { Cosigner } from '../core/types';

// Xpubs de ejemplo válidas (formato correcto, no necesariamente reales)
const VALID_XPUBS = {
  xpub: 'xpub6C' + 'Z'.repeat(112 - 4),
  ypub: 'ypub6' + 'Z'.repeat(112 - 4),
  zpub: 'zpub6' + 'Z'.repeat(112 - 4),
  tpub: 'tpub6' + 'Z'.repeat(112 - 4),
};

describe('isValidXpub', () => {
  it('should return false for empty string', () => {
    expect(isValidXpub('')).toBe(false);
    expect(isValidXpub('   ')).toBe(false);
  });

  it('should return false for invalid format', () => {
    expect(isValidXpub('invalid')).toBe(false);
    expect(isValidXpub('privatekey123')).toBe(false);
  });
});

describe('detectXpubType', () => {
  it('should detect type correctly', () => {
    // Nota: estos son ejemplos de formato, no xpubs reales
    expect(detectXpubType('xpub6Cz').startsWith('xpub')).toBeTruthy();
    expect(detectXpubType('ypub6').startsWith('ypub')).toBeTruthy();
    expect(detectXpubType('zpub6').startsWith('zpub')).toBeTruthy();
    expect(detectXpubType('tpub6').startsWith('tpub')).toBeTruthy();
  });

  it('should return null for invalid xpub', () => {
    expect(detectXpubType('invalid')).toBeNull();
  });
});

describe('isValidFingerprint', () => {
  it('should validate correct fingerprints', () => {
    expect(isValidFingerprint('d34db33f')).toBe(true);
    expect(isValidFingerprint('00000000')).toBe(true);
    expect(isValidFingerprint('FFFFFFFF')).toBe(true);
  });

  it('should reject invalid fingerprints', () => {
    expect(isValidFingerprint('invalid')).toBe(false);
    expect(isValidFingerprint('d34db33')).toBe(false); // muy corto
    expect(isValidFingerprint('d34db33f1')).toBe(false); // muy largo
    expect(isValidFingerprint('ghijklmn')).toBe(false); // caracteres no hex
  });
});

describe('isValidDerivationPath', () => {
  it('should validate correct derivation paths', () => {
    expect(isValidDerivationPath("m/84'/0'/0'")).toBe(true);
    expect(isValidDerivationPath("m/44'/0'/0'")).toBe(true);
    expect(isValidDerivationPath("m/0/1/2")).toBe(true);
    expect(isValidDerivationPath("m/0'/1'/2'/3'")).toBe(true);
  });

  it('should reject invalid derivation paths', () => {
    expect(isValidDerivationPath('invalid')).toBe(false);
    expect(isValidDerivationPath('m')).toBe(false);
    expect(isValidDerivationPath("m/-1/0")).toBe(false);
    expect(isValidDerivationPath("m/1/2/3'invalid")).toBe(false);
  });
});

describe('validateXpubComplete', () => {
  it('should validate complete xpub', () => {
    const result = validateXpubComplete(
      'zpub6C' + 'Z'.repeat(112 - 4),
      'd34db33f',
      "m/84'/0'/0'"
    );

    expect(result.isValid).toBe(true);
    expect(result.type).toBe('zpub');
    expect(result.fingerprint).toBe('d34db33f');
    expect(result.derivationPath).toBe("m/84'/0'/0'");
  });

  it('should reject invalid fingerprint', () => {
    const result = validateXpubComplete(
      'zpub6C' + 'Z'.repeat(112 - 4),
      'invalid'
    );

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('fingerprint');
  });

  it('should reject invalid derivation path', () => {
    const result = validateXpubComplete(
      'zpub6C' + 'Z'.repeat(112 - 4),
      'd34db33f',
      'invalid'
    );

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('derivation');
  });
});

describe('validateCosigner', () => {
  it('should validate valid cosigner', () => {
    const cosigner = {
      id: 'test-id',
      name: 'Test Wallet',
      xpub: 'zpub6C' + 'Z'.repeat(112 - 4),
      fingerprint: 'd34db33f',
      derivationPath: "m/84'/0'/0'",
      createdAt: new Date(),
      updatedAt: new Date(),
    } satisfies Cosigner;

    const result = validateCosigner(cosigner);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject cosigner with missing name', () => {
    const cosigner = {
      id: 'test-id',
      name: '',
      xpub: 'zpub6C' + 'Z'.repeat(112 - 4),
      createdAt: new Date(),
      updatedAt: new Date(),
    } satisfies Cosigner;

    const result = validateCosigner(cosigner);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Cosigner name is required');
  });
});