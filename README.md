# svgpe

Librería de íconos vectoriales peruanos con sus colores oficiales y degradados (Yape, Plin, SUNAT, BCP, Interbank, RENIEC, ministerios, municipalidades y más). Soporta **ambos modos de uso**:

- **Modo JavaScript (`replace()`)**: `<i data-sp="yape"></i>` + `svgpe.replace()`
- **Modo solo CSS**: `<i class="sp sp-yape"></i>`

## Instalación

```bash
npm install @pirulug/svgpe
# o
pnpm add @pirulug/svgpe
```

También disponible vía CDN (jsDelivr):

```html
<!-- JS -->
<script src="https://cdn.jsdelivr.net/npm/@pirulug/svgpe/dist/svgpe.js"></script>
<!-- CSS -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@pirulug/svgpe/dist/css/svgpe.css" />
```

## Uso rápido

### Opción 1: Modo JavaScript (`replace()`)

```html
<!doctype html>
<html lang="es">
  <body>
    <i data-sp="yape"></i>
    <i data-sp="yape" width="40" height="40" class="mi-clase"></i>

    <script src="https://cdn.jsdelivr.net/npm/@pirulug/svgpe/dist/svgpe.js"></script>
    <script>
      svgpe.replace();
    </script>
  </body>
</html>
```

También puedes usar la API programática (ESM o global):

```js
import svgpe from '@pirulug/svgpe';

const svg = svgpe.icons.yape.toSvg({ width: 32, height: 32 });
```

### Opción 2: Modo solo CSS

Importa el CSS desde tu bundler (`import '@pirulug/svgpe/css';`) o inclúyelo directamente:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@pirulug/svgpe/dist/css/svgpe.css" />

<i class="sp sp-yape"></i>
<span class="sp sp-yape sp-2x"></span>
<i class="sp sp-yape" style="font-size: 48px"></i>
```

Ambos modos pueden convivir en la misma página sin conflictos.

## Cómo agregar nuevos íconos

Cada marca vive en su propia carpeta dentro de `icons/<slug>/` con su `data.json` y sus variantes SVG:

```text
icons/
  gobpe/
    data.json
    gobpe.svg             # logo principal (por defecto) -> data-sp="gobpe" / .sp-gobpe
    gobpe-dark.svg        # opcional (para fondo oscuro) -> data-sp="gobpe-dark" / .sp-gobpe-dark
    gobpe-fav.svg         # opcional (isotipo / favicon) -> data-sp="gobpe-fav" / .sp-gobpe-fav
    gobpe-fav-dark.svg    # opcional -> data-sp="gobpe-fav-dark" / .sp-gobpe-fav-dark
```

Ejemplo de `data.json`:

```json
{
  "name": "Gob.pe",
  "category": "estado",
  "url": "https://www.gob.pe",
  "tags": ["gob.pe", "gobierno", "estado", "peru"]
}
```

Luego ejecuta:

```bash
pnpm build:icons
```

## Guía para crear íconos en CorelDRAW

### Medidas del documento (Lienzo en `96 ppp`)

#### Logo principal (`<slug>.svg` y `<slug>-dark.svg`)

Usa un lienzo horizontal si el logo incluye texto (o cuadrado `512 × 512 px` si la marca es cuadrada como Yape/Plin):

- **Logo horizontal** (ej. *Gob.pe*, *SUNAT*, *Banco de la Nación*):
  - **Página:** `512 × 160 px`
  - **Margen de seguridad (padding):** `16 px` por lado
  - **Área activa:** `480 × 128 px` (centrado con `P`)
- **Logo compacto / alto** (ej. ícono + texto en bloque):
  - **Página:** `512 × 256 px` (`2:1`)
  - **Margen de seguridad (padding):** `16 px` por lado
  - **Área activa:** `480 × 224 px` (centrado con `P`)

#### Fav / Isotipo (`<slug>-fav.svg` y `<slug>-fav-dark.svg`)

- **Página:** `512 × 512 px` (cuadrado `1:1`)
- **Margen de seguridad (padding):** `32 px` por lado
- **Área activa:** `448 × 448 px` (centrado en la página con la tecla `P`)

### Reglas antes de exportar

1. **Colores y degradados:** usa los colores oficiales y degradados de la marca (se preservan intactos).
2. **Variante oscura (`-dark`) sin duplicar archivos:** agrega `data-dark="#ffffff"` (o `class="dark"`) solo en el `<path>` o `<g>` que debe cambiar de color en fondo oscuro; `build-icons.mjs` genera automáticamente la versión `-dark` en `dist/`. Si la marca necesita un diseño completamente distinto en oscuro, puedes crear manualmente el archivo `<slug>-dark.svg` o `<slug>-fav-dark.svg` (tiene prioridad).
3. **Texto a curvas:** convierte cualquier texto a curvas (`Ctrl + Q`) para que no dependa de fuentes instaladas.
4. **Centrado:** agrupa tu diseño (`Ctrl + G`) y céntralo en la página (`P`).

### Exportación a SVG (`Archivo → Exportar → SVG`)

- **Compatibilidad:** `SVG 1.1`
- **Método de codificación:** `Unicode - UTF-8`
- **Opciones de estilo:** `Atributos de presentación`
- **Anchura / Alto:** el tamaño completo de tu página (`512 × 160 px` o `512 × 256 px` para logo horizontal; `512 × 512 px` para fav/isotipo)
- **Precisión del dibujo:** `1 : 100 unidades` con **Utilizar precisión decimal** marcado
- **Exportar texto:** `Como Curvas`
- Guarda el archivo dentro de `icons/<slug>/` (ej. `icons/gobpe/gobpe.svg`, `icons/gobpe/gobpe-fav.svg`) y ejecuta `pnpm build:icons`.

## Scripts disponibles

- `pnpm build:icons`: Optimiza los SVGs (preservando colores y degradados) y genera `dist/svgpe.js`, `dist/svgpe.esm.js`, `dist/svg/*`, `dist/css/svgpe.css` y `dist/icons-manifest.json`.
- `pnpm dev`: Compila los íconos y sirve `demo/` (sin compilar) en `http://localhost:4321/demo/`.
- `pnpm build`: Compila la librería de íconos en `dist/`.

## Contribuir

¿Quieres agregar nuevos íconos peruanos? Revisa la guía completa en [CONTRIBUTING.md](./CONTRIBUTING.md) y las listas de pendientes en [ICONS.md](./ICONS.md) y [MUNICIPALIDADES.md](./MUNICIPALIDADES.md).

Repositorio oficial: https://github.com/pirulug/svgpe

## Licencia

Distribuido bajo la licencia [MIT](./LICENSE).
