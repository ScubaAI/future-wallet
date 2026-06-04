// lib/core/index.ts
// Future Wallet - Gold Standard for Bitcoin Multisig Custody
// Punto de entrada principal del módulo core

// Exportar todos los tipos
export * from './types';

// Exportar funciones de generación
export { policyToMiniscript, formatMiniscriptResult, validateMiniscriptSyntax } from './policyToMiniscript';
export type { MiniscriptGenerationOptions, MiniscriptGenerationResult } from './policyToMiniscript';

export { 
  miniscriptToDescriptor, 
  generateDescriptor,
  substituteKeys,
  determineScriptType,
  stripChecksum,
  extractChecksum,
  calculateDescriptorChecksum,
  parseDescriptor,
  validateDescriptorSyntax,
} from './miniscriptToDescriptor';
export type { MiniscriptToDescriptorResult, ScriptType } from './miniscriptToDescriptor';
export type { PolicyConfig, Cosigner, SpendingPath, Timelock, ExportFormat, SimulationScenario, SimulationResult } from './types';

// Función de conveniencia: PolicyConfig → Descriptor completo
import { PolicyConfig } from './types';
import { policyToMiniscript } from './policyToMiniscript';
import { miniscriptToDescriptor } from './miniscriptToDescriptor';

export function generatePolicyDescriptor(
  policy: PolicyConfig
): { 
  miniscript: string; 
  descriptor: string; 
  descriptorWithChecksum: string;
  warnings: string[];
  keyMapping: Map<string, { xpub: string; fingerprint?: string; derivationPath?: string }>;
} {
  // Generar miniscript
  const miniscriptResult = policyToMiniscript(policy);
  
  // Preparar key mapping para el descriptor
  const keyMappingForDescriptor = new Map(
    miniscriptResult.keyMapping.entries().map(([key, cosigner]) => [
      key,
      {
        xpub: cosigner.xpub,
        fingerprint: cosigner.fingerprint,
        derivationPath: cosigner.derivationPath,
      }
    ])
  );
  
  // Generar descriptor
  const descriptorResult = miniscriptToDescriptor(
    miniscriptResult.miniscript,
    keyMappingForDescriptor,
    { network: policy.network }
  );
  
  return {
    ...descriptorResult,
    miniscript: miniscriptResult.miniscript,
    warnings: miniscriptResult.warnings,
    keyMapping: keyMappingForDescriptor,
  };
}