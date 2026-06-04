// lib/core/types.ts
// Future Wallet - Gold Standard for Bitcoin Multisig Custody
// Modelo de datos central: Políticas de custodia, cosigners, timelocks y paths de gasto

/**
 * ============================================================================
 *  TIPOS BASE Y ENUMS
 * ============================================================================
 */

/**
 * Redes Bitcoin soportadas
 */
export type BitcoinNetwork = 'mainnet' | 'testnet' | 'signet' | 'regtest';

/**
 * Tipos de dispositivos para cosigners (opcional, para UX)
 */
export type DeviceType = 'ledger' | 'trezor' | 'coldcard' | 'bitbox' | 'software' | 'other';

/**
 * Tipos de timelock
 * - relative: BIP68 - se activa después de X bloques desde que el UTXO fue minado
 * - absolute: BIP65 - se activa después de una altura de bloque o fecha específica
 */
export type TimelockType = 'relative' | 'absolute';

/**
 * Estado de validación de un descriptor
 */
export type ValidationStatus = 'idle' | 'validating' | 'valid' | 'invalid';

/**
 * ============================================================================
 *  COSIGNER (Una parte firmante en el multisig)
 * ============================================================================
 */

/**
 * Representa un cosigner en la política multisig
 * Cada cosigner aporta una xpub (llave pública extendida)
 * NUNCA manejamos llaves privadas
 */
export interface Cosigner {
  /** Identificador único (UUID v4) */
  id: string;
  
  /** Nombre descriptivo para el usuario (ej: "Ledger de Juan", "Coldcard de Emergencia") */
  name: string;
  
  /** Xpub/zpub/ypub/tpub - la llave pública extendida */
  xpub: string;
  
  /** Master fingerprint (8 caracteres hexadecimales, opcional pero recomendado) */
  fingerprint?: string;
  
  /** Derivation path completo (ej: "m/84'/0'/0'") */
  derivationPath?: string;
  
  /** Tipo de dispositivo (para UI/iconografía) */
  deviceType?: DeviceType;
  
  /** Notas adicionales (ej: "guardar en caja fuerte", "entregar a notario") */
  notes?: string;
  
  /** Fecha de creación del cosigner en el sistema */
  createdAt: Date;
  
  /** Última modificación */
  updatedAt: Date;
}

/**
 * ============================================================================
 *  TIMELOCK (Condición temporal)
 * ============================================================================
 */

/**
 * Representa una condición temporal para desbloquear un spending path
 */
export interface Timelock {
  /** Identificador único */
  id: string;
  
  /** Tipo: relativo (blocks desde confirmación) o absoluto (altura/fecha) */
  type: TimelockType;
  
  /** 
   * Valor numérico del timelock:
   * - relative: número de bloques (144 bloques ≈ 1 día)
   * - absolute: altura de bloque (ej: 840000) o timestamp Unix (si es fecha)
   */
  value: number;
  
  /** 
   * Representación legible por humanos
   * Ejemplos: "6 meses", "~4320 bloques", "bloque 840,000", "15 junio 2026"
   */
  humanReadable: string;
  
  /** 
   * A qué spending path aplica este timelock
   * Si es undefined, aplica a toda la política (global)
   */
  spendingPathId?: string;
  
  /** Descripción educativa para el usuario */
  description?: string;
}

/**
 * ============================================================================
 *  SPENDING PATH (Camino de gasto)
 * ============================================================================
 */

/**
 * Representa un camino de gasto (spending path) en la política
 * Ejemplos: "Primary Path", "Recovery Path", "Inheritance Path"
 */
export interface SpendingPath {
  /** Identificador único */
  id: string;
  
  /** Nombre corto (ej: "Primary", "Recovery 6 meses", "Emergency") */
  name: string;
  
  /** Descripción legible para humanos */
  description: string;
  
  /** 
   * Threshold (N de M) para este path específico
   * Si no se especifica, usa el threshold global de la política
   */
  threshold?: number;
  
  /** IDs de los cosigners requeridos para este path */
  requiredCosignerIds: string[];
  
  /** Timelocks específicos de este path (si los tiene) */
  timelocks: Timelock[];
  
  /** 
   * Si es el spending path por defecto
   * Solo puede haber uno por política
   */
  isDefault: boolean;
  
  /** Orden de visualización en la UI */
  order: number;
  
  /** 
   * Expresión miniscript generada para este path
   * (generada automáticamente por policyToMiniscript)
   */
  generatedMiniscript?: string;
}

/**
 * ============================================================================
 *  POLICY CONFIG (Configuración completa de la política)
 * ============================================================================
 */

/**
 * Configuración completa de una política de custodia
 * Este es el modelo principal que alimenta el generador de descriptors
 */
export interface PolicyConfig {
  /** Metadatos */
  id: string;                       // UUID v4
  name: string;                     // Nombre de la wallet (ej: "Mi Herencia Segura")
  network: BitcoinNetwork;          // Red Bitcoin objetivo
  version: string;                  // Versión del esquema (ej: "1.0.0")
  
  /** Configuración base */
  threshold: number;                // N de M: número de firmas requeridas
  cosigners: Cosigner[];            // Lista de todos los cosigners
  
  /** Paths de gasto */
  spendingPaths: SpendingPath[];    // Múltiples caminos (primary, recovery, etc.)
  
  /** Timelocks globales (aplican a toda la política si no se sobreescriren) */
  globalTimelocks: Timelock[];
  
  /** 
   * Tipo de política (para UI/UX)
   * - standard: solo threshold
   * - recovery: primary + recovery path con timelock
   * - decaying: la seguridad disminuye con el tiempo
   * - expanding: más firmas requeridas con el tiempo
   */
  policyType: 'standard' | 'recovery' | 'decaying' | 'expanding' | 'custom';
  
  /** Tags para organización (ej: "herencia", "empresa", "fondo de emergencia") */
  tags: string[];
  
  /** Notas adicionales del usuario sobre esta política */
  notes?: string;
  
  /** Timestamps */
  createdAt: Date;
  updatedAt: Date;
  
  /** 
   * Si la política ha sido validada (generó descriptor exitosamente)
   * No garantiza que el descriptor sea correcto en la red, solo que pasó validación sintáctica
   */
  validated: boolean;
  
  /** Último descriptor generado (cache) */
  lastGeneratedDescriptor?: string;
  
  /** Checksum del último descriptor (para verificar integridad) */
  lastChecksum?: string;
}

/**
 * ============================================================================
 *  RESULTADOS DE VALIDACIÓN
 * ============================================================================
 */

/**
 * Resultado de validación de un descriptor contra bitcoin-cli o librería
 */
export interface DescriptorValidationResult {
  isValid: boolean;
  status: ValidationStatus;
  descriptor?: string;              // Descriptor con checksum incluido
  checksum?: string;                // Checksum BIP380
  isRange?: boolean;               // Si es range descriptor
  isSorted?: boolean;              // Si está sorted
  error?: string;                  // Mensaje de error si es inválido
  validatedAt: Date;
}

/**
 * Resultado de validación de una xpub
 */
export interface XpubValidationResult {
  isValid: boolean;
  type?: 'xpub' | 'ypub' | 'zpub' | 'tpub' | null;
  fingerprint?: string;             // Si se pudo extraer
  derivationPath?: string;          // Si se pudo extraer o inferir
  error?: string;
}

/**
 * ============================================================================
 *  RESULTADOS DE SIMULACIÓN
 * ============================================================================
 */

/**
 * Escenario de simulación para "qué pasa si..."
 */
export interface SimulationScenario {
  id: string;
  name: string;                     // "Pérdida de cosigner principal"
  description: string;
  type: 'lost_key' | 'timelock_expired' | 'recovery_activation' | 'custom';
  affectedCosignerIds?: string[];   // Qué cosigners se pierden
  elapsedBlocks?: number;           // Tiempo transcurrido en bloques
  customCondition?: string;         // Para escenarios personalizados
}

/**
 * Resultado de una simulación
 */
export interface SimulationResult {
  scenario: SimulationScenario;
  canSpend: boolean;                // Se puede gastar bajo este escenario?
  activeSpendingPaths: SpendingPath[];  // Qué paths están activos
  requiredSignatures: number;       // Firmas aún requeridas
  availableCosigners: number;       // Cosigners disponibles
  timelockStatus: {                 // Estado de cada timelock
    timelockId: string;
    isActive: boolean;
    timeRemaining?: string;          // "3 meses" si es relativo y no activo
  }[];
  recoveryAvailable: boolean;       // Hay recovery path disponible?
  recommendations: string[];        // Recomendaciones para el usuario
}

/**
 * ============================================================================
 *  FORMATOS DE EXPORTACIÓN
 * ============================================================================
 */

/**
 * Formatos de exportación soportados
 */
export type ExportFormat = 
  | 'sparrow'      // Sparrow wallet JSON
  | 'specter'      // Specter desktop config
  | 'liana'        // Liana wallet policy
  | 'nunchuk'      // Nunchuk CLI format
  | 'bitcoin-core' // Bitcoin Core descriptor
  | 'pdf-backup';  // PDF con QR e instrucciones

/**
 * Resultado de una exportación
 */
export interface ExportResult {
  format: ExportFormat;
  content: string | Uint8Array;    // JSON string o PDF binary
  filename: string;
  mimeType: string;
  generatedAt: Date;
}

/**
 * ============================================================================
 *  ESTADO DE LA APLICACIÓN (Zustand Stores)
 * ============================================================================
 */

/**
 * Estado del Policy Builder (Zustand store)
 */
export interface PolicyStoreState {
  currentPolicy: PolicyConfig | null;
  isDirty: boolean;                 // Si hay cambios no guardados
  isGenerating: boolean;            // Si se está generando descriptor
  generationProgress: number;       // 0-100
  generatedDescriptor: string | null;
  validationResult: DescriptorValidationResult | null;
  
  // Acciones
  setCurrentPolicy: (policy: PolicyConfig) => void;
  updatePolicy: (updates: Partial<PolicyConfig>) => void;
  addCosigner: (cosigner: Cosigner) => void;
  updateCosigner: (id: string, updates: Partial<Cosigner>) => void;
  removeCosigner: (id: string) => void;
  setThreshold: (threshold: number) => void;
  addSpendingPath: (path: SpendingPath) => void;
  updateSpendingPath: (id: string, updates: Partial<SpendingPath>) => void;
  removeSpendingPath: (id: string) => void;
  addTimelock: (timelock: Timelock, isGlobal?: boolean) => void;
  removeTimelock: (id: string, isGlobal?: boolean) => void;
  resetPolicy: () => void;
  setGeneratedDescriptor: (descriptor: string | null) => void;
  setValidationResult: (result: DescriptorValidationResult | null) => void;
}

/**
 * Estado del Simulador (Zustand store)
 */
export interface SimulatorStoreState {
  currentScenario: SimulationScenario | null;
  lastResult: SimulationResult | null;
  isSimulating: boolean;
  history: SimulationResult[];      // Historial de simulaciones
  
  runSimulation: (scenario: SimulationScenario, policy: PolicyConfig) => Promise<SimulationResult>;
  clearHistory: () => void;
}

/**
 * Estado de Exportación (Zustand store)
 */
export interface ExportStoreState {
  selectedFormat: ExportFormat;
  isExporting: boolean;
  lastExport: ExportResult | null;
  exportHistory: ExportResult[];
  
  setFormat: (format: ExportFormat) => void;
  exportPolicy: (policy: PolicyConfig, descriptor: string, format: ExportFormat) => Promise<ExportResult>;
  clearHistory: () => void;
}

/**
 * ============================================================================
 *  CONSTANTES Y VALORES POR DEFECTO
 * ============================================================================
 */

/**
 * Bloques por día aproximado (asumiendo 10 minutos por bloque)
 */
export const BLOCKS_PER_DAY = 144;
export const BLOCKS_PER_WEEK = 1008;
export const BLOCKS_PER_MONTH = 4320;    // 30 días
export const BLOCKS_PER_YEAR = 52560;    // 365 días

/**
 * Convierte tiempo humano a bloques (aproximado)
 */
export function timeToBlocks(value: number, unit: 'days' | 'weeks' | 'months' | 'years'): number {
  switch (unit) {
    case 'days': return value * BLOCKS_PER_DAY;
    case 'weeks': return value * BLOCKS_PER_WEEK;
    case 'months': return value * BLOCKS_PER_MONTH;
    case 'years': return value * BLOCKS_PER_YEAR;
    default: return value;
  }
}

/**
 * Descriptor paths estándar por tipo de script (BIP84, BIP49, BIP86 para taproot)
 */
export const STANDARD_DERIVATION_PATHS = {
  nativeSegwit: "m/84'/0'/0'",      // bech32 (bc1...)
  nestedSegwit: "m/49'/0'/0'",       // bech32 compatible (3...)
  taproot: "m/86'/0'/0'",            // bech32m (bc1p...)
} as const;

/**
 * Valores por defecto para una nueva política
 */
export const DEFAULT_POLICY_CONFIG: Omit<PolicyConfig, 'id' | 'createdAt' | 'updatedAt'> = {
  name: 'Mi Nueva Wallet',
  network: 'testnet',
  version: '1.0.0',
  threshold: 2,
  cosigners: [],
  spendingPaths: [],
  globalTimelocks: [],
  policyType: 'standard',
  tags: [],
  validated: false,
};

/**
 * ============================================================================
 *  FUNCIONES UTILITARIAS DE TIPO (Type Guards)
 * ============================================================================
 */

/**
 * Verifica si un objeto es un PolicyConfig válido
 */
export function isPolicyConfig(obj: unknown): obj is PolicyConfig {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    'network' in obj &&
    'threshold' in obj &&
    'cosigners' in obj &&
    Array.isArray((obj as PolicyConfig).cosigners)
  );
}

/**
 * Verifica si un objeto es un Cosigner válido
 */
export function isCosigner(obj: unknown): obj is Cosigner {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    'xpub' in obj &&
    typeof (obj as Cosigner).xpub === 'string'
  );
}

/**
 * Verifica si un objeto es un Timelock válido
 */
export function isTimelock(obj: unknown): obj is Timelock {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'type' in obj &&
    ((obj as Timelock).type === 'relative' || (obj as Timelock).type === 'absolute')
  );
}