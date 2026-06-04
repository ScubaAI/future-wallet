# 🏗️ Architecture: Future Wallet

**Gold Standard for Bitcoin Multisig Custody**  
*Policy Visualizer → Miniscript → Descriptor BIP380*

---

## 📋 Índice

1. [Vista General](#vista-general)
2. [Arquitectura de Alto Nivel](#arquitectura-de-alto-nivel)
3. [Flujo de Datos Principal](#flujo-de-datos-principal)
4. [Módulos Core](#módulos-core)
5. [Modelo de Datos](#modelo-de-datos)
6. [Diagramas de Secuencia](#diagramas-de-secuencia)
7. [Decisiones Arquitectónicas](#decisiones-arquitectónicas)
8. [Seguridad y Consideraciones](#seguridad-y-consideraciones)
9. [Extensibilidad](#extensibilidad)

---

## 1. Vista General

### 1.1 ¿Qué es Future Wallet?

Future Wallet es una **aplicación web de referencia** que demuestra cómo convertir configuraciones visuales de políticas de custodia Bitcoin en **descriptores BIP380/miniscript válidos**.

**No es:**
- Una wallet completa con backend
- Un servicio custodio de llaves
- Una conexión a red Bitcoin real (en su versión base)

**Es:**
- Una **prueba de concepto de producción**
- Un **generador de políticas → descriptors**
- Una **herramienta educativa** y de simulación
- Una **referencia técnica** para el ecosistema

### 1.2 Principios Arquitectónicos

| Principio | Descripción |
|-----------|-------------|
| **Offline-first** | Todo el procesamiento ocurre en el cliente (sin backend para lógica core) |
| **Sin custodia** | Nunca pedimos seeds, solo xpubs |
| **Transparencia** | El usuario puede ver y exportar el descriptor en todo momento |
| **Validación continua** | Cada paso se valida antes de continuar |
| **Extensible por diseño** | Nuevos tipos de timelocks, spending paths, exportadores |

---

## 2. Arquitectura de Alto Nivel

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CLIENTE (Browser)                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌────────────────────────────────────────────────────────────────────┐   │
│   │                      PRESENTATION LAYER                              │   │
│   │   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐        │   │
│   │   │ Builder  │   │Simulator │   │ Export   │   │ Verify   │        │   │
│   │   │ Page     │   │ Page     │   │ Page     │   │ Page     │        │   │
│   │   └──────────┘   └──────────┘   └──────────┘   └──────────┘        │   │
│   └────────────────────────────────────────────────────────────────────┘   │
│                            │                                              │
│   ┌────────────────────────────────────────────────────────────────────┐   │
│   │                       STATE LAYER (Zustand)                       │   │
│   │   ┌────────────────┐   ┌────────────────┐   ┌────────────────────┐ │   │
│   │   │ PolicyStore    │   │ SimulatorStore │   │ ExportStore         │ │   │
│   │   │ - cosigners    │   │ - scenarios    │   │ - selectedFormat    │ │   │
│   │   │ - threshold    │   │ - results      │   │ - generatedFiles    │ │   │
│   │   │ - timelocks    │   │                │   │                    │ │   │
│   │   └────────────────┘   └────────────────┘   └────────────────────┘ │   │
│   └────────────────────────────────────────────────────────────────────┘   │
│                            │                                              │
│   ┌────────────────────────────────────────────────────────────────────┐   │
│   │                        CORE LAYER (TypeScript)                      │   │
│   │   ┌──────────────────────────────────────────────────────────────┐   │   │
│   │   │                 lib/core/                                   │   │   │
│   │   │   ┌─────────────────┐   ┌─────────────────┐   ┌───────────────┐ │   │
│   │   │   │ PolicyConfig    │→  │ policyToMiniscript │→  │miniscriptTo  │ │   │
│   │   │   │ (types)         │   │                  │   │ Descriptor    │ │   │
│   │   │   └─────────────────┘   └─────────────────┘   └───────────────┘ │   │
│   │   └──────────────────────────────────────────────────────────────┘   │   │
│   │                                                                    │   │
│   │   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌────────────┐ │   │
│   │   │ validation/  │   │ simulation/  │   │ export/      │   │ bitcoin/   │ │   │
│   │   │ - xpubVal    │   │ - scenarios  │   │ - sparrow    │   │ - cli      │ │   │
│   │   │ - descVal    │   │ - timelock   │   │ - specter    │   │ - address  │ │   │
│   │   └──────────────┘   └──────────────┘   └──────────────┘   └────────────┘ │   │
│   └────────────────────────────────────────────────────────────────────┘   │
│                            │                                              │
│   ┌────────────────────────────────────────────────────────────────────┐   │
│   │                     UTILITIES LAYER                              │   │
│   │   ┌────────────┐   ┌────────────┐   ┌────────────┐   ┌────────────────┐ │   │
│   │   │ QR Gen     │   │ PDF Gen    │   │ LocalStore │   │ bitcoin-cli    │ │   │
│   │   │            │   │ (jsPDF)    │   │ (IndexedDB)│   │ (opcional)     │ │   │
│   │   └────────────┘   └────────────┘   └────────────┘   └────────────────┘ │   │
│   └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                            │
                            ▼
              (solo para validación opcional)
┌───────────────────────┐
│       Bitcoin Core      │
│     (testnet/regtest)   │
│     - getdescriptorinfo │
└───────────────────────┘
```

---

## 3. Flujo de Datos Principal

### 3.1 Configuración de Política → Descriptor

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           FLUJO PRINCIPAL                                      │
└─────────────────────────────────────────────────────────────────────────────────┘

[Usuario]          [Sistema]
    │                    │
    │ 1. Ingresa xpubs de cosigners
    │ ─────────────────────────────────────────────────►│
    │                    │
    │ ├─► validateXpubFormat()
    │                    │
    │ 2. Selecciona threshold (ej: 2-of-3)
    │ ─────────────────────────────────────────────────►│
    │                    │
    │ 3. Configura timelocks (opcional)
    │ ─────────────────────────────────────────────────►│
    │                    │
    │ 4. Define recovery paths (opcional)
    │ ─────────────────────────────────────────────────►│
    │                    │
    │ 5. Click "Generate Descriptor"
    │ ─────────────────────────────────────────────────►│
    │                    │
    │      ├─► buildPolicyConfig()
    │                    │
    │      ├─► policyToMiniscript()
    │                    │
    │      ├─► miniscriptToDescriptor()
    │                    │
    │      ├─► validateDescriptor()
    │                    │
    │ 6. Ver descriptor generado
    │ ◄─────────────────────────────────────────────────┤
    │                    │
    │ 7. Exportar formato deseado
    │ ─────────────────────────────────────────────────►│
    │                    │
    │      ├─► sparrowExporter()
    │      ├─► nunchukExporter()
    │      ├─► pdfGenerator()
    │                    │
    │ 8. Descargar archivos
    │ ◄─────────────────────────────────────────────────┤
```

### 3.2 Validación de Descriptor

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                       VALIDACIÓN OPCIONAL                                       │
└─────────────────────────────────────────────────────────────────────────────────┘

[Usuario]          [Sistema]
    │                    │
    │ 1. Pega descriptor en validador
    │ ─────────────────────────────────────────────────►│
    │                    │
    │      ├─► stripChecksum()
    │                    │
    │      ├─► (opcional) bitcoin-cli
    │                    │        getdescriptorinfo
    │                    │
    │      ├─► try-catch parse
    │                    │  @bitcoinerlab/descriptors
    │                    │
    │ 2. Ver resultado (válido/inválido)
    │ ◄─────────────────────────────────────────────────┤
    │                    │
    │ 3. Derivar dirección de prueba
    │ ─────────────────────────────────────────────────►│
    │                    │
    │      ├─► deriveAddress() con
    │                    │  @bitcoinerlab/descriptors
    │                    │
    │ 4. Ver dirección
    │ ◄─────────────────────────────────────────────────┤
```

---

## 4. Módulos Core

### 4.1 `lib/core/` - El Cerebro

| Archivo | Responsabilidad | Dependencias |
|---------|-----------------|--------------|
| `types.ts` | Definiciones de `PolicyConfig`, `Cosigner`, `Timelock`, `SpendingPath` | Ninguna |
| `policyToMiniscript.ts` | ⚠️ **Corazón del proyecto**: convierte `PolicyConfig` → string miniscript | `types.ts`, `constants.ts` |
| `miniscriptToDescriptor.ts` | Envuelve miniscript en `wsh()` o `tr()` según tipo | `policyToMiniscript.ts` |
| `descriptorHelpers.ts` | Checksums, limpieza de descriptores | Ninguna |
| `constants.ts` | BIP44 paths, valores por defecto, mapas de red | Ninguna |

**Ejemplo de flujo:**
```typescript
// Entrada (PolicyConfig)
const policy: PolicyConfig = {
  threshold: 2,
  cosigners: [xpub1, xpub2, xpub3],
  timelocks: [{ type: 'relative', blocks: 4320, spendingPath: 'recovery' }]
}

// Salida intermedia (Miniscript)
const miniscript = "thresh(2, pk(KEY1), s:pk(KEY2), sln:older(4320))"

// Salida final (Descriptor)
const descriptor = `wsh(${miniscript})`
```
```

### 4.2 `lib/validation/` - Validadores

| Archivo | Responsabilidad |
|---------|-----------------|
| `xpubValidator.ts` | Valida formato xpub/zpub/ypub/tpub, detecta tipo, extrae fingerprint |
| `descriptorValidator.ts` | Valida descriptor contra bitcoin-cli o parseo local |
| `fingerprintExtractor.ts` | Extrae master fingerprint desde xpub |
| `derivationPathParser.ts` | Parsea y valida derivation paths (ej: m/84'/0'/0') |

### 4.3 `lib/simulation/` - Simulador de Escenarios

| Archivo | Responsabilidad |
|---------|-----------------|
| `scenarioEngine.ts` | Evalúa "qué pasa si pierdo X cosigner", "qué pasa si pasa Y tiempo" |
| `timelockCalculator.ts` | Convierte tiempo humano (6 meses) → bloques, y viceversa |
| `recoveryTester.ts` | Simula flujo de recovery path: qué condiciones se cumplen cuándo |

### 4.4 `lib/export/` - Exportadores

| Archivo | Responsabilidad |
|---------|-----------------|
| `baseExporter.ts` | Interface común para todos los exportadores |
| `sparrow.ts` | Genera JSON compatible con Sparrow wallet |
| `specter.ts` | Genera JSON compatible con Specter desktop |
| `liana.ts` | Genera configuración compatible con Liana |
| `nunchuk.ts` | Genera política compatible con Nunchuk CLI |
| `pdfGenerator.ts` | Genera PDF de backup con QR + instrucciones |

### 4.5 `lib/bitcoin/` - Utilidades Bitcoin

| Archivo | Responsabilidad |
|---------|-----------------|
| `client.ts` | Wrapper para llamadas a bitcoin-cli (opcional) |
| `addressDerivation.ts` | Deriva direcciones desde descriptor usando @bitcoinerlab/descriptors |
| `network.ts` | Constantes de red (mainnet, testnet, signet) |

---

## 5. Modelo de Datos

### 5.1 `PolicyConfig` (Core)

```typescript
// lib/core/types.ts

export interface PolicyConfig {
  // Metadatos
  name: string;                    // Nombre de la wallet
  network: 'mainnet' | 'testnet' | 'signet';
  
  // Configuración base
  threshold: number;               // N de M (ej: 2)
  cosigners: Cosigner[];           // Lista de cosigners
  
  // Paths de gasto (opcionales)
  spendingPaths: SpendingPath[];
  
  // Timelocks globales (si aplican)
  globalTimelocks?: Timelock[];
  
  // Metadata adicional
  createdAt: Date;
  version: string;                 // Versión del esquema
}

export interface Cosigner {
  id: string;                      // UUID interno
  name: string;                    // "Ledger de Juan"
  xpub: string;                    // xpub/zpub/ypub/tpub
  fingerprint?: string;              // Master fingerprint (8 chars hex)
  derivationPath?: string;           // m/84'/0'/0'
  deviceType?: 'ledger' | 'trezor' | 'coldcard' | 'other' | 'software';
}

export interface SpendingPath {
  id: string;
  name: string;                    // "Primary", "Recovery", "Inheritance"
  description: string;               // Texto legible por humanos
  threshold?: number;                // Si es diferente del global
  requiredCosigners: string[];       // IDs de cosigners requeridos
  timelocks?: Timelock[];           // Timelocks específicos de este path
  isDefault?: boolean;              // Path por defecto
}

export interface Timelock {
  type: 'relative' | 'absolute';
  value: number;                   // Bloques (relative) o altura/fecha (absolute)
  humanReadable: string;           // "6 meses", "bloque 840000"
  spendingPathId?: string;         // A qué path aplica (si es específico)
}
```

### 5.2 Estado de la UI (Zustand)

```typescript
// store/policyStore.ts

interface PolicyStore {
  // Estado actual
  currentPolicy: PolicyConfig;
  isDirty: boolean;
  isGenerating: boolean;
  
  // Acciones
  setCosigners: (cosigners: Cosigner[]) => void;
  setThreshold: (threshold: number) => void;
  addTimelock: (timelock: Timelock) => void;
  removeTimelock: (id: string) => void;
  resetPolicy: () => void;
  
  // Resultados
  generatedDescriptor: string | null;
  lastValidationResult: ValidationResult | null;
}

interface ValidationResult {
  isValid: boolean;
  checksum?: string;
  error?: string;
  addresses?: string[];  // Primeras 3 direcciones derivadas
}
```

---

## 6. Diagramas de Secuencia

### 6.1 Generación de Descriptor (Detallado)

```
[UI]           [PolicyStore]    [policyToMiniscript]  [miniscriptToDesc]  [validation]
  │                  │                   │                    │                  │
  │  generate()      │                   │                    │                  │
  │─────────────────►│                   │                    │                  │
  │                  │                   │                    │                  │
  │                  │ getCurrentPolicy()│                   │                  │
  │                  │──────────┬────────│                   │                  │
  │                  │          │        │                   │                  │
  │                  │◄─────────┘        │                   │                  │
  │                  │                   │                   │                  │
  │                  │ policyToMiniscript(policy)             │                  │
  │                  │──────────────────►│                   │                  │
  │                  │                   │                   │                  │
  │                  │                   │ - validate cosigners│                  │
  │                  │                   │ - build threshold string
  │                  │                   │ - append timelocks│                  │
  │                  │                   │                   │                  │
  │                  │   miniscriptStr    │                   │                  │
  │                  │◄──────────────────│                   │                  │
  │                  │                   │                   │                  │
  │                  │ miniscriptToDescriptor(miniscript)      │                  │
  │                  │──────────────────────────────────────►│                  │
  │                  │                   │                   │                  │
  │                  │   descriptor       │                   │                  │
  │                  │◄──────────────────────────────────────│                  │
  │                  │                   │                   │                  │
  │                  │ validateDescriptor(descriptor)                           │
  │                  │────────────────────────────────────────────────────────►│
  │                  │                   │                   │                  │
  │                  │   isValid?         │                   │                  │
  │                  │◄────────────────────────────────────────────────────────│
  │                  │                   │                   │                  │
  │  descriptor +    │                   │                   │                  │
  │  validation      │                   │                   │                  │
  │◄─────────────────│                   │                   │                  │
  │                  │                   │                   │                  │
```

### 6.2 Simulación de Escenario

```
[UI]           [SimulatorStore]    [scenarioEngine]    [timelockCalculator]
  │                  │                    │                    │
  │  simulate(       │                    │                    │
  │    "lost_key",   │                    │                    │
  │    "cosigner1")  │                    │                    │
  │─────────────────►│                    │                    │
  │                  │                    │                    │
  │                  │  evaluateScenario(  │                    │
  │                  │    policy,        │                    │
  │                  │    "lost_key",    │                    │
  │                  │    "cosigner1"    │                    │
  │                  │  )                │                    │
  │                  │───────────────────►│                    │
  │                  │                    │                    │
  │                  │                    │ - verificar si     │
  │                  │                    │   threshold sigue  │
  │                  │                    │   alcanzable       │
  │                  │                    │                    │
  │                  │                    │ checkTimelocks()   │
  │                  │                    │──────────────────►│
  │                  │                    │                    │
  │                  │                    │  timelockStatus    │
  │                  │                    │◄──────────────────│
  │                  │                    │                    │
  │                  │  scenarioResult    │                    │
  │                  │◄───────────────────│                    │
  │                  │                    │                    │
  │  canStillSpend?  │                    │                    │
  │  recoveryPath?  │                    │                    │
  │  timelockStatus  │                    │                    │
  │◄─────────────────│                    │                    │
  │                  │                    │                    │
```

---

## 7. Decisiones Arquitectónicas

### ADR-006: Zustand para estado global

**Decisión:** Usar Zustand en lugar de Redux o Context API.

**Razones:**
- Menor boilerplate que Redux
- Mejor rendimiento que Context para estado frecuente
- Fácil integración con persistencia (localStorage)

### ADR-007: Sin base de datos ni backend

**Decisión:** Zero backend. Todo el estado se guarda en localStorage/IndexedDB.

**Razones:**
- Elimina necesidad de servidor
- El usuario mantiene control de sus datos
- Simplifica despliegue (pura static hosting)

**Excepción:** API endpoints para exportación (opcional, si se necesita compartir políticas)

### ADR-008: Validación en dos niveles

**Decisión:** Validación sintáctica inmediata (cliente) + validación profunda opcional (bitcoin-cli).

**Razones:**
- Feedback inmediato al usuario
- Sin dependencia obligatoria de Bitcoin Core
- Validación profunda disponible para quienes quieran certeza total

### ADR-009: Composición sobre herencia para exportadores

**Decisión:** Todos los exportadores implementan interfaz común `BaseExporter`.

```typescript
interface BaseExporter {
  format: string;
  extension: string;
  export(policy: PolicyConfig, descriptor: string): ExportResult;
}
```

**Razones:**
- Fácil añadir nuevos exportadores
- Consistencia en la API
- Tests unitarios más simples

---

## 8. Seguridad y Consideraciones

### 8.1 Lo que NUNCA hacemos

| ❌ Acción | Por qué |
|-----------|---------|
| Pedir seed phrase | Sería custodio y viola self-custody |
| Enviar xpubs a un servidor | Todo debe ser client-side |
| Almacenar llaves privadas | Fuera de scope |
| Usar HTTPS en desarrollo | Solo producción, pero siempre habilitado |

### 8.2 Buenas prácticas implementadas

| ✅ Práctica | Implementación |
|-------------|----------------|
| Sin logs de datos sensibles | Nunca console.log(xpub completo) |
| Validación de inputs | Zod en formularios |
| Sanitización de outputs | Escape de strings en PDF/HTML |
| CSP headers | Configuración en Next.js |
| Transparencia | El descriptor es visible y exportable |

---

## 9. Extensibilidad

### 9.1 Cómo añadir un nuevo tipo de Timelock

1. Extender `Timelock.type` en `types.ts`
2. Implementar lógica en `policyToMiniscript.ts`
3. Agregar UI en `TimelockConfig.tsx`
4. Actualizar `timelockCalculator.ts` para simulación

### 9.2 Cómo añadir un nuevo exportador

1. Crear `lib/export/miwallet.ts`
2. Implementar `BaseExporter` interface
3. Registrar en `lib/export/index.ts`
4. Agregar opción en `FormatSelector.tsx`

### 9.3 Cómo añadir un nuevo spending path complejo

1. Extender `SpendingPath` en `types.ts`
2. Implementar lógica en `policyToMiniscript.ts` (ej: `and()`, `or()`)
3. Agregar UI en `SpendingPathBuilder.tsx`
4. Actualizar simulador para reconocer el nuevo path

---

## 10. Diagrama de Dependencias entre Módulos

```
                    ┌─────────────────┐
                    │   types.ts      │
                    │ (PolicyConfig)  │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              ▼              ▼
    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
    │validation/  │  │  core/      │  │ simulation/ │
    │xpubValidator│  │policyTo     │  │scenario     │
    └─────────────┘  │Miniscript   │  │Engine       │
              │      └──────┬──────┘  └─────────────┘
              │             │              │
              │             ▼              │
              │      ┌─────────────┐       │
              │      │miniscriptTo │       │
              │      │Descriptor   │       │
              │      └──────┬──────┘       │
              │             │              │
              └──────────────┼──────────────┘
                            │
                            ▼
                    ┌─────────────┐
                    │  export/    │
                    │  sparrow    │
                    │  nunchuk    │
                    │  pdf        │
                    └─────────────┘
```

---

## 11. Métricas de Rendimiento (Objetivos)

| Métrica | Objetivo | Cómo se mide |
|---------|----------|--------------|
| Tiempo de generación de descriptor | < 100ms | performance.now() en policyToMiniscript |
| Tamaño del bundle (gzip) | < 200KB | next build analysis |
| Time to Interactive | < 2s | Lighthouse |
| Validación de xpub | < 10ms | Validación local, sin red |

---

## 12. Referencias y Fuentes de Inspiración

| Proyecto | Qué aporta a nuestra arquitectura |
|----------|-----------------------------------|
| Nunchuk CLI | Modelo de comandos para wallet policies |
| Sparrow | Formato de exportación y estructura de descriptores |
| Liana | Mental model "primary path + recovery" |
| @bitcoinerlab/descriptors | Derivación de direcciones |
| **lib/core/** | Implementado (2026-06-04) |

---

**Última actualización:** 2026-06-04  
**Versión:** v1.1  
**Autor:** Equipo Future Wallet / Acepta Bitcoin México