// lib/validation/xpubValidator.ts
// Future Wallet - Gold Standard for Bitcoin Multisig Custody
// Validación de xpubs, extracción de fingerprints y derivación de paths

import { XpubValidationResult, Cosigner } from '../core/types';

/**
 * ============================================================================
 *  CONSTANTES Y PATRONES
 * ============================================================================
 */

/**
 * Longitudes esperadas para diferentes tipos de xpub
 * (Basado en BIP32: versión (4) + depth (1) + fingerprint (4) + child (4) + chaincode (32) + pubkey (33) = 78 bytes)
 * En base58, la longitud varía entre 111-112 caracteres para xpub, 112-113 para zpub
 */
const XPUB_LENGTH = { min: 111, max: 113 };
const YPUB_LENGTH = { min: 111, max: 113 };
const ZPUB_LENGTH = { min: 111, max: 113 };
const TPUB_LENGTH = { min: 111, max: 113 };

/**
 * Patrones regex para cada tipo de xpub
 * xpub: comienza con 'xpub', luego caracteres base58
 * ypub: usado para P2SH-P2WPKH
 * zpub: usado para bech32 (Native SegWit)
 * tpub: testnet
 */
const XPUB_PATTERNS = {
  xpub: /^xpub[1-9A-HJ-NP-Za-km-z]{107,112}$/,
  ypub: /^ypub[1-9A-HJ-NP-Za-km-z]{107,112}$/,
  zpub: /^zpub[1-9A-HJ-NP-Za-km-z]{107,112}$/,
  tpub: /^tpub[1-9A-HJ-NP-Za-km-z]{107,112}$/,
  upub: /^upub[1-9A-HJ-NP-Za-km-z]{107,112}$/, // P2PKH o legacy
  vpub: /^vpub[1-9A-HJ-NP-Za-km-z]{107,112}$/, // testnet para zpub equivalente
} as const;

/**
 * Red asociada a cada prefijo de xpub
 */
export const XPUB_NETWORK_MAP: Record<string, 'mainnet' | 'testnet' | 'unknown'> = {
  xpub: 'mainnet',
  ypub: 'mainnet',
  zpub: 'mainnet',
  upub: 'mainnet',
  tpub: 'testnet',
  vpub: 'testnet',
};

/**
 * Tipo de script sugerido para cada prefijo
 */
export const XPUB_SCRIPT_TYPE_MAP: Record<string, 'legacy' | 'nested-segwit' | 'native-segwit' | 'taproot'> = {
  xpub: 'legacy',        // P2PKH
  ypub: 'nested-segwit', // P2SH-P2WPKH
  zpub: 'native-segwit', // bech32
  upub: 'legacy',        // P2PKH alternativo
  tpub: 'legacy',        // testnet legacy
  vpub: 'native-segwit', // testnet native segwit
};

/**
 * ============================================================================
 *  FUNCIONES PRINCIPALES DE VALIDACIÓN
 * ============================================================================
 */

/**
 * Valida el formato de una xpub
 * 
 * @param xpub - La xpub a validar (string)
 * @returns True si el formato es válido, false en caso contrario
 * 
 * @example
 * ```typescript
 * isValidXpub('xpub6C...') // true
 * isValidXpub('invalid')   // false
 * ```
 */
export function isValidXpub(xpub: string): boolean {
  const trimmed = xpub.trim();
  if (trimmed.length === 0) return false;
  
  for (const pattern of Object.values(XPUB_PATTERNS)) {
    if (pattern.test(trimmed)) return true;
  }
  return false;
}

/**
 * Detecta el tipo de xpub (xpub, ypub, zpub, tpub, etc.)
 * 
 * @param xpub - La xpub a analizar
 * @returns El tipo de xpub o null si no es válida
 * 
 * @example
 * ```typescript
 * detectXpubType('xpub6C...') // 'xpub'
 * detectXpubType('zpub...')   // 'zpub'
 * ```
 */
export function detectXpubType(xpub: string): keyof typeof XPUB_PATTERNS | null {
  const trimmed = xpub.trim();
  
  for (const [type, pattern] of Object.entries(XPUB_PATTERNS)) {
    if (pattern.test(trimmed)) {
      return type as keyof typeof XPUB_PATTERNS;
    }
  }
  return null;
}

/**
 * Obtiene la red asociada a una xpub
 * 
 * @param xpub - La xpub a analizar
 * @returns 'mainnet', 'testnet', o 'unknown'
 */
export function getXpubNetwork(xpub: string): 'mainnet' | 'testnet' | 'unknown' {
  const type = detectXpubType(xpub);
  if (!type) return 'unknown';
  return XPUB_NETWORK_MAP[type] || 'unknown';
}

/**
 * Obtiene el tipo de script sugerido para una xpub
 * 
 * @param xpub - La xpub a analizar
 * @returns Tipo de script recomendado
 */
export function getSuggestedScriptType(xpub: string): string {
  const type = detectXpubType(xpub);
  if (!type) return 'unknown';
  return XPUB_SCRIPT_TYPE_MAP[type] || 'unknown';
}

/**
 * ============================================================================
 *  FUNCIONES DE EXTRACCIÓN DE METADATA
 * ============================================================================
 */

/**
 * Intenta extraer el master fingerprint de una xpub
 * 
 * NOTA: El fingerprint no está directamente en la xpub string,
 * debe ser proporcionado por el usuario o derivado de la llave maestra.
 * Esta función solo valida que el formato del fingerprint sea correcto.
 * 
 * @param fingerprint - String de fingerprint (8 caracteres hexadecimales)
 * @returns True si el formato es válido
 * 
 * @example
 * ```typescript
 * isValidFingerprint('d34db33f') // true
 * isValidFingerprint('invalid')  // false
 * ```
 */
export function isValidFingerprint(fingerprint: string): boolean {
  const trimmed = fingerprint.trim();
  // El fingerprint es 8 caracteres hexadecimales (4 bytes)
  return /^[0-9a-fA-F]{8}$/.test(trimmed);
}

/**
 * Formatea un fingerprint para display
 * 
 * @param fingerprint - Fingerprint raw (ej: 'd34db33f')
 * @returns Fingerprint formateado (ej: 'd34d b33f')
 */
export function formatFingerprint(fingerprint: string): string {
  const clean = fingerprint.trim().toLowerCase();
  if (!isValidFingerprint(clean)) return fingerprint;
  return `${clean.slice(0, 4)} ${clean.slice(4, 8)}`;
}

/**
 * Valida un derivation path según BIP32
 * 
 * @param path - Derivation path (ej: "m/84'/0'/0'")
 * @returns True si el path es válido
 * 
 * @example
 * ```typescript
 * isValidDerivationPath("m/84'/0'/0'")   // true
 * isValidDerivationPath("m/0/1/2")        // true (sin endurecimiento)
 * isValidDerivationPath("invalid")        // false
 * ```
 */
export function isValidDerivationPath(path: string): boolean {
  const trimmed = path.trim();
  
  // Debe comenzar con 'm'
  if (!trimmed.startsWith('m')) return false;
  
  // Patrón: m/0'/1/2'/3 (cada segmento es número opcionalmente con ')
  const segments = trimmed.slice(1).split('/');
  
  // Debe haber al menos un segmento después de m
  if (segments.length < 1) return false;
  
  for (const segment of segments) {
    if (segment === '') return false;
    
    // Eliminar comilla de endurecimiento si existe
    const isHardened = segment.endsWith("'");
    const numStr = isHardened ? segment.slice(0, -1) : segment;
    
    // Debe ser un número válido (entero positivo)
    if (!/^\d+$/.test(numStr)) return false;
    
    const num = parseInt(numStr, 10);
    if (isNaN(num)) return false;
    
    // El número debe estar en rango válido (0 - 2^31-1)
    if (num < 0 || num > 2147483647) return false;
  }
  
  return true;
}

/**
 * ============================================================================
 *  FUNCIÓN DE VALIDACIÓN COMPLETA
 * ============================================================================
 */

/**
 * Valida una xpub y extrae toda la información posible
 * 
 * @param xpub - La xpub a validar
 * @param fingerprint - Fingerprint opcional (si el usuario lo proporciona)
 * @param derivationPath - Derivation path opcional
 * @returns Resultado completo de validación
 * 
 * @example
 * ```typescript
 * const result = validateXpubComplete(
 *   'zpub6C...',
 *   'd34db33f',
 *   "m/84'/0'/0'"
 * );
 * if (result.isValid) {
 *   console.log(`Tipo: ${result.type}`);
 *   console.log(`Red: ${result.network}`);
 * }
 * ```
 */
export function validateXpubComplete(
  xpub: string,
  fingerprint?: string,
  derivationPath?: string
): XpubValidationResult {
  const trimmed = xpub.trim();
  
  // Validar formato básico
  const type = detectXpubType(trimmed);
  if (!type) {
    return {
      isValid: false,
      type: null,
      error: 'Invalid xpub format. Must start with xpub, ypub, zpub, or tpub.',
    };
  }
  
  // Validar fingerprint si se proporcionó
  if (fingerprint && !isValidFingerprint(fingerprint)) {
    return {
      isValid: false,
      type,
      error: 'Invalid fingerprint format. Must be 8 hexadecimal characters.',
    };
  }
  
  // Validar derivation path si se proporcionó
  if (derivationPath && !isValidDerivationPath(derivationPath)) {
    return {
      isValid: false,
      type,
      error: 'Invalid derivation path format. Example: m/84\'/0\'/0\'',
    };
  }
  
  // Éxito
  return {
    isValid: true,
    type,
    fingerprint: fingerprint || undefined,
    derivationPath: derivationPath || undefined,
  };
}

/**
 * Valida un cosigner completo
 * 
 * @param cosigner - El cosigner a validar
 * @returns True si el cosigner es válido
 */
export function validateCosigner(cosigner: Cosigner): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Validar nombre
  if (!cosigner.name || cosigner.name.trim().length === 0) {
    errors.push('Cosigner name is required');
  }
  
  // Validar xpub
  const xpubValidation = validateXpubComplete(
    cosigner.xpub,
    cosigner.fingerprint,
    cosigner.derivationPath
  );
  
  if (!xpubValidation.isValid) {
    errors.push(xpubValidation.error || 'Invalid xpub');
  }
  
  // Si hay fingerprint, validar formato (independientemente de la xpub)
  if (cosigner.fingerprint && !isValidFingerprint(cosigner.fingerprint)) {
    errors.push('Invalid fingerprint format (must be 8 hex characters)');
  }
  
  // Si hay derivation path, validar formato
  if (cosigner.derivationPath && !isValidDerivationPath(cosigner.derivationPath)) {
    errors.push('Invalid derivation path format (example: m/84\'/0\'/0\')');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * ============================================================================
 *  FUNCIONES DE UTILIDAD PARA UI
 * ============================================================================
 */

/**
 * Genera un nombre sugerido para un cosigner basado en el tipo de dispositivo
 * 
 * @param xpub - La xpub para detectar tipo
 * @param index - Índice del cosigner (para nombres genéricos)
 * @returns Nombre sugerido
 */
export function suggestCosignerName(xpub: string, index: number): string {
  const type = detectXpubType(xpub);
  
  const typeNames: Record<string, string> = {
    xpub: 'Standard Wallet',
    ypub: 'Nested SegWit Wallet',
    zpub: 'Native SegWit Wallet',
    tpub: 'Testnet Wallet',
    upub: 'Legacy Wallet',
    vpub: 'Testnet SegWit Wallet',
  };
  
  const baseName = type ? typeNames[type] || 'Wallet' : 'Cosigner';
  return `${baseName} ${index + 1}`;
}

/**
 * Obtiene un mensaje de ayuda para el usuario según el tipo de xpub
 * 
 * @param xpub - La xpub a analizar
 * @returns Mensaje de ayuda o null
 */
export function getXpubHelpMessage(xpub: string): string | null {
  const type = detectXpubType(xpub);
  if (!type) return null;
  
  const messages: Record<string, string> = {
    xpub: 'Standard xpub for legacy/P2PKH wallets. Consider using zpub for better privacy.',
    ypub: 'Used for nested SegWit (P2SH-P2WPKH). Good compatibility, lower fees than legacy.',
    zpub: 'Native SegWit (bech32). Recommended for lower fees and better security.',
    tpub: 'Testnet xpub. Use only for testing on testnet/signet.',
    upub: 'Alternative legacy format. Consider upgrading to zpub.',
    vpub: 'Testnet native SegWit. Use for testing modern wallets.',
  };
  
  return messages[type] || null;
}

/**
 * ============================================================================
 *  EJEMPLOS Y CASOS DE PRUEBA
 * ============================================================================
 */

/**
 * Xpub de ejemplo para testing (testnet)
 * Esta xpub es válida sintácticamente pero no tiene fondos reales
 */
export const EXAMPLE_XPUB_TESTNET = 'tpubD6NzVbkrYhZ4XqQyTZMgQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYqZQbYq';

/**
 * Ejemplo de fingerprint válido para pruebas
 */
export const EXAMPLE_FINGERPRINT = 'd34db33f';

/**
 * Ejemplo de derivation path válido (Native SegWit BIP84)
 */
export const EXAMPLE_DERIVATION_PATH = "m/84'/0'/0'";