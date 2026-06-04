# 🔧 Maintenance: Future Wallet

**Gold Standard for Bitcoin Multisig Custody**  
*Policy Visualizer → Miniscript → Descriptor BIP380*

---

## 📋 Estado General

| Área | Estado | Notas |
|------|--------|-------|
| **Build (npm run build)** | ⚪ No aplica aún | Proyecto en fase de scaffolding |
| **Tipado (TypeScript strict)** | 🟢 Completado | Todos los archivos compilan sin errores |
| **Linting** | ⚪ Pendiente | ESLint configurado |
| **Tests** | 🟡 En progreso | Vitest configurado, 4 archivos de test escritos |
| **Despliegue** | ⚪ Pendiente | Sin conexión a Vercel aún |
| **Documentación** | 🟢 Completado | `map.md` ✓, `design-system.md` ✓, `maintenance.md` ✓, `architecture.md` ✓ |

---

## 📅 Timeline del Proyecto

| Fase | Fechas | Objetivo | Estado |
|------|--------|----------|--------|
| **Sprint 0: Setup** | 2026-05-31 → 2026-06-02 | Scaffolding, documentación, CI/CD | 🟢 Completado |
| **Sprint 1: Core Types** | 2026-06-03 → 2026-06-09 | `lib/core/types.ts` + `policyToMiniscript.ts` (básico) | 🟢 Parcial - Core completado |
| **Sprint 2: Builder UI** | 2026-06-10 → 2026-06-16 | Wizard de política + inputs de xpubs | ⚪ Pendiente |
| **Sprint 3: Timelocks** | 2026-06-17 → 2026-06-23 | Soporte `older()`/`after()` + simulador básico | ⚪ Pendiente |
| **Sprint 4: Export + Gold** | 2026-06-24 → 2026-06-30 | Exportadores multi-formato, PDF, grafo | ⚪ Pendiente |
| **Demo a Bull Bitcoin** | Semana 1 Julio 2026 | Presentación ejecutiva + demo técnica | ⚪ Pendiente |

---

## 🐛 Issues Conocidos

### Abiertos

| ID | Prioridad | Descripción | Responsable | Estado |
|----|-----------|-------------|-------------|--------|
| `ISSUE-001` | 🔴 Alta | Repositorio aún no creado en GitHub | @dev | ⚪ Abierto |
| `ISSUE-002` | 🟡 Media | Definir política de contribución (si se abre al público) | @dev | ⚪ Abierto |
| `ISSUE-003` | 🟢 Baja | Decidir si incluimos modo offline (PWA) vs solo web | @dev | ⚪ Abierto |

### Resueltos

| ID | Fecha | Descripción | Solución |
|----|-------|-------------|----------|
| ISSUE-004 | 2026-06-04 | Implementar tipos base y generador miniscript | `lib/core/types.ts`, `lib/core/policyToMiniscript.ts`, `lib/core/miniscriptToDescriptor.ts` |

---

## 📦 Archivos Agregados (2026-06-04)

### lib/core/
| Archivo | Descripción | Líneas |
|---------|-------------|--------|
| `types.ts` | Modelos de datos central (PolicyConfig, Cosigner, SpendingPath, Timelock) | 475 |
| `policyToMiniscript.ts` | Generador miniscript (implementación propia, corazón del proyecto) | ~250 |
| `miniscriptToDescriptor.ts` | Wrapper BIP380 con checksums y parsing | ~80 |
| `index.ts` | Punto de entrada del módulo core | 20 |

### lib/validation/
| Archivo | Descripción | Líneas |
|---------|-------------|--------|
| `xpubValidator.ts` | Validación de xpubs, fingerprints, derivation paths | ~230 |
| `descriptorValidator.ts` | Validación híbrida (local + bitcoin-cli) | ~445 |
| `index.ts` | Punto de entrada del módulo de validación | 9 |

### Tests
| Archivo | Descripción | Tests |
|---------|-------------|-------|
| `types.test.ts` | Tests de type guards y utilidades | 3 |
| `policyToMiniscript.test.ts` | Tests del generador miniscript | 5 |
| `xpubValidator.test.ts` | Tests de validación de xpubs | 7 |
| `descriptorValidator.test.ts` | Tests de validación de descriptors | 6 |

### Config
| Archivo | Descripción |
|---------|-------------|
| `vitest.config.ts` | Configuración de Vitest para testing |
| `.env.example` | Variables de entorno para desarrollo |

---

## 🧠 Decisiones Técnicas Registradas

### ADR-001: Next.js como framework principal

**Fecha:** 2026-05-31  
**Contexto:** Necesitamos una aplicación web rápida de desarrollar, con buena experiencia de desarrollo y capacidad de despliegue sencillo.

**Decisión:** Usar Next.js 14 con App Router.

**Consecuencias:**
- ✅ Ventaja: Familiaridad del equipo (ya lo usamos en Acepta Bitcoin)
- ✅ Ventaja: Despliegue simple en Vercel
- ✅ Ventaja: SSR/SSG para páginas estáticas (landing, learn)
- ⚠️ Desventaja: Para modo offline nativo, tocaría PWA (no desktop nativo)
- ⚠️ Desventaja: Para conexión con hardware wallets vía USB, más complejo (WebUSB)

**Alternativas descartadas:**
- Tauri: Mayor curva de aprendizaje, más tiempo de desarrollo
- Vite + React: Sin SSR, más boilerplate para routing

---

### ADR-002: Repo independiente de Acepta Bitcoin

**Fecha:** 2026-05-31  
**Contexto:** Inicialmente se consideró agregar el módulo dentro de `aceptabitcoin-org`.

**Decisión:** Repo separado `future-wallet`.

**Consecuencias:**
- ✅ Ventaja: Mantenimiento independiente, sin afectar sitio principal
- ✅ Ventaja: CI/CD separado, deployment autónomo
- ✅ Ventaja: Posibilidad de open source sin exponer lógica de aceptabitcoin.org
- ⚠️ Desventaja: No reutiliza componentes existentes (habrá que recrear algunos)
- ⚠️ Desventaja: Design system hay que adaptarlo manualmente

---

### ADR-003: Inspiración arquitectónica de Nunchuk (sin dependencia directa)

**Fecha:** 2026-05-31  
**Contexto:** Nunchuk tiene años de experiencia en multisig y su CLI es muy completa.

**Decisión:** Estudiar su CLI y modelo de políticas para inspirar nuestra API y estructura, pero **sin** tomar código ni depender de sus servicios.

**Consecuencias:**
- ✅ Ventaja: Aprendemos de una solución probada en producción
- ✅ Ventaja: Podemos diseñar formatos de export compatibles con Nunchuk
- ⚠️ Desventaja: Riesgo de "inspiración excesiva" → debemos documentar claramente qué es nuestro
- ⚠️ Desventaja: Tiempo de análisis (2-3 días para entender su CLI)

**Referencia oficial:** `https://github.com/nunchuk-io`

---

### ADR-004: Policy → Miniscript implementación 100% propia

**Fecha:** 2026-05-31  
**Contexto:** El corazón del reto es convertir configuración visual en miniscript.

**Decisión:** Implementar nuestro propio traductor `PolicyConfig → Miniscript`. No usar librerías que lo hagan por nosotros.

**Consecuencias:**
- ✅ Ventaja: Total control sobre la lógica y extensibilidad
- ✅ Ventaja: Demuestra capacidad técnica (core del gold standard)
- ✅ Ventaja: Podemos optimizar para casos de uso específicos (recovery paths, decaying multisig)
- ⚠️ Desventaja: Mayor complejidad y riesgo de errores
- ⚠️ Desventaja: Necesitamos tests extensivos

**Lo que SÍ usamos:**
- `@bitcoinerlab/descriptors` para derivar direcciones (una vez generado el descriptor)
- `bitcoin-cli` para validación final

**Lo que NO usamos:**
- Nada que genere miniscript automáticamente desde una política de alto nivel

---

### ADR-005: Design System basado en "Bitcoin Matrix" de Acepta Bitcoin

**Fecha:** 2026-05-31  
**Contexto:** El sitio de Acepta Bitcoin ya tiene una identidad visual sólida y reconocible.

**Decisión:** Adaptar el mismo design system (colores, tipografía, efectos) para Future Wallet.

**Consecuencias:**
- ✅ Ventaja: Coherencia de marca entre proyectos
- ✅ Ventaja: Ahorra tiempo de diseño
- ✅ Ventaja: Los usuarios de Acepta Bitcoin reconocerán la estética
- ⚠️ Desventaja: Futuros forks o contribuciones externas pueden no seguir el estándar

**Adaptaciones específicas:**
- Se agrega énfasis en elementos educativos (glosario, tooltips)
- Se añaden componentes visuales para simulación de escenarios
- El verde matrix se usa más intensamente para todo lo técnico (descriptors, xpubs)

---

## 📁 Estructura de Carpetas (Confirmada)

Ver `docs/map.md` para el plano completo.

**Nota:** La estructura se mantiene estable durante el Sprint 0. Cualquier cambio requerirá actualizar `map.md` y este archivo.

---

## 🔧 Configuración Técnica

### Variables de Entorno (`.env.example`)

```bash
# Network (testnet por defecto para desarrollo)
NEXT_PUBLIC_BITCOIN_NETWORK=testnet

# Opcional: para validación con bitcoin-cli (desarrollo local)
BITCOIN_CLI_PATH=/usr/local/bin/bitcoin-cli
BITCOIN_RPC_URL=http://localhost:18332
BITCOIN_RPC_USER=bitcoin
BITCOIN_RPC_PASS=password

# Para generación de PDF backups (opcional)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

**Última actualización:** 2026-06-04