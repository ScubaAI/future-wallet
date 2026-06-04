# 🕶️ Design System: "Future Matrix" (v1.0)

**Proyecto:** Future Wallet — Gold Standard Custody Multisig  
**Estética:** Cyberpunk Bank meets The Matrix  
**Filosofía:** Sovereign Infrastructure, Terminal UI, High Contrast, Educational Security

---

## 🎨 1. Paleta de Colores

El diseño se basa en un alto contraste sobre fondo negro puro, utilizando dos colores primarios para transmitir información y acción.

### Colores Base

| Rol | Color | Hex | Uso |
|-----|-------|-----|-----|
| **Fondo Principal** | Negro Puro | `#000000` | Fondo base de toda la app. No usar grises oscuros (`#111`) como fondo base; solo para tarjetas. |
| **Texto General** | Casi Blanco | `#FAFAFA` | Texto principal, párrafos, descripciones. |

### Paleta de Marca (HSL)

*(Estos valores deben estar configurados en `tailwind.config.ts` y `app/globals.css`)*

#### 1. Matrix Green (El "Código")

| Propiedad | Valor |
|-----------|-------|
| **Función** | Información técnica, datos, límites, bordes, estados del sistema, efectos "glow", validaciones exitosas |
| **Nombre CSS** | `var(--matrix)` |
| **Hex** | `#00FF41` |
| **RGB** | `0, 255, 65` |

**Uso específico en Future Wallet:**
- Textos técnicos (`text-matrix`) — descriptors, xpubs, hex, comandos
- Bordes de inputs y tarjetas (`border-matrix`) — política activa, cosigner válido
- Fondos sutiles (`bg-matrix/10`) — hover states, paneles de información técnica
- Iconos de tecnología, redes, validación
- **Descriptor válido** (badge verde matrix)
- **Checksum correcto** (indicador visual)

#### 2. Bitcoin Orange (La "Energía")

| Propiedad | Valor |
|-----------|-------|
| **Función** | Acciones principales, llamadas a la atención (CTA), dinero, valor, generación de descriptor |
| **Nombre CSS** | `var(--bitcoin)` |
| **Hex** | `#F7931A` |
| **RGB** | `247, 147, 26` |

**Uso específico en Future Wallet:**
- Botón principal "Generar descriptor" (`bg-bitcoin text-black`)
- Umbral de firmas (ej: "2 of 3" destacado en orange)
- Precios o valores (si aplica)
- Acentos en títulos destacados
- **CTA principal** en wizard de política
- **Exportar wallet** (acción de alto valor)

#### 3. Semántica de Estado

| Estado | Color | Uso en Future Wallet |
|--------|-------|----------------------|
| **Success / Válido** | Verde Matrix (`text-matrix`) | Descriptor válido, xpub correcta, checksum OK |
| **Error / Inválido** | Rojo estándar (`text-red-500`) | Descriptor inválido, xpub mal formada |
| **Warning / Atención** | Bitcoin Orange (`text-bitcoin`) | Timelock próximo a vencer, política no balanceada |
| **Neutral / Loading** | Gris verdoso (`text-gray-400`) | Estados de carga, placeholders |
| **Online / Activo** | Matrix Green + `animate-pulse` | Cosigner conectado, validación en tiempo real |

---

## ⌨️ 2. Tipografía

El sistema utiliza tres fuentes distintas para crear jerarquía semántica (Institucional vs Técnico vs Retro).

### 1. IBM Plex Serif (Institucional)

| Propiedad | Valor |
|-----------|-------|
| **Función** | Títulos principales, autoridad, seriedad, branding |
| **Clase** | `font-serif` |
| **Uso en Future Wallet** | H1, H2, nombres de secciones, títulos de política |
| **Estilo** | Títulos grandes en blanco con drop-shadow sutil si están sobre fondos complejos |

```css
/* Ejemplo de uso */
.title {
  @apply font-serif text-4xl md:text-6xl text-white tracking-tight;
}
```

### 2. Fira Code (Técnica)

| Propiedad | Valor |
|-----------|-------|
| **Función** | Datos, código, subtítulos, descripciones, "El Sistema" |
| **Clase** | `font-mono` |
| **Uso en Future Wallet** | Descriptors, xpubs, logs de validación, etiquetas de formulario, datos técnicos |
| **Estilo** | Tamaño pequeño (`text-sm` o `text-xs`), color gris claro o verde matrix para destacar términos técnicos |

```css
/* Ejemplo de uso */
.code-block {
  @apply font-mono text-xs text-gray-300 bg-black/40 p-3 rounded border border-white/10;
}
.technical-term {
  @apply font-mono text-matrix text-xs;
}
```

### 3. VT323 (Arcade/Retro)

| Propiedad | Valor |
|-----------|-------|
| **Función** | Botones especiales, metadatos, sistema operativo, estética arcade |
| **Clase** | `font-vt323` (mapeada en `tailwind.config.ts`) |
| **Uso en Future Wallet** | Componente `<ArcadeButton />`, badges de "Gold Standard", modo "Hacker" |
| **Restricción** | No usar en textos largos. Solo elementos decorativos o CTA específicos. |

```tsx
// Ejemplo de uso
<ArcadeButton className="font-vt323 text-lg">
  🚀 Generate Descriptor
</ArcadeButton>
```

## 🖼️ 3. Efectos Visuales y UI

### Glassmorphism "Bunker"

Para tarjetas y contenedores flotantes (Navbar, Modals, Paneles laterales):

```html
<div class="bg-black/80 backdrop-blur-md border border-white/10 rounded-lg">
  <!-- Contenido -->
</div>
```

Variantes:
- `bg-black/60 backdrop-blur-sm` — menos intenso
- `bg-black/90 backdrop-blur-lg` — más opaco

### Bordes y Luces (Glow)

| Tipo | Clase | Uso |
|------|-------|-----|
| Borde sutil | `border-white/10` o `border-white/20` | Default para tarjetas. Evitar `border-white` sólido. |
| Borde activo | `border-matrix/50` o `border-bitcoin/50` | Input en focus, política seleccionada |
| Glow verde | `shadow-[0_0_15px_rgba(0,255,65,0.2)]` | Elementos técnicos, descriptors |
| Glow naranja | `shadow-[0_0_20px_rgba(247,147,26,0.4)]` | Botones CTA, generación de descriptor |

### Fondos y Texturas

Rejilla (Grid):

```css
.bg-grid {
  background-image: radial-gradient(rgba(0, 255, 65, 0.15) 1px, transparent 1px);
  background-size: 50px 50px;
}
```

Ruido (Noise):

```css
.bg-noise {
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
}
```

### Animaciones

| Nombre | Clase | Efecto | Uso |
|--------|-------|--------|-----|
| blink | `animate-blink` | Parpadeo de cursor | Hero, terminal emulation |
| scanline | `animate-scanline` | Línea de escaneo | Tarjetas de descriptor |
| glow | `animate-glow` | Pulso de luz | Botones CTA, badges |
| pulse | `animate-pulse` | Latido suave | Estados de validación |

## 🧩 4. Componentes Clave (Future Wallet)

### Navbar

```tsx
<nav className="fixed top-0 w-full z-50 transition-all duration-300"
     style={{ backgroundColor: isScrolled ? 'rgba(0,0,0,0.8)' : 'transparent',
              backdropFilter: isScrolled ? 'blur(12px)' : 'none' }}>
  <div className="container mx-auto px-4 py-3 flex justify-between items-center">
    <Logo />
    <div className="hidden md:flex space-x-6 font-mono text-sm">
      <NavLink href="/builder">Builder</NavLink>
      <NavLink href="/simulator">Simulator</NavLink>
      <NavLink href="/export">Export</NavLink>
      <NavLink href="/learn">Learn</NavLink>
    </div>
  </div>
</nav>
```

Reglas:
- Logo: componente `Logo.tsx` (SVG Matrix)
- Links: `font-mono`, `text-gray-300`. Hover: `text-matrix` con subrayado animado
- Mobile: menú hamburguesa con overlay `fixed inset-0`

### Hero (Landing Page)

```tsx
<section className="min-h-[80vh] flex items-center justify-center relative">
  <MatrixRain />
  <div className="text-center z-10">
    <h1 className="font-serif text-5xl md:text-7xl text-white mb-4">
      Future<span className="text-matrix">Wallet</span>
    </h1>
    <p className="font-mono text-gray-400 max-w-2xl mx-auto mb-8">
      Configura tu custodia multisig visualmente.
      <span className="text-matrix"> Genera descriptors BIP380 válidos.</span>
    </p>
    <div className="flex gap-4 justify-center">
      <ArcadeButton variant="primary">Comenzar</ArcadeButton>
      <ArcadeButton variant="secondary">Ver demo</ArcadeButton>
    </div>
    <div className="mt-4 font-mono text-matrix text-sm animate-blink">
      _ ready to build your sovereignty
    </div>
  </div>
</section>
```

### Formularios (Configuración de Política)

Inputs:

```html
<input class="w-full bg-white/5 border border-white/20 font-mono text-sm px-3 py-2 rounded
              focus:outline-none focus:border-matrix focus:ring-1 focus:ring-matrix
              transition-all" />
```

Labels:

```html
<label class="font-mono text-[10px] text-gray-500 uppercase tracking-wider">
  Cosigner Xpub
</label>
```

Validación en vivo:

```html
<div class="font-mono text-[10px] mt-1">
  <span class="text-matrix">✓ Válido (xpub)</span>
  <!-- o -->
  <span class="text-red-500">✗ Formato inválido</span>
</div>
```

### Botones

| Variante | Clases | Uso |
|----------|--------|-----|
| ArcadeButton Primary | `bg-bitcoin text-black font-bold hover:bg-bitcoin/90 px-6 py-3 rounded` | Acción principal: "Generate Descriptor" |
| ArcadeButton Secondary | `border border-matrix/30 text-matrix hover:bg-matrix/10 px-6 py-3 rounded` | Acción secundaria: "Validate" |
| Botón Fantasma | `text-gray-400 hover:text-matrix transition` | Links, acciones menos destacadas |
| Botón Estado | `bg-matrix/20 text-matrix border border-matrix/50 px-3 py-1 rounded text-xs` | Badges, estados de validación |

### Componentes Específicos de Custodia

#### PolicyGraph (React Flow)
Visualización de política como grafo interactivo:
- Nodos: cosigners, timelocks, spending paths
- Aristas: relaciones entre condiciones
- Colores: Matrix green para técnico, Bitcoin orange para umbrales

#### DescriptorDisplay

```tsx
<div class="border border-matrix/30 rounded overflow-hidden bg-black/40">
  <div class="bg-matrix/10 px-3 py-2 border-b border-matrix/30 flex justify-between">
    <span class="font-mono text-[10px] text-matrix uppercase">Descriptor BIP380</span>
    <button class="font-mono text-[10px] text-gray-400 hover:text-matrix">📋 Copiar</button>
  </div>
  <pre class="font-mono text-[11px] p-3 overflow-x-auto whitespace-pre-wrap break-all">
    {descriptor}
  </pre>
</div>
```

#### Timelock Badges

```tsx
<div class="inline-flex items-center gap-1 px-2 py-1 rounded bg-bitcoin/10 border border-bitcoin/30">
  <ClockIcon className="w-3 h-3 text-bitcoin" />
  <span className="font-mono text-[10px] text-bitcoin">6 months relative</span>
</div>
```

---

## 🚀 5. Reglas de Implementación para IA / Desarrolladores

### Colores
- Si necesitas un color "cian" o "azul técnico": NO LO USES. Cámbialo por `text-matrix` o `border-matrix`.
- Si necesitas resaltar una acción: Usa Bitcoin Orange (`bg-bitcoin text-black`).
- Si necesitas datos técnicos (descriptors, xpubs, hashes): Usa Matrix Green (`text-matrix`).

### Imágenes
- Evita fotos en color natural. Aplica filtros: `grayscale group-hover:grayscale-0`.
- Si usas overlays, usa gradientes de negro a transparente para asegurar legibilidad del texto blanco.

### Espaciado y Layout
- Usar sistema de Tailwind: `p-4`, `m-2`, `gap-6`, etc.
- Contenedor principal: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Grid base: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`

### Estados de Carga y Error

```tsx
{isLoading && (
  <div class="flex items-center justify-center p-8">
    <div class="animate-spin rounded-full h-8 w-8 border-2 border-matrix border-t-transparent" />
  </div>
)}

{error && (
  <div class="bg-red-500/10 border border-red-500 rounded p-3 text-red-500 font-mono text-sm">
    ⚠️ {error}
  </div>
)}
```

### Responsividad

| Breakpoint | Clase | Comportamiento |
|------------|-------|----------------|
| Móvil | default | Stack vertical, menú hamburguesa |
| Tablet | md: | Grid 2 columnas, navbar horizontal |
| Desktop | lg: | Grid 3-4 columnas, layout expandido |

Fuentes en móvil: Serif escala bien (`text-4xl` → `text-6xl` en desktop)

## 📦 6. Dependencias Clave

| Tipo | Librería | Uso |
|------|----------|-----|
| Styling | Tailwind CSS | Framework de estilos |
| Icons | Lucide React | Iconografía consistente |
| Fonts | Google Fonts | IBM Plex Serif, Fira Code, VT323 |
| Animations | Tailwind + keyframes custom | Scanline, blink, glow |
| Components | shadcn/ui (adaptado) | Base para modales, diálogos, etc. |

### Fuentes en `app/layout.tsx`

```tsx
import { IBM_Plex_Serif, Fira_Code, VT323 } from 'next/font/google';

const ibmPlexSerif = IBM_Plex_Serif({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--font-serif' });
const firaCode = Fira_Code({ weight: ['300', '400', '500', '600', '700'], subsets: ['latin'], variable: '--font-mono' });
const vt323 = VT323({ weight: ['400'], subsets: ['latin'], variable: '--font-vt323' });
```

### Tailwind Config (extracto)

```ts
theme: {
  extend: {
    colors: { matrix: '#00FF41', bitcoin: '#F7931A' },
    fontFamily: {
      mono: ['var(--font-mono)', 'Courier New', 'monospace'],
      serif: ['var(--font-serif)', 'Georgia', 'serif'],
      vt323: ['var(--font-vt323)', 'monospace'],
    },
    animation: {
      blink: 'blink 1s step-end infinite',
      scanline: 'scanline 8s linear infinite',
      glow: 'glow 2s ease-in-out infinite',
    },
  },
}
```

## 🎯 7. Accesibilidad (a11y)

### Contraste
- Texto sobre fondo negro: asegurar ratio ≥ 7:1 para WCAG AAA
- Matrix green (`#00FF41`) sobre negro: ✅ 15.4:1
- Bitcoin orange (`#F7931A`) sobre negro: ✅ 8.2:1

### Focus

```css
*:focus-visible {
  outline: 2px solid #00FF41;
  outline-offset: 2px;
}
```

### ARIA
- Botones: `aria-label` descriptivo
- Inputs: `aria-describedby` para mensajes de error
- Tabs: `role="tablist"`, `role="tab"`, `role="tabpanel"`

## 📝 8. Glosario Visual (Para UI de Custodia)

| Elemento | Representación visual |
|----------|-----------------------|
| Cosigner válido | Badge verde matrix con check |
| Cosigner inválido | Badge rojo con ✗ |
| Umbral (ej: 2-of-3) | Bitcoin orange destacado |
| Timelock activo | Badge naranja con ícono de reloj |
| Descriptor generado | Recuadro con fondo negro, borde matrix, fuente mono |
| Checksum correcto | Check verde matrix |
| Política configurada | Grafo con nodos verdes (cosigners) y naranjas (umbrales) |

Última actualización: `2026-05-31`  
Versión: `v1.0` — Future Wallet (Gold Standard Custody)  
Basado en: Acepta Bitcoin México Design System v2.0 "Bitcoin Matrix"

