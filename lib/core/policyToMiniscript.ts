// lib/core/policyToMiniscript.ts
// Future Wallet - Gold Standard for Bitcoin Multisig Custody
// ⚠️ IMPLEMENTACIÓN PROPIA - Corazón del proyecto
// Convierte PolicyConfig → Miniscript string

import {
  PolicyConfig,
  SpendingPath,
  Cosigner,
  Timelock,
  BLOCKS_PER_DAY,
  BLOCKS_PER_WEEK,
  BLOCKS_PER_MONTH,
  BLOCKS_PER_YEAR,
} from './types';

/**
 * ============================================================================
 *  TIPOS INTERNOS
 * ============================================================================
 */

/**
 * Configuración para la generación de miniscript
 */
export interface MiniscriptGenerationOptions {
  /** Si se debe incluir comentarios en el output (para debugging) */
  includeComments?: boolean;
  /** Formato de los keys: 'pk' (pubkey) o 'pk_h' (hash) */
  keyFormat?: 'pk' | 'pk_h';
  /** Si se debe usar sortedmulti en lugar de multi (BIP67) */
  useSortedMulti?: boolean;
}

/**
 * Resultado de la generación de miniscript
 */
export interface MiniscriptGenerationResult {
  /** Miniscript generado (sin wrapper tipo wsh/tr) */
  miniscript: string;
  /** Expresión completa del spending path que se usó */
  primaryPathMiniscript: string;
  /** Mapeo de keys: KEY1, KEY2, etc. a los cosigners reales */
  keyMapping: Map<string, Cosigner>;
  /** Advertencias generadas durante el proceso */
  warnings: string[];
}

/**
 * ============================================================================
 *  FUNCIONES AUXILIARES INTERNAS
 * ============================================================================
 */

/**
 * Genera un identificador de key (KEY1, KEY2, etc.) para usar en miniscript
 */
function getKeyIdentifier(index: number): string {
  return `KEY${index + 1}`;
}

/**
 * Convierte un timelock a su representación en miniscript
 */
function timelockToMiniscript(timelock: Timelock): string {
  switch (timelock.type) {
    case 'relative':
      // older() para timelocks relativos (BIP68)
      return `older(${timelock.value})`;
    case 'absolute':
      // after() para timelocks absolutos (BIP65)
      return `after(${timelock.value})`;
    default:
      throw new Error(`Unknown timelock type: ${timelock.type}`);
  }
}

/**
 * Convierte un timelock a su versión "securely" (con 's:' modificador)
 * s:older() o s:after() indica que la condición debe cumplirse SECURAMENTE
 */
function timelockToSecureMiniscript(timelock: Timelock): string {
  return `s:${timelockToMiniscript(timelock)}`;
}

/**
 * Convierte un threshold y lista de keys a una expresión multi/thresh
 */
function thresholdToMiniscript(
  threshold: number,
  keyIdentifiers: string[],
  useSortedMulti: boolean = false
): string {
  if (keyIdentifiers.length === 0) {
    throw new Error('Cannot create threshold with zero keys');
  }

  if (threshold === 1 && keyIdentifiers.length === 1) {
    // Single key - simple pk()
    return `pk(${keyIdentifiers[0]})`;
  }

  if (threshold === keyIdentifiers.length) {
    // N-of-N - usar and() o simplemente multi() con N=N
    if (keyIdentifiers.length === 2) {
      return `and(pk(${keyIdentifiers[0]}), pk(${keyIdentifiers[1]}))`;
    }
    // Para más de 2 keys, usamos multi() aunque sea N-of-N
    const multiFunc = useSortedMulti ? 'sortedmulti' : 'multi';
    return `${multiFunc}(${threshold}, ${keyIdentifiers.join(', ')})`;
  }

  // Caso general: usar thresh() para miniscript
  // thresh(k, pk(A), pk(B), pk(C)) = al menos k firmas
  const keysFormatted = keyIdentifiers.map(k => `pk(${k})`).join(', ');
  return `thresh(${threshold}, ${keysFormatted})`;
}

/**
 * Aplica modificadores s: (secure) a una expresión si es necesario
 */
function secureIfNeeded(expression: string, isSecure: boolean): string {
  return isSecure ? `s:${expression}` : expression;
}

/**
 * ============================================================================
 *  GENERACIÓN DE MINISCRIPT POR SPENDING PATH
 * ============================================================================
 */

/**
 * Genera miniscript para un spending path individual
 */
function generatePathMiniscript(
  path: SpendingPath,
  cosigners: Cosigner[],
  keyMapping: Map<string, Cosigner>,
  options: MiniscriptGenerationOptions,
  globalThreshold?: number
): { miniscript: string; warnings: string[] } {
  const warnings: string[] = [];
  const threshold = path.threshold ?? globalThreshold;

  if (!threshold) {
    throw new Error(`No threshold defined for path ${path.name} and no global threshold`);
  }

  // Obtener los keys necesarios para este path
  const requiredKeys = path.requiredCosignerIds
    .map(id => cosigners.find(c => c.id === id))
    .filter((c): c is Cosigner => c !== undefined);

  if (requiredKeys.length === 0) {
    throw new Error(`Path ${path.name} requires at least one cosigner`);
  }

  // Asignar o recuperar identificadores de key
  const keyIdentifiers: string[] = [];
  for (const cosigner of requiredKeys) {
    let keyId: string | undefined;
    for (const [k, v] of keyMapping.entries()) {
      if (v.id === cosigner.id) {
        keyId = k;
        break;
      }
    }
    if (!keyId) {
      keyId = getKeyIdentifier(keyMapping.size);
      keyMapping.set(keyId, cosigner);
    }
    keyIdentifiers.push(keyId);
  }

  // Verificar que threshold sea válido
  if (threshold > requiredKeys.length) {
    warnings.push(
      `⚠️ Path "${path.name}": threshold (${threshold}) exceeds available keys (${requiredKeys.length}). ` +
      `Reducing to ${requiredKeys.length}.`
    );
  }
  const effectiveThreshold = Math.min(threshold, requiredKeys.length);
  if (effectiveThreshold !== threshold) {
    warnings.push(`⚠️ Path "${path.name}": using effective threshold ${effectiveThreshold}`);
  }

  // Generar la expresión base del threshold
  let baseExpression = thresholdToMiniscript(
    effectiveThreshold,
    keyIdentifiers,
    options.useSortedMulti
  );

  // Aplicar timelocks
  for (const timelock of path.timelocks) {
    // Por ahora, todos los timelocks se aplican como "s:" (secure)
    // En el futuro se podría permitir 'u:' (unsafe) pero no recomendado para custodia
    const timelockExpr = timelockToSecureMiniscript(timelock);
    
    // Combinar con AND: se necesita el threshold Y el timelock
    // En miniscript: and(threshold_expr, timelock_expr)
    baseExpression = `and(${baseExpression}, ${timelockExpr})`;
  }

  return { miniscript: baseExpression, warnings };
}

/**
 * ============================================================================
 *  FUNCIÓN PRINCIPAL: PolicyConfig → Miniscript
 * ============================================================================
 */

/**
 * Convierte una política completa a miniscript
 * 
 * @param policy - Configuración de la política
 * @param options - Opciones de generación
 * @returns Resultado con miniscript y metadata
 * 
 * @example
 * ```typescript
 * const policy: PolicyConfig = {
 *   threshold: 2,
 *   cosigners: [...],
 *   spendingPaths: [...],
 *   // ...
 * };
 * const result = policyToMiniscript(policy);
 * console.log(result.miniscript);
 * // "thresh(2, pk(KEY1), s:pk(KEY2), sln:older(4320))"
 * ```
 */
export function policyToMiniscript(
  policy: PolicyConfig,
  options: MiniscriptGenerationOptions = {}
): MiniscriptGenerationResult {
  const {
    includeComments = false,
    keyFormat = 'pk',
    useSortedMulti = false,
  } = options;

  const warnings: string[] = [];
  const keyMapping = new Map<string, Cosigner>();

  // Validaciones básicas
  if (policy.cosigners.length === 0) {
    throw new Error('Policy must have at least one cosigner');
  }

  if (policy.threshold < 1) {
    throw new Error('Threshold must be at least 1');
  }

  if (policy.threshold > policy.cosigners.length) {
    warnings.push(
      `⚠️ Global threshold (${policy.threshold}) exceeds number of cosigners (${policy.cosigners.length}). ` +
      `Reducing to ${policy.cosigners.length}.`
    );
  }
  const effectiveGlobalThreshold = Math.min(policy.threshold, policy.cosigners.length);

  // Determinar qué spending paths usar
  const primaryPath = policy.spendingPaths.find(p => p.isDefault);
  const otherPaths = policy.spendingPaths.filter(p => !p.isDefault);

  if (!primaryPath && policy.spendingPaths.length > 0) {
    warnings.push('⚠️ No default spending path found, using first path as primary');
  }

  const activePath = primaryPath ?? (policy.spendingPaths.length > 0 ? policy.spendingPaths[0] : null);

  let finalMiniscript: string;
  let primaryPathMiniscript: string;

  if (!activePath) {
    // Sin spending paths definidos, usar threshold global con todos los cosigners
    const allKeyIdentifiers = policy.cosigners.map((_, idx) => {
      const keyId = getKeyIdentifier(idx);
      keyMapping.set(keyId, policy.cosigners[idx]);
      return keyId;
    });

    let baseExpr = thresholdToMiniscript(
      effectiveGlobalThreshold,
      allKeyIdentifiers,
      useSortedMulti
    );

    // Aplicar timelocks globales
    for (const timelock of policy.globalTimelocks) {
      const timelockExpr = timelockToSecureMiniscript(timelock);
      baseExpr = `and(${baseExpr}, ${timelockExpr})`;
    }

    primaryPathMiniscript = baseExpr;
    finalMiniscript = baseExpr;
  } else {
    // Generar miniscript para el path activo
    const pathResult = generatePathMiniscript(
      activePath,
      policy.cosigners,
      keyMapping,
      { ...options, useSortedMulti },
      effectiveGlobalThreshold
    );
    primaryPathMiniscript = pathResult.miniscript;
    warnings.push(...pathResult.warnings);

    // Si hay otros paths (recovery, etc.), combinarlos con or()
    if (otherPaths.length > 0) {
      const otherPathExpressions: string[] = [];
      
      for (const path of otherPaths) {
        const pathResult = generatePathMiniscript(
          path,
          policy.cosigners,
          keyMapping,
          { ...options, useSortedMulti },
          effectiveGlobalThreshold
        );
        otherPathExpressions.push(pathResult.miniscript);
        warnings.push(...pathResult.warnings);
      }

      // Combinar: or(primary, or(recovery1, recovery2))
      let combinedOthers = otherPathExpressions[0];
      for (let i = 1; i < otherPathExpressions.length; i++) {
        combinedOthers = `or(${combinedOthers}, ${otherPathExpressions[i]})`;
      }
      
      finalMiniscript = `or(${primaryPathMiniscript}, ${combinedOthers})`;
    } else {
      finalMiniscript = primaryPathMiniscript;
    }
  }

  // Validar que no haya keys sin usar en el miniscript final
  const usedKeys = new Set<string>();
  const keyPattern = /KEY\d+/g;
  let match;
  while ((match = keyPattern.exec(finalMiniscript)) !== null) {
    usedKeys.add(match[0]);
  }
  
  for (const [keyId, cosigner] of keyMapping.entries()) {
    if (!usedKeys.has(keyId)) {
      warnings.push(`⚠️ Cosigner "${cosigner.name}" (${keyId}) is defined but not used in any spending path`);
    }
  }

  return {
    miniscript: finalMiniscript,
    primaryPathMiniscript,
    keyMapping,
    warnings,
  };
}

/**
 * ============================================================================
 *  FUNCIONES AUXILIARES PARA DEPURACIÓN Y VALIDACIÓN
 * ============================================================================
 */

/**
 * Convierte un resultado de miniscript a string legible para debugging
 */
export function formatMiniscriptResult(result: MiniscriptGenerationResult): string {
  const lines: string[] = [
    '=== Miniscript Generation Result ===',
    '',
    `Miniscript: ${result.miniscript}`,
    `Primary Path: ${result.primaryPathMiniscript}`,
    '',
    'Key Mapping:',
  ];
  
  for (const [key, cosigner] of result.keyMapping.entries()) {
    lines.push(`  ${key} → ${cosigner.name} (${cosigner.xpub.slice(0, 16)}...)`);
  }
  
  if (result.warnings.length > 0) {
    lines.push('', 'Warnings:', ...result.warnings.map(w => `  ${w}`));
  }
  
  return lines.join('\n');
}

/**
 * Valida que un miniscript generado sea sintácticamente válido
 * (validación básica, no sustituye a bitcoin-cli)
 */
export function validateMiniscriptSyntax(miniscript: string): { isValid: boolean; error?: string } {
  // Validaciones básicas de sintaxis
  if (!miniscript || miniscript.trim().length === 0) {
    return { isValid: false, error: 'Miniscript is empty' };
  }

  // Verificar paréntesis balanceados
  let parenCount = 0;
  for (const char of miniscript) {
    if (char === '(') parenCount++;
    if (char === ')') parenCount--;
    if (parenCount < 0) {
      return { isValid: false, error: 'Unmatched closing parenthesis' };
    }
  }
  if (parenCount !== 0) {
    return { isValid: false, error: `Unmatched parentheses (${parenCount} open)` };
  }

  // Verificar que haya al menos una key
  if (!/KEY\d+/.test(miniscript)) {
    return { isValid: false, error: 'No KEY references found in miniscript' };
  }

  return { isValid: true };
}

/**
 * ============================================================================
 *  EJEMPLOS Y CASOS DE PRUEBA (para documentación)
 * ============================================================================
 */

/**
 * Ejemplo: Política simple 2-of-3 sin timelocks
 * 
 * @example
 * ```typescript
 * const policy: PolicyConfig = {
 *   threshold: 2,
 *   cosigners: [
 *     { id: '1', name: 'Ledger Juan', xpub: 'xpub...' },
 *     { id: '2', name: 'Trezor María', xpub: 'xpub...' },
 *     { id: '3', name: 'Coldcard Emergencia', xpub: 'xpub...' },
 *   ],
 *   spendingPaths: [],
 *   globalTimelocks: [],
 *   // ...
 * };
 * const result = policyToMiniscript(policy);
 * // result.miniscript = "thresh(2, pk(KEY1), pk(KEY2), pk(KEY3))"
 * ```
 */

/**
 * Ejemplo: Política con recovery path después de 6 meses
 * 
 * @example
 * ```typescript
 * const policy: PolicyConfig = {
 *   threshold: 2,
 *   cosigners: [...],
 *   spendingPaths: [
 *     { 
 *       id: 'primary', 
 *       name: 'Primary', 
 *       isDefault: true,
 *       requiredCosignerIds: ['1', '2', '3'],
 *       threshold: 2,
 *       timelocks: [] 
 *     },
 *     { 
 *       id: 'recovery', 
 *       name: 'Recovery 6 months',
 *       isDefault: false,
 *       requiredCosignerIds: ['1', '4'],  // '4' = notario
 *       threshold: 1,
 *       timelocks: [{ type: 'relative', value: 4320, humanReadable: '6 meses' }]
 *     }
 *   ],
 * };
 * // Resultado aproximado:
 * // or(
 * //   thresh(2, pk(KEY1), pk(KEY2), pk(KEY3)),
 * //   and(pk(KEY1), s:older(4320))
 * // )
 * ```
 */

/**
 * Ejemplo: Decaying multisig (4-of-4 → 3-of-4 → 2-of-4 → 1-of-4)
 * 
 * Nota: Este es un caso avanzado que requiere múltiples spending paths con diferentes thresholds
 * y timelocks. La implementación actual soporta la estructura, pero la UI debe generarla.
 */