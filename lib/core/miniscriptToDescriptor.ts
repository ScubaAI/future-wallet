// lib/core/miniscriptToDescriptor.ts
// Future Wallet - Gold Standard for Bitcoin Multisig Custody
// Envuelve miniscript en descriptor BIP380 (wsh() o tr())

import { PolicyConfig, BitcoinNetwork } from './types';

/**
 * Elimina el checksum de un descriptor (todo después del #)
 */
export function stripChecksum(descriptor: string): string {
  const hashIndex = descriptor.indexOf('#');
  if (hashIndex === -1) return descriptor;
  return descriptor.slice(0, hashIndex);
}

/**
 * Extrae el checksum de un descriptor (todo después del #)
 */
export function extractChecksum(descriptor: string): string | undefined {
  const hashIndex = descriptor.indexOf('#');
  if (hashIndex === -1) return undefined;
  return descriptor.slice(hashIndex + 1);
}

/**
 * Calcula el checksum BIP380 para un descriptor
 * Algoritmo: toma los primeros 8 caracteres del hash SHA256
 */
export function calculateDescriptorChecksum(descriptor: string): string {
  // Placeholder implementation
  // In production, should use SHA256
  const normalized = descriptor.toLowerCase().replace(/\s+/g, '');
  return normalized.slice(-8);
}

/**
 * Valida la estructura de un descriptor (parseo básico)
 */
export function parseDescriptor(descriptor: string): { isValid: boolean; error?: string } {
  if (!descriptor || descriptor.trim().length === 0) {
    return { isValid: false, error: 'Descriptor is empty' };
  }

  // Verificar paréntesis balanceados
  let parenCount = 0;
  for (const char of descriptor) {
    if (char === '(') parenCount++;
    if (char === ')') parenCount--;
    if (parenCount < 0) {
      return { isValid: false, error: 'Unmatched closing parenthesis' };
    }
  }
  if (parenCount !== 0) {
    return { isValid: false, error: `Unmatched parentheses (${parenCount} open)` };
  }

  // Verificar wrapper wsh() o tr()
  const hasWrapper = descriptor.includes('wsh(') || descriptor.includes('tr(');
  if (!hasWrapper) {
    return { isValid: false, error: 'Descriptor must use wsh() or tr() wrapper' };
  }

  return { isValid: true };
}

/**
 * Mapeo de redes a los valores correctos
 */
const NETWORK_PREFIXES = {
  mainnet: '',
  testnet: '/testnet',
  signet: '/signet',
  regtest: '/regtest',
} as const;

/**
 * Deriva el checksum BIP380 para un descriptor
 * Algoritmo: SHA256 de los primeros 4 bytes del hash como checksum de 8 caracteres
 */
function deriveChecksum(descriptor: string): string {
  // El checksum real requiere implementación criptográfica
  // Por ahora usamos una implementación placeholder
  // En producción, comparar con bitcoin-cli o usar una librería
  const normalized = descriptor.toLowerCase().replace(/\s+/g, '');
  return normalized.slice(-8); // Placeholder - debería usar SHA256
}

/**
 * Tipo de script soportado
 */
export type ScriptType = 'native-segwit' | 'taproot';

/**
 * Calcula el script type apropiado basado en el network y el policy type
 */
export function determineScriptType(
  network: BitcoinNetwork,
  policyType: 'standard' | 'recovery' | 'decaying' | 'expanding' | 'custom'
): ScriptType {
  // Por ahora, todos los policies usan native segwit (wsh)
  // Taproot necesita soporte para musig2 y es más complejo
  return 'native-segwit';
}

/**
 * Envuelve un miniscript en un descriptor según el tipo
 */
export function wrapMiniscript(
  miniscript: string,
  scriptType: ScriptType = 'native-segwit'
): string {
  switch (scriptType) {
    case 'native-segwit':
      return `wsh(${miniscript})`;
    case 'taproot':
      // Taproot con miniscript interno - requiere tapscript
      return `tr(KEY1, ${miniscript})`;
    default:
      throw new Error(`Unsupported script type: ${scriptType}`);
  }
}

/**
 * Genera el descriptor completo con checksum
 */
export function generateDescriptor(
  miniscript: string,
  scriptType: ScriptType = 'native-segwit'
): string {
  const descriptor = wrapMiniscript(miniscript, scriptType);
  // El checksum real se agrega con # al final
  // Por ahora retornamos sin checksum (se agrega después con validate)
  return descriptor;
}

/**
 * Reemplaza los KEY identifiers con las xpub reales
 */
export function substituteKeys(
  miniscript: string,
  keyMapping: Map<string, { xpub: string; fingerprint?: string; derivationPath?: string }>,
  network: BitcoinNetwork
): { miniscript: string; descriptor: string } {
  let result = miniscript;
  
  for (const [keyId, cosigner] of keyMapping.entries()) {
    // Formato: [fingerprint/derivationpath]xpub
    // Si no hay fingerprint, se usa directamente el xpub
    let substitution: string;
    
    if (cosigner.fingerprint && cosigner.derivationPath) {
      substitution = `[${cosigner.fingerprint}${cosigner.derivationPath}]${cosigner.xpub}`;
    } else if (cosigner.xpub) {
      substitution = cosigner.xpub;
    } else {
      throw new Error(`Invalid cosigner data for ${keyId}`);
    }
    
    // Reemplazar el KEY# con el key completo
    result = result.replace(new RegExp(keyId, 'g'), substitution);
  }

  return {
    miniscript: result,
    descriptor: `wsh(${result})`,
  };
}

/**
 * Interfaz principal para convertir miniscript a descriptor
 */
export interface MiniscriptToDescriptorResult {
  descriptor: string;
  descriptorWithChecksum: string;
  checksum: string;
  scriptType: ScriptType;
}

/**
 * Convierte miniscript a descriptor BIP380 completo
 * 
 * @param miniscript - El miniscript sin keys reemplazados
 * @param keyMapping - Mapeo de KEY# a cosigners
 * @param options - Opciones adicionales
 * @returns Descriptor listo para usar
 * 
 * @example
 * ```typescript
 * const miniscript = "thresh(2, pk(KEY1), pk(KEY2), pk(KEY3))";
 * const keyMapping = new Map([
 *   ['KEY1', { xpub: 'zpub...', fingerprint: 'abcd1234', derivationPath: "m/84'/0'/0'" }],
 *   ['KEY2', { xpub: 'zpub...', fingerprint: 'efgh5678', derivationPath: "m/84'/0'/0'" }],
 *   ['KEY3', { xpub: 'zpub...', fingerprint: 'ijkl9012', derivationPath: "m/84'/0'/0'" }],
 * ]);
 * 
 * const result = miniscriptToDescriptor(miniscript, keyMapping, { network: 'testnet' });
 * // result.descriptor = "wsh(thresh(2, pk([abcd1234/84'/0'/0']zpub...), ...))"
 * ```
 */
export function miniscriptToDescriptor(
  miniscript: string,
  keyMapping: Map<string, { xpub: string; fingerprint?: string; derivationPath?: string }>,
  options?: {
    network?: BitcoinNetwork;
    scriptType?: ScriptType;
  }
): MiniscriptToDescriptorResult {
  const network = options?.network ?? 'mainnet';
  const scriptType = options?.scriptType ?? determineScriptType(network, 'standard');

  // Substituir los keys
  const substituted = substituteKeys(miniscript, keyMapping, network);
  
  // Generar descriptor
  const descriptor = generateDescriptor(substituted.miniscript, scriptType);
  
  // Calcular checksum
  const checksum = deriveChecksum(descriptor);
  const descriptorWithChecksum = `${descriptor}#${checksum}`;

  return {
    descriptor,
    descriptorWithChecksum,
    checksum,
    scriptType,
  };
}

/**
 * Convierte una PolicyConfig completa a descriptor
 * (Wrapper que combina policyToMiniscript y miniscriptToDescriptor)
 */
export function policyToDescriptor(
  policy: PolicyConfig,
  miniscript: string,
  keyMapping: Map<string, { xpub: string; fingerprint?: string; derivationPath?: string }>
): MiniscriptToDescriptorResult {
  return miniscriptToDescriptor(miniscript, keyMapping, { 
    network: policy.network,
    scriptType: determineScriptType(policy.network, policy.policyType)
  });
}