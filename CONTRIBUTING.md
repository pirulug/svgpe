# Guía de Contribución — svgpe

¡Gracias por tu interés en contribuir a **svgpe**! Toda ayuda para sumar marcas, empresas públicas y privadas, bancos, universidades e institutos (públicos y privados), entidades estatales, ministerios, municipalidades y símbolos peruanos es bienvenida.

## ¿Qué íconos se pueden agregar?

- **Única restricción:** que la marca, empresa, institución o entidad sea **peruana** (pública o privada).
- Se aceptan **universidades e institutos** (públicos y privados), **empresas públicas y privadas**, startups, bancos, fintech, ministerios, gobiernos regionales, municipalidades, medios, transporte, retail y cultura peruana.
- **No es necesario que figure en las listas:** si el ícono que quieres aportar aún no está en [ICONS.md](./ICONS.md) ni en [MUNICIPALIDADES.md](./MUNICIPALIDADES.md), puedes agregarlo igual en tu Pull Request.

También puedes revisar los íconos sugeridos o pendientes en:

- [ICONS.md](./ICONS.md) — Empresas, bancos, fintech, ministerios, entidades del Estado y cultura peruana.
- [MUNICIPALIDADES.md](./MUNICIPALIDADES.md) — Gobiernos Regionales, Municipalidades Provinciales y Distritales del Perú.

## Estructura de una marca

Cada marca o entidad debe ir dentro de su propia carpeta en `icons/<slug>/`:

```text
icons/
  <slug>/
    data.json
    <slug>.svg           # Logo principal (obligatorio)
    <slug>-fav.svg       # Isotipo / favicon cuadrado (opcional)
    <slug>-dark.svg      # Solo si el diseño en oscuro es distinto (opcional)
    <slug>-fav-dark.svg  # Solo si el fav en oscuro es distinto (opcional)
```

### Reglas para el `<slug>`

- Todo en minúsculas, sin tildes, sin `ñ` ni espacios (usa guiones `-`).
- Ejemplos: `yape`, `sunat`, `gobpe`, `muni-lima`, `gore-cusco`.

### Formato de `data.json`

```json
{
  "name": "Nombre visible de la marca",
  "category": "estado",
  "url": "https://www.ejemplo.gob.pe",
  "tags": ["palabra1", "palabra2", "siglas"]
}
```

Categorías disponibles (definidas en [icons.json](./icons.json)):

| `category` | Descripción |
| :--- | :--- |
| `pagos` | Pagos y Fintech |
| `bancos` | Bancos y Cajas |
| `estado` | Estado, Ministerios y Gobierno |
| `municipalidades` | Gobiernos Regionales y Municipalidades |
| `educacion` | Universidades e Institutos (públicos y privados) |
| `telecom` | Telecomunicaciones |
| `retail` | Retail, Supermercados y Farmacias |
| `servicios` | Transporte, Envíos y Servicios |
| `peru` | Identidad Peruana y Cultura |

## Requisitos de los archivos SVG

1. **100% vectorial:** todo el texto debe estar convertido a curvas. No se aceptan PNG/JPG incrustados (`<image>`) dentro del SVG.
2. **Colores oficiales:** preserva los colores y degradados oficiales de la marca.
3. **Medidas recomendadas (a `96 ppp`):**
   - **Logo horizontal (`<slug>.svg`):** `512 × 160 px` (o `512 × 256 px` si es más alto), margen de `16 px`, centrado.
   - **Logo cuadrado o Fav (`<slug>.svg` / `<slug>-fav.svg`):** `512 × 512 px`, margen de `32 px`, centrado.
4. **Modo oscuro sin duplicar archivos:** si en fondo oscuro solo cambia el color de un texto o trazo (por ejemplo de negro a blanco), agrega `data-dark="#ffffff"` (o `class="dark"`) directamente en ese `<path>` o `<g>`. El generador creará automáticamente la variante `-dark` en `dist/`.
5. **Peso optimizado:** simplifica nodos innecesarios antes de exportar para mantener los SVG ligeros.

Si diseñas en CorelDRAW, consulta la sección **Guía para crear íconos en CorelDRAW** en [README.md](./README.md).

## Flujo de trabajo para tu Pull Request

1. Haz un **fork** del repositorio y crea una rama descriptiva:
   ```bash
   git checkout -b feat/icon-reniec
   ```
2. Instala las dependencias:
   ```bash
   pnpm install
   ```
3. Agrega tu carpeta en `icons/<slug>/` con sus `.svg` y `data.json`.
4. Compila los íconos:
   ```bash
   pnpm build:icons
   ```
5. Verifica tu ícono en el catálogo local:
   ```bash
   pnpm dev
   ```
   Abre `http://localhost:4321/demo/` y comprueba que se vea bien en:
   - Tema **claro** y tema **oscuro**
   - Modo **JS (`replace()`)** y modo **CSS**
   - Variante **Logo** y **Fav** (si aplica)
   - Modal de detalle y ejemplos de uso
6. Marca y tacha el ícono agregado en [ICONS.md](./ICONS.md) o [MUNICIPALIDADES.md](./MUNICIPALIDADES.md) (ej. `- [x] ~~RENIEC~~ (\`sp-reniec\`)`).
7. Haz commit y abre tu **Pull Request** con un título claro (ej. `feat(icons): agregar logo de RENIEC`) y, si es posible, una captura de cómo se ve en el demo.

## Aviso sobre marcas registradas

Todos los nombres comerciales, logotipos y marcas pertenecen a sus respectivos propietarios. Este proyecto recopila versiones vectoriales únicamente con fines de referencia y desarrollo de software.
