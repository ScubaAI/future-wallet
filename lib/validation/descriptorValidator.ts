// lib/validation/descriptorValidator.ts
// Future Wallet - Gold Standard for Bitcoin Multisig Custody
// Validación de descriptors BIP380 contra Bitcoin Core y validación local

import { DescriptorValidationResult, ValidationStatus } from '../core/types';
import {
  stripChecksum,
  calculateDescriptorChecksum,
  extractChecksum,
  parseDescriptor,
  validateDescriptorSyntax,
} from '../core/miniscriptToDescriptor';

/**
 * ============================================================================
 *  CONSTANTES Y CONFIGURACIÓN
 * ============================================================================
 */

/**
 * Timeout para llamadas a bitcoin-cli (milisegundos)
 */
const BITCOIN_CLI_TIMEOUT = 10000;

/**
 * Ruta por defecto de bitcoin-cli (se puede sobrescribir con env)
 */
const DEFAULT_BITCOIN_CLI_PATH = process.env.BITCOIN_CLI_PATH || 'bitcoin-cli';

/**
 * Red por defecto para validación
 */
const DEFAULT_NETWORK = process.env.NEXT_PUBLIC_BITCOIN_NETWORK || 'testnet';

/**
 * ============================================================================
 *  VALIDACIÓN LOCAL (SIN BITCOIN CORE)
 * ============================================================================
 */

/**
 * Valida un descriptor usando validación local (sintaxis + checksum)
 * No requiere Bitcoin Core corriendo
 * 
 * @param descriptor - Descriptor BIP380 a validar
 * @returns Resultado de validación
 * 
 * @example
 * ```typescript
 * const result = validateDescriptorLocal('wsh(multi(2, xpub...))');
 * if (result.isValid) {
 *   console.log('Descriptor sintácticamente válido');
 * }
 * ```
 */
export function validateDescriptorLocal(descriptor: string): DescriptorValidationResult {
  // Validación básica de sintaxis
  const syntaxResult = validateDescriptorSyntax(descriptor);
  
  if (!syntaxResult.isValid) {
    return {
      isValid: false,
      status: 'invalid',
      error: syntaxResult.error,
      validatedAt: new Date(),
    };
  }
  
  // Verificar checksum si existe
  let checksum: string | undefined;
  let checksumValid = true;
  
  const existingChecksum = extractChecksum(descriptor);
  if (existingChecksum) {
    checksum = existingChecksum;
    const descriptorWithoutChecksum = stripChecksum(descriptor);
    const expectedChecksum = calculateDescriptorChecksum(descriptorWithoutChecksum);
    checksumValid = existingChecksum === expectedChecksum;
  }
  
  if (!checksumValid) {
    return {
      isValid: false,
      status: 'invalid',
      error: 'Invalid checksum. The descriptor may have been corrupted.',
      checksum,
      validatedAt: new Date(),
    };
  }
  
  // Intentar parsear el descriptor para verificar estructura
  const parseResult = parseDescriptor(descriptor);
  
  if (!parseResult.isValid) {
    return {
      isValid: false,
      status: 'invalid',
      error: parseResult.error || 'Failed to parse descriptor structure',
      validatedAt: new Date(),
    };
  }
  
  // Validación exitosa
  const cleanedDescriptor = stripChecksum(descriptor);
  const finalChecksum = calculateDescriptorChecksum(cleanedDescriptor);
  
  return {
    isValid: true,
    status: 'valid',
    descriptor: `${cleanedDescriptor}#${finalChecksum}`,
    checksum: finalChecksum,
    isRange: false,
    isSorted: false,
    validatedAt: new Date(),
  };
}

/**
 * ============================================================================
 *  VALIDACIÓN CON BITCOIN CORE (OPCIONAL)
 * ============================================================================
 */

/**
 * Valida un descriptor usando bitcoin-cli (requiere Bitcoin Core corriendo)
 * 
 * @param descriptor - Descriptor BIP380 a validar
 * @param options - Opciones de conexión
 * @returns Resultado de validación
 * 
 * @example
 * ```typescript
 * // Requiere Bitcoin Core testnet corriendo localmente
 * const result = await validateDescriptorWithBitcoinCore('wsh(multi(2, xpub...))');
 * if (result.isValid) {
 *   console.log(`Descriptor válido. Checksum: ${result.checksum}`);
 * }
 * ```
 */
export async function validateDescriptorWithBitcoinCore(
  descriptor: string,
  options?: {
    bitcoinCliPath?: string;
    network?: string;
    timeout?: number;
  }
): Promise<DescriptorValidationResult> {
  const {
    bitcoinCliPath = DEFAULT_BITCOIN_CLI_PATH,
    network = DEFAULT_NETWORK,
    timeout = BITCOIN_CLI_TIMEOUT,
  } = options || {};

  // Verificar si estamos en entorno browser (bitcoin-cli no funciona)
  if (typeof window !== 'undefined') {
    return {
      isValid: false,
      status: 'invalid',
      error: 'Bitcoin Core validation is only available in server environment',
      validatedAt: new Date(),
    };
  }

  // Limpiar descriptor (remover checksum existente)
  const cleanDescriptor = stripChecksum(descriptor).replace(/"/g, '\\"');
  
  try {
    // Usar dynamic import para modules de Node (solo server-side)
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);
    
    const command = `${bitcoinCliPath} -${network} getdescriptorinfo "${cleanDescriptor}"`;
    
    const { stdout, stderr } = await execAsync(command, { timeout });
    
    if (stderr && !stderr.includes('warning')) {
      return {
        isValid: false,
        status: 'invalid',
        error: `Bitcoin CLI error: ${stderr}`,
        validatedAt: new Date(),
      };
    }
    
    const result = JSON.parse(stdout);
    
    return {
      isValid: true,
      status: 'valid',
      descriptor: result.descriptor,
      checksum: result.checksum,
      isRange: result.isrange,
      isSorted: result.issorted,
      validatedAt: new Date(),
    };
  } catch (error) {
    let errorMessage = 'Failed to validate descriptor with Bitcoin Core';
    
    if (error instanceof Error) {
      if (error.message.includes('ENOENT')) {
        errorMessage = 'bitcoin-cli not found. Please install Bitcoin Core or use local validation.';
      } else if (error.message.includes('ETIMEDOUT') || error.message.includes('timeout')) {
        errorMessage = 'Bitcoin Core validation timed out. Make sure bitcoind is running.';
      } else {
        errorMessage = error.message;
      }
    }
    
    return {
      isValid: false,
      status: 'invalid',
      error: errorMessage,
      validatedAt: new Date(),
    };
  }
}

/**
 * ============================================================================
 *  VALIDACIÓN HÍBRIDA (INTENTA BITCOIN CORE, FALLBACK LOCAL)
 * ============================================================================
 */

/**
 * Valida un descriptor intentando primero Bitcoin Core, y fallback a validación local
 * 
 * @param descriptor - Descriptor BIP380 a validar
 * @param options - Opciones de validación
 * @returns Resultado de validación
 * 
 * @example
 * ```typescript
 * // En servidor: usa bitcoin-cli
 * // En cliente: usa validación local
 * const result = await validateDescriptor(descriptor);
 * ```
 */
export async function validateDescriptor(
  descriptor: string,
  options?: {
    preferBitcoinCore?: boolean;
    bitcoinCliPath?: string;
    network?: string;
  }
): Promise<DescriptorValidationResult> {
  const { preferBitcoinCore = false, ...coreOptions } = options || {};
  
  // Verificar si estamos en servidor y queremos Bitcoin Core
  const isServer = typeof window === 'undefined';
  const shouldUseBitcoinCore = isServer && (preferBitcoinCore || process.env.USE_BITCOIN_CORE === 'true');
  
  if (shouldUseBitcoinCore) {
    try {
      const result = await validateDescriptorWithBitcoinCore(descriptor, coreOptions);
      if (result.isValid) {
        return result;
      }
      // Si Bitcoin Core falla, hacemos fallback a validación local
      console.warn('Bitcoin Core validation failed, falling back to local validation');
    } catch (error) {
      console.warn('Bitcoin Core validation error, falling back to local validation', error);
    }
  }
  
  // Fallback o preferencia local
  return validateDescriptorLocal(descriptor);
}

/**
 * ============================================================================
 *  VALIDACIÓN POR LOTES
 * ============================================================================
 */

/**
 * Valida múltiples descriptors
 * 
 * @param descriptors - Array de descriptors a validar
 * @returns Array de resultados de validación
 */
export async function validateDescriptors(
  descriptors: string[],
  options?: {
    preferBitcoinCore?: boolean;
    concurrency?: number;
  }
): Promise<DescriptorValidationResult[]> {
  const { concurrency = 5 } = options || {};
  const results: DescriptorValidationResult[] = [];
  
  // Procesar en lotes para no sobrecargar el sistema
  for (let i = 0; i < descriptors.length; i += concurrency) {
    const batch = descriptors.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map(desc => validateDescriptor(desc, options))
    );
    results.push(...batchResults);
  }
  
  return results;
}

/**
 * ============================================================================
 *  UTILIDADES PARA UI
 * ============================================================================
 */

/**
 * Obtiene un mensaje legible para humanos basado en el resultado de validación
 * 
 * @param result - Resultado de validación
 * @returns Mensaje amigable para el usuario
 */
export function getValidationMessage(result: DescriptorValidationResult): string {
  if (result.status === 'validating') {
    return '🔄 Validando descriptor...';
  }
  
  if (!result.isValid) {
    switch (result.error) {
      case 'Descriptor is empty':
        return '❌ El descriptor está vacío.';
      case 'Invalid checksum. The descriptor may have been corrupted.':
        return '❌ El checksum del descriptor es inválido. Verifica que no esté corrupto.';
      case 'Failed to parse descriptor structure':
        return '❌ No se pudo parsear la estructura del descriptor. Revisa la sintaxis.';
      default:
        return `❌ Descriptor inválido: ${result.error}`;
    }
  }
  
  // Descriptor válido
  let message = '✅ Descriptor válido';
  if (result.checksum) {
    message += ` (checksum: ${result.checksum})`;
  }
  if (result.isRange) {
    message += ' • Rango habilitado';
  }
  
  return message;
}

/**
 * Obtiene el color (clase Tailwind) para un badge de validación
 * 
 * @param result - Resultado de validación
 * @returns Clase Tailwind para el badge
 */
export function getValidationBadgeColor(result: DescriptorValidationResult): string {
  switch (result.status) {
    case 'validating':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    case 'valid':
      return 'bg-matrix/20 text-matrix border-matrix/30';
    case 'invalid':
      return 'bg-red-500/20 text-red-400 border-red-500/30';
    default:
      return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  }
}

/**
 * ============================================================================
 *  VALIDACIÓN DE DESCRIPTOR CON DIRECCIONES DERIVADAS
 * ============================================================================
 */

/**
 * Valida un descriptor y deriva direcciones de prueba
 * 
 * @param descriptor - Descriptor a validar
 * @param addressCount - Número de direcciones a derivar (1-10)
 * @returns Resultado de validación con direcciones derivadas
 */
export async function validateDescriptorWithAddresses(
  descriptor: string,
  addressCount: number = 3
): Promise<DescriptorValidationResult & { addresses?: string[] }> {
  const validationResult = await validateDescriptor(descriptor);
  
  if (!validationResult.isValid) {
    return validationResult;
  }
  
  // Intentar derivar direcciones usando @bitcoinerlab/descriptors
  try {
    const { Descriptor } = await import('@bitcoinerlab/descriptors');
    const descriptorObj = new Descriptor(validationResult.descriptor || descriptor);
    const addresses: string[] = [];
    
    for (let i = 0; i < Math.min(addressCount, 10); i++) {
      try {
        const address = descriptorObj.getAddressAt(i);
        addresses.push(address);
      } catch (err) {
        // Si falla la derivación en un índice, continuar
        console.warn(`Failed to derive address at index ${i}`);
      }
    }
    
    return {
      ...validationResult,
      addresses,
    };
  } catch (error) {
    // Si no se puede derivar, devolver solo validación
    return validationResult;
  }
}

/**
 * ============================================================================
 *  EJEMPLOS Y CASOS DE PRUEBA
 * ============================================================================
 */

/**
 * Ejemplo de descriptor válido (2-of-3 multisig)
 */
export const EXAMPLE_VALID_DESCRIPTOR = 
  'wsh(multi(2,' +
  '[d34db33f/84\'/0\'/0\']xpub6C...,' +
  '[abcd1234/84\'/0\'/0\']xpub6D...,' +
  '[efgh5678/84\'/0\'/0\']xpub6E...' +
  '))';

/**
 * Ejemplo de descriptor inválido (sintaxis rota)
 */
export const EXAMPLE_INVALID_DESCRIPTOR = 
  'wsh(multi(2, xpub6C..., xpub6D...))'; // Falta paréntesis de cierre

/**
 * Test rápido de validación local (útil para debugging)
 * 
 * @example
 * ```typescript
 * // Correr en consola de Node
 * const result = validateDescriptorLocal(EXAMPLE_VALID_DESCRIPTOR);
 * console.log(result);
 * ```
 */