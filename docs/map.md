# 🗺️ Project Map: Future Wallet

**Gold Standard for Bitcoin Multisig Custody**  
*Policy Visualizer → Miniscript → Descriptor BIP380*

---

## 📋 Metadatos del Proyecto

| Campo | Valor |
|-------|-------|
| **Nombre del proyecto** | Future Wallet |
| **Propósito** | Implementación de referencia (Gold Standard) para el hackathon Bitcoin Self-Custody UI Challenge |
| **Organización** | Acepta Bitcoin México (repo independiente) |
| **Estado** | 🟡 En desarrollo / Planificación |
| **Fecha de inicio** | 2026-05-31 |
| **Target de demo** | Semana 4-5 (Junio 2026) |
| **Sponsor objetivo** | Bull Bitcoin |
| **Repo** | `github.com/aceptabitcoin/future-wallet` |
| **License** | MIT (open source) |

---

## 📝 Notas Relevantes del Sprint 0 (Setup)

- **Decisiones fundacionales:**
  - Repo independiente de `aceptabitcoin-org` para facilitar mantenimiento
  - Next.js 14 (App Router) por familiaridad del equipo
  - No dependemos de Nunchuk como librería, solo como inspiración arquitectónica
  - Design System: Matrix/Cyberpunk Bank (consistente con Acepta Bitcoin pero independiente)

- **Pendientes inmediatos:**
  - [x] Definir estructura de carpetas
  - [x] Crear `map.md` (este archivo)
  - [ ] Crear `design-system.md`
  - [ ] Crear `maintenance.md`
  - [ ] Crear `architecture.md`
  - [ ] Inicializar repo y subir scaffold
  - [ ] Configurar CI/CD (GitHub Actions + Vercel)

- **Riesgos identificados:**
  - Complejidad de miniscript → mitigación: empezar con casos simples (2-of-3 sin timelock)
  - Tiempo limitado → priorizar core sobre features "nice to have"

---

## 🏗️ Estructura de Carpetas (Plano de Obra)

future-wallet/
├── README.md # Visión general del proyecto
├── package.json # Dependencias
├── tsconfig.json # TypeScript strict
├── tailwind.config.ts # Design system Matrix
├── next.config.mjs # Next.js 14
├── .gitignore
├── .env.example # Variables de entorno
├── .eslintrc.json
├── .prettierrc
│
├── docs/ # 📚 DOCUMENTACIÓN COMPLETA
│ ├── README.md # Índice de documentación
│ ├── map.md # 🗺️ ESTE ARCHIVO (plano de obra)
│ ├── architecture.md # Decisiones técnicas + diagramas
│ ├── design-system.md # Estilo Matrix/Cyberpunk
│ ├── maintenance.md # Estado, roadmap, issues
│ ├── api-reference.md # Endpoints del módulo
│ ├── nunchuk-integration.md # Qué aprendimos de Nunchuk
│ ├── testing-strategy.md # Unit + integration tests
│ ├── deployment.md # Vercel / Railway / Docker
│ ├── gold-standard-checklist.md # Features completadas
│ ├── policy-model.md # Estructura de datos de políticas
│ ├── miniscript-cheatsheet.md # Referencia rápida
│ └── contributing.md # Guía para contribuir
│
├── src/
│ ├── app/
│ │ ├── layout.tsx # Root layout (Matrix theme)
│ │ ├── globals.css # Tailwind + efectos custom
│ │ ├── page.tsx # Landing page del proyecto
│ │ │
│ │ ├── builder/ # 🧬 CONSTRUCTOR DE POLÍTICAS
│ │ │ ├── page.tsx # Wizard principal
│ │ │ ├── layout.tsx
│ │ │ └── components/
│ │ │ ├── PolicyWizard.tsx
│ │ │ ├── PolicyFlowchart.tsx
│ │ │ ├── CosignerManager.tsx
│ │ │ ├── CosignerCard.tsx
│ │ │ ├── TimelockConfig.tsx
│ │ │ ├── SpendingPathBuilder.tsx
│ │ │ ├── SimulationPane.tsx
│ │ │ └── DescriptorPreview.tsx
│ │ │
│ │ ├── simulator/ # 🎮 SIMULADOR DEDICADO
│ │ │ ├── page.tsx
│ │ │ └── components/
│ │ │ ├── LossScenarioSelector.tsx
│ │ │ ├── TimelineVisualizer.tsx
│ │ │ ├── RecoveryFlowDemo.tsx
│ │ │ └── SimulatorResults.tsx
│ │ │
│ │ ├── export/ # 📤 EXPORTACIÓN
│ │ │ ├── page.tsx
│ │ │ └── components/
│ │ │ ├── FormatSelector.tsx
│ │ │ ├── QRCard.tsx
│ │ │ ├── BackupPDFGenerator.tsx
│ │ │ └── ExportSuccess.tsx
│ │ │
│ │ ├── verify/ # ✅ VERIFICACIÓN
│ │ │ ├── page.tsx
│ │ │ └── components/
│ │ │ ├── DescriptorValidator.tsx
│ │ │ ├── AddressDerivationTester.tsx
│ │ │ └── BitcoinCliChecker.tsx
│ │ │
│ │ ├── learn/ # 📖 MODO EDUCATIVO
│ │ │ ├── page.tsx
│ │ │ └── components/
│ │ │ ├── Glossary.tsx
│ │ │ ├── InteractiveTutorial.tsx
│ │ │ ├── ConceptCard.tsx
│ │ │ └── VideoEmbed.tsx
│ │ │
│ │ └── api/ # 🔌 API
│ │ └── custody/
│ │ ├── route.ts # POST /api/custody/generate
│ │ ├── validate/route.ts # POST /api/custody/validate
│ │ └── simulate/route.ts # POST /api/custody/simulate
│
│ ├── components/
│ │ ├── layout/ # Componentes estructurales
│ │ │ ├── Navbar.tsx
│ │ │ ├── Footer.tsx
│ │ │ ├── Container.tsx
│ │ │ └── PageHeader.tsx
│ │ │
│ │ ├── ui/ # UI primitivos (shadcn style)
│ │ │ ├── Button.tsx
│ │ │ ├── Card.tsx
│ │ │ ├── Input.tsx
│ │ │ ├── Dialog.tsx
│ │ │ ├── Tabs.tsx
│ │ │ ├── Stepper.tsx
│ │ │ ├── Slider.tsx
│ │ │ ├── Badge.tsx
│ │ │ ├── MatrixRain.tsx
│ │ │ ├── ArcadeButton.tsx
│ │ │ └── Logo.tsx
│ │ │
│ │ ├── custody/ # Componentes específicos de custodia
│ │ │ ├── PolicyGraph.tsx # React Flow
│ │ │ ├── XpubImportDropzone.tsx
│ │ │ ├── XpubInput.tsx
│ │ │ ├── TimelockBadge.tsx
│ │ │ ├── FingerprintDisplay.tsx
│ │ │ ├── DescriptorDisplay.tsx
│ │ │ ├── StatusMatrix.tsx
│ │ │ └── RecoveryPathCard.tsx
│ │ │
│ │ └── forms/
│ │ ├── CosignerForm.tsx
│ │ ├── TimelockForm.tsx
│ │ └── PolicySummary.tsx
│ │
│ ├── lib/
│ │ ├── index.ts # Punto de entrada unificado
│ │ │
│ │ ├── core/ # 🧠 EL CEREBRO
│ │ │ ├── types.ts # PolicyConfig, Cosigner, Timelock
│ │ │ ├── policyToMiniscript.ts # ⚠️ IMPLEMENTACIÓN PROPIA
│ │ │ ├── miniscriptToDescriptor.ts
│ │ │ ├── descriptorHelpers.ts
│ │ │ ├── constants.ts
│ │ │ └── index.ts
│ │ │
│ │ ├── validation/ # ✅ VALIDACIÓN
│ │ │ ├── xpubValidator.ts
│ │ │ ├── descriptorValidator.ts
│ │ │ ├── fingerprintExtractor.ts
│ │ │ ├── derivationPathParser.ts
│ │ │ └── index.ts
│ │ │
│ │ ├── simulation/ # 🎮 SIMULADOR
│ │ │ ├── scenarioEngine.ts
│ │ │ ├── timelockCalculator.ts
│ │ │ ├── recoveryTester.ts
│ │ │ └── index.ts
│ │ │
│ │ ├── export/ # 📤 EXPORTADORES
│ │ │ ├── baseExporter.ts
│ │ │ ├── sparrow.ts
│ │ │ ├── specter.ts
│ │ │ ├── liana.ts
│ │ │ ├── nunchuk.ts
│ │ │ ├── pdfGenerator.ts
│ │ │ └── index.ts
│ │ │
│ │ ├── nunchuk/ # 🔌 REFERENCIA
│ │ │ ├── types.ts
│ │ │ ├── policyMapper.ts
│ │ │ ├── cliInspiration.md
│ │ │ └── index.ts
│ │ │
│ │ ├── bitcoin/ # ⛓️ UTILIDADES BITCOIN
│ │ │ ├── client.ts
│ │ │ ├── addressDerivation.ts
│ │ │ ├── network.ts
│ │ │ └── index.ts
│ │ │
│ │ └── utils/
│ │ ├── cn.ts
│ │ ├── qrGenerator.ts
│ │ ├── fileHelpers.ts
│ │ ├── localStorage.ts
│ │ └── index.ts
│ │
│ ├── hooks/
│ │ ├── usePolicyBuilder.ts
│ │ ├── useDescriptorGenerator.ts
│ │ ├── useSimulator.ts
│ │ ├── useLocalStorage.ts
│ │ ├── useMediaQuery.ts
│ │ └── useCopyToClipboard.ts
│ │
│ ├── types/
│ │ ├── custody.ts
│ │ ├── api.ts
│ │ └── index.ts
│ │
│ └── styles/
│ ├── matrix.css
│ └── print.css
│
├── public/
│ ├── fonts/
│ ├── images/
│ │ ├── logo.svg
│ │ ├── hero-bg.png
│ │ └── sponsors/
│ ├── samples/
│ │ ├── sample-xpubs.json
│ │ ├── valid-descriptors.json
│ │ └── nunchuk-cli-examples.txt
│ └── docs/ # PDFs generados
│
├── scripts/
│ ├── validate-descriptor.ts
│ ├── generate-test-xpubs.sh
│ ├── benchmark-policy-to-miniscript.ts
│ ├── nunchuk-cli-sync.js
│ │ └── setup-bitcoin-testnet.sh
│
├── tests/
│ ├── unit/
│ │ ├── core/
│ │ │ ├── policyToMiniscript.test.ts
│ │ │ └── miniscriptToDescriptor.test.ts
│ │ ├── validation/
│ │ │ ├── xpubValidator.test.ts
│ │ │ └── descriptorValidator.test.ts
│ │ ├── simulation/
│ │ │ ├── timelockCalculator.test.ts
│ │ │ └── scenarioEngine.test.ts
│ │ └── export/
│ │ ├── sparrow.test.ts
│ │ └── nunchuk.test.ts
│ ├── integration/
│ │ ├── descriptorGeneration.test.ts
│ │ ├── bitcoinCliValidation.test.ts
│ │ └── apiRoutes.test.ts
│ ├── fixtures/
│ │ ├── valid-xpubs.json
│ │ ├── expected-descriptors.json
│ │ ├── nunchuk-policies.json
│ │ │ └── sample-policies.json
│ └── setup.ts
│
└── .github/
├── workflows/
│ ├── ci.yml
│ └── deploy.yml
└── PULL_REQUEST_TEMPLATE.md

---

## 🧩 Módulos por Prioridad (Sprint Planning)

| Prioridad | Módulo | Carpetas clave | Dependencias | Estado |
|-----------|--------|----------------|--------------|--------|
| **P0** | Core types + Policy → Miniscript | `lib/core/` | ninguna | ⚪ Pendiente |
| **P0** | Xpub validation + import | `lib/validation/`, `components/custody/XpubInput.tsx` | `lib/core/types` | ⚪ Pendiente |
| **P1** | Builder UI (wizard básico) | `app/builder/`, `components/forms/` | P0 | ⚪ Pendiente |
| **P1** | Descriptor generation + display | `lib/core/miniscriptToDescriptor.ts`, `components/custody/DescriptorDisplay.tsx` | P0 | ⚪ Pendiente |
| **P2** | Timelocks (relative + absolute) | `lib/core/policyToMiniscript.ts` (extender), `components/custody/TimelockConfig.tsx` | P0 | ⚪ Pendiente |
| **P2** | Simulador "qué pasa si" | `lib/simulation/`, `app/simulator/` | P0, P2 | ⚪ Pendiente |
| **P3** | Exportadores multi-formato | `lib/export/` | P0 | ⚪ Pendiente |
| **P3** | Backup PDF con QR | `lib/export/pdfGenerator.ts` | P3 | ⚪ Pendiente |
| **P4** | Visualización como grafo | `components/custody/PolicyGraph.tsx` | P1 | ⚪ Pendiente |
| **P4** | Modo educativo | `app/learn/` | ninguno | ⚪ Pendiente |
| **P5** | API REST | `app/api/custody/` | P0 | ⚪ Pendiente |

---

## 🔗 Dependencias Externas (Referencia, no integración directa)

| Proyecto | Qué aporta | Cómo lo usamos |
|----------|-----------|----------------|
| **Nunchuk** | Arquitectura de CLI + modelo de políticas | Inspiración para `lib/nunchuk/policyMapper.ts` |
| **Sparrow** | Formato de exportación de wallets | Implementamos `lib/export/sparrow.ts` |
| **Liana** | Mental model "primary path + recovery" | Inspiración para UI visual |
| **@bitcoinerlab/descriptors** | Derivación de direcciones | `lib/bitcoin/addressDerivation.ts` |

---

## 📅 Roadmap por Sprint

### Sprint 0 (Setup) - Semana 1 actual
- [x] Definir estructura de carpetas
- [x] Crear `map.md` (este archivo)
- [ ] Crear `design-system.md`
- [ ] Crear `maintenance.md`
- [ ] Crear `architecture.md`
- [ ] Inicializar repo y subir scaffold
- [ ] Configurar CI/CD

### Sprint 1 (Core Types + Policy → Miniscript) - Semana 2
- [ ] Implementar `lib/core/types.ts`
- [ ] Implementar `lib/core/policyToMiniscript.ts` (2-of-3 básico)
- [ ] Tests unitarios
- [ ] Validación con `bitcoin-cli`

### Sprint 2 (Builder UI + Descriptor Generation) - Semana 3
- [ ] Componente `XpubInput` con validación
- [ ] Wizard básico de política (threshold + cosigners)
- [ ] Display de descriptor generado
- [ ] Integración con `@bitcoinerlab/descriptors` para derivar dirección

### Sprint 3 (Timelocks + Simulador) - Semana 4
- [ ] Extender `policyToMiniscript` para `older()` y `after()`
- [ ] UI de configuración de timelocks
- [ ] Simulador básico (pérdida de llaves)
- [ ] Demostración para Bull Bitcoin

### Sprint 4 (Exportadores + Gold Polish) - Semana 5
- [ ] Exportadores (Sparrow, Specter, Nunchuk)
- [ ] Backup PDF con QR
- [ ] Visualización como grafo (React Flow)
- [ ] Landing page completa

---

## 🎯 Métricas de Éxito del Proyecto

| Métrica | Target | Cómo se mide |
|---------|--------|--------------|
| Descriptor válido | 100% | `bitcoin-cli getdescriptorinfo` |
| Usuario no técnico configura política |  | |
