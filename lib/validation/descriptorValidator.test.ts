// lib/validation/descriptorValidator.test.ts
// Future Wallet - Tests de validación de descriptors

import { describe, it, expect } from 'vitest';
import {
  validateDescriptorLocal,
  validateDescriptorSyntax,
  stripChecksum,
  extractChecksum,
  calculateDescriptorChecksum,
  parseDescriptor,
  getValidationMessage,
} from './descriptorValidator';

describe('stripChecksum', () => {
  it('should remove checksum from descriptor', () => {
    const withChecksum = 'wsh(multi(2, xpub...))#abcdef12';
    const withoutChecksum = stripChecksum(withChecksum);
    expect(withoutChecksum).toBe('wsh(multi(2, xpub...))');
  });

  it('should return same string if no checksum', () => {
    const descriptor = 'wsh(multi(2, xpub...))';
    expect(stripChecksum(descriptor)).toBe(descriptor);
  });
});

describe('extractChecksum', () => {
  it('should extract checksum from descriptor', () => {
    const descriptor = 'wsh(multi(2, xpub...))#abcdef12';
    const checksum = extractChecksum(descriptor);
    expect(checksum).toBe('abcdef12');
  });

  it('should return undefined if no checksum', () => {
    const descriptor = 'wsh(multi(2, xpub...))';
    expect(extractChecksum(descriptor)).toBeUndefined();
  });
});

describe('validateDescriptorSyntax', () => {
  it('should validate correct descriptor', () => {
    const result = validateDescriptorSyntax('wsh(multi(2, xpub..., xpub...))');
    expect(result.isValid).toBe(true);
  });

  it('should reject empty descriptor', () => {
    const result = validateDescriptorSyntax('');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Descriptor is empty');
  });

  it('should reject descriptor without wsh wrapper', () => {
    const result = validateDescriptorSyntax('multi(2, xpub..., xpub...)');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('wsh()');
  });

  it('should reject descriptor with unmatched parentheses', () => {
    const result = validateDescriptorSyntax('wsh(multi(2, xpub...)');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Unmatched');
  });
});

describe('parseDescriptor', () => {
  it('should parse valid descriptor', () => {
    const result = parseDescriptor('wsh(thresh(2, pk(KEY1)))');
    expect(result.isValid).toBe(true);
  });

  it('should reject empty descriptor', () => {
    const result = parseDescriptor('');
    expect(result.isValid).toBe(false);
  });
});

describe('validateDescriptorLocal', () => {
  it('should validate correct descriptor', () => {
    const result = validateDescriptorLocal('wsh(multi(2, xpub..., xpub...))');
    expect(result.isValid).toBe(true);
    expect(result.status).toBe('valid');
  });

  it('should reject invalid descriptor', () => {
    const result = validateDescriptorLocal('invalid');
    expect(result.isValid).toBe(false);
    expect(result.status).toBe('invalid');
  });
});

describe('getValidationMessage', () => {
  it('should return validating message for validating status', () => {
    const result = { status: 'validating' } as any;
    expect(getValidationMessage(result)).toBe('🔄 Validando descriptor...');
  });

  it('should return valid message for valid descriptor', () => {
    const result = { 
      status: 'valid' as const, 
      isValid: true, 
      checksum: 'abc12345' 
    };
    expect(getValidationMessage(result)).toContain('válido');
  });

  it('should return error message for invalid descriptor', () => {
    const result = { 
      status: 'invalid' as const, 
      isValid: false, 
      error: 'Test error' 
    };
    expect(getValidationMessage(result)).toContain('inválido');
  });
});