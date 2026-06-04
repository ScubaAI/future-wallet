# lib/ - Future Wallet Core Library

**Gold Standard for Bitcoin Multisig Custody**

Esta carpeta contiene la biblioteca principal de Future Wallet, organizada en módulos:

## Estructura

```
lib/
├── index.ts              # Punto de entrada principal
├── core/
│   ├── index.ts          # Exporta tipos y generación
│   ├── types.ts          # Modelos de datos (PolicyConfig, Cosigner, Timelock, etc.)
│   ├── policyToMiniscript.ts  # Generador miniscript (implementación propia)
│   └── miniscriptToDescriptor.ts # Wrapper BIP380
└── validation/
    ├── index.ts          # Exporta validadores
    ├── xpubValidator.ts  # Validación de xpubs
    └── descriptorValidator.ts  # Validación de descriptors
```

## Uso rápido

```typescript
import {
  policyToMiniscript,
  miniscriptToDescriptor,
  validateDescriptor,
  isValidXpub,
} from '@/lib';

// Generar descriptor desde una política
const miniscript = policyToMiniscript(policy);
const descriptor = miniscriptToDescriptor(miniscript.miniscript, keyMapping);

// Validar un descriptor
const validation = await validateDescriptor(descriptor.descriptorWithChecksum);
```

## Próximos módulos

- `simulation/` - Simulador de escenarios "qué pasa si..."
- `export/` - Exportadores (Sparrow, Specter, Liana, Nunchuk, PDF)
- `bitcoin/` - Integración con bitcoin-cli para validación profunda