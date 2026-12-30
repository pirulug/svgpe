import fs from 'node:fs/promises';
import path from 'node:path';
import { optimize } from 'svgo';

const ROOT = process.cwd();
const ICONS_DIR = path.join(ROOT, 'icons');
const CONFIG_PATH = path.join(ROOT, 'icons.json');
const DIST_DIR = path.join(ROOT, 'dist');
const DIST_CSS = path.join(DIST_DIR, 'css');
const DIST_SVG = path.join(DIST_DIR, 'svg');
const DIST_FONTS = path.join(DIST_DIR, 'fonts');

function extractSvgParts(svgString) {
  const match = svgString.match(/^<svg([^>]*)>([\s\S]*?)<\/svg>$/i);
  if (!match) {
    return { viewBox: '0 0 512 512', contents: svgString };
  }
  const attrsStr = match[1];
  const contents = match[2].trim();
  const vbMatch = attrsStr.match(/viewBox="([^"]+)"/i);
  return {
    viewBox: vbMatch ? vbMatch[1] : '0 0 512 512',
    contents,
  };
}

function classifyVariant(slug, fileBase) {
  if (fileBase === slug) {
    return { slot: 'main', publicId: slug };
  }
  if (fileBase === `${slug}-dark`) {
    return { slot: 'mainDark', publicId: `${slug}-dark` };
  }
  if (fileBase === `${slug}-fav`) {
    return { slot: 'fav', publicId: `${slug}-fav` };
  }
  if (fileBase === `${slug}-fav-dark`) {
    return { slot: 'favDark', publicId: `${slug}-fav-dark` };
  }
  return { slot: null, publicId: fileBase };
}

function generateCss(allVariants, { prefix }) {
  const header = `/*!
 * svgpe
 * Íconos vectoriales de marcas, entidades y símbolos peruanos
 * Modo CSS: <i class="${prefix} ${prefix}-yape"></i>
 * Modo JS:  <i data-${prefix}="yape"></i> + svgpe.replace()
 */

.${prefix}:not(svg) {
  position: relative;
  display: inline-block;
  width: 1em;
  height: 1em;
  line-height: 1em;
  vertical-align: -0.125em;
  background-size: contain;
  background-position: 50%;
  background-repeat: no-repeat;
}

svg.${prefix} {
  display: inline-block;
  vertical-align: -0.125em;
}

.${prefix}-sm { font-size: 0.875em; }
.${prefix}-lg { font-size: 1.333em; }
.${prefix}-2x { font-size: 2em; }
.${prefix}-3x { font-size: 3em; }
`;

  const iconRules = allVariants
    .map(
      (item) =>
        `.${prefix}-${item.name}:not(svg) { background-image: url("../svg/${item.name}.svg"); }`
    )
    .join('\n');

  return `${header}\n/* Clases CSS */\n${iconRules}\n`;
}

function buildRuntimeBody(allVariants, { prefix }) {
  const rawMap = {};
  for (const item of allVariants) {
    rawMap[item.name] = {
      name: item.name,
      label: item.label,
      tags: item.tags,
      viewBox: item.viewBox,
      contents: item.contents,
    };
  }

  return `
const PREFIX = ${JSON.stringify(prefix)};
const DATA_ATTR = "data-" + PREFIX;
const RAW_ICONS = ${JSON.stringify(rawMap)};

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function mergeClasses(base, extra) {
  const set = new Set(
    [base, extra]
      .filter(Boolean)
      .join(" ")
      .trim()
      .split(/\\s+/)
      .filter(Boolean)
  );
  return Array.from(set).join(" ");
}

function buildAttrs(defaultAttrs, userAttrs) {
  const merged = Object.assign({}, defaultAttrs, userAttrs || {});
  if (defaultAttrs.class || (userAttrs && userAttrs.class)) {
    merged.class = mergeClasses(defaultAttrs.class, userAttrs && userAttrs.class);
  }
  return Object.entries(merged)
    .filter(([, val]) => val !== undefined && val !== null && val !== false)
    .map(([key, val]) => (val === true ? key : key + '="' + escapeAttr(val) + '"'))
    .join(" ");
}

function createIconObject(entry) {
  const defaultAttrs = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: entry.viewBox,
    width: 24,
    height: 24,
    class: PREFIX + " " + PREFIX + "-" + entry.name,
    "aria-hidden": "true",
  };

  return {
    name: entry.name,
    label: entry.label,
    tags: entry.tags,
    viewBox: entry.viewBox,
    contents: entry.contents,
    attrs: defaultAttrs,
    toSvg(attrs) {
      const attrString = buildAttrs(defaultAttrs, attrs);
      return "<svg " + attrString + ">" + entry.contents + "</svg>";
    },
  };
}

const icons = {};
for (const key of Object.keys(RAW_ICONS)) {
  icons[key] = createIconObject(RAW_ICONS[key]);
}

function getElementAttrs(element) {
  const attrs = {};
  for (const attr of Array.from(element.attributes)) {
    if (attr.name === DATA_ATTR) continue;
    attrs[attr.name] = attr.value;
  }
  return attrs;
}

function replaceElement(element, defaultAttrs) {
  const name = element.getAttribute(DATA_ATTR);
  const icon = icons[name];
  if (!icon) {
    console.warn("[svgpe] Ícono no encontrado:", name);
    return;
  }

  const elementAttrs = getElementAttrs(element);
  const mergedAttrs = Object.assign({}, defaultAttrs || {}, elementAttrs);
  if (defaultAttrs && defaultAttrs.class && elementAttrs.class) {
    mergedAttrs.class = mergeClasses(defaultAttrs.class, elementAttrs.class);
  }

  const svgString = icon.toSvg(mergedAttrs);
  const doc = new DOMParser().parseFromString(svgString, "image/svg+xml");
  const svgNode = doc.querySelector("svg");
  if (svgNode && element.parentNode) {
    element.parentNode.replaceChild(svgNode, element);
  }
}

function replace(attrs) {
  if (typeof document === "undefined") {
    throw new Error("svgpe.replace() solo funciona en un entorno de navegador.");
  }
  const elements = document.querySelectorAll("[" + DATA_ATTR + "]");
  Array.from(elements).forEach((el) => replaceElement(el, attrs));
}
`;
}

function generateUmdBundle(allVariants, options) {
  const body = buildRuntimeBody(allVariants, options);
  return `/*! svgpe — SVG runtime (UMD) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.svgpe = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
${body}
  return { icons, replace };
});
`;
}

function generateEsmBundle(allVariants, options) {
  const body = buildRuntimeBody(allVariants, options);
  return `/*! svgpe — SVG runtime (ESM) */
${body}
export { icons, replace };
export default { icons, replace };
`;
}

function generateDts(allVariants) {
  const iconNames = allVariants.map((i) => JSON.stringify(i.name)).join(' | ') || 'string';
  return `export type SvgpeIconName = ${iconNames};

export interface SvgpeIcon {
  name: SvgpeIconName;
  label: string;
  tags: string[];
  viewBox: string;
  contents: string;
  attrs: Record<string, string | number>;
  toSvg(attrs?: Record<string, string | number | boolean | undefined>): string;
}

export declare const icons: Record<SvgpeIconName, SvgpeIcon>;
export declare function replace(attrs?: Record<string, string | number | boolean | undefined>): void;

declare const svgpe: {
  icons: typeof icons;
  replace: typeof replace;
};

export default svgpe;
`;
}

async function readJsonSafe(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function hasDarkMarker(svgString) {
  return /\bdata-dark\s*=/.test(svgString) || /\bclass\s*=\s*"[^"]*\bdark\b[^"]*"/.test(svgString);
}

function optimizeSvgVariant(rawSvg, { file, prefix, publicId, applyDark }) {
  const applyColorToTree = (node, color) => {
    if (node.type !== 'element') return;
    if (node.name !== 'g') {
      if (node.attributes.fill !== 'none') {
        node.attributes.fill = color;
      } else if (node.attributes.stroke && node.attributes.stroke !== 'none') {
        node.attributes.stroke = color;
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        applyColorToTree(child, color);
      }
    }
  };

  return optimize(rawSvg, {
    path: file,
    multipass: true,
    plugins: [
      {
        name: 'handleDarkVariantMarker',
        fn: () => ({
          element: {
            enter: (node) => {
              const hasDataDark = Object.prototype.hasOwnProperty.call(
                node.attributes,
                'data-dark'
              );
              const classList = (node.attributes.class || '')
                .split(/\s+/)
                .filter(Boolean);
              const hasDarkClass = classList.includes('dark');

              if (!hasDataDark && !hasDarkClass) return;

              if (applyDark) {
                const rawVal = hasDataDark ? node.attributes['data-dark'].trim() : '';
                const targetColor =
                  rawVal && rawVal !== 'true' && rawVal !== '1' ? rawVal : '#ffffff';
                applyColorToTree(node, targetColor);
              }

              if (hasDataDark) {
                delete node.attributes['data-dark'];
              }
              if (hasDarkClass) {
                const nextClasses = classList.filter((c) => c !== 'dark');
                if (nextClasses.length > 0) {
                  node.attributes.class = nextClasses.join(' ');
                } else {
                  delete node.attributes.class;
                }
              }
            },
          },
        }),
      },
      {
        name: 'preset-default',
        params: {
          overrides: {
            removeViewBox: false,
          },
        },
      },
      { name: 'removeDimensions' },
      {
        name: 'prefixIds',
        params: {
          prefix: `${prefix}-${publicId}`,
          delim: '-',
        },
      },
    ],
  });
}

async function main() {
  const config = await readJsonSafe(CONFIG_PATH);
  const prefix = config.prefix || 'sp';

  const entries = (await fs.readdir(ICONS_DIR, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  await Promise.all([
    fs.rm(DIST_SVG, { recursive: true, force: true }),
    fs.rm(DIST_CSS, { recursive: true, force: true }),
    fs.rm(DIST_FONTS, { recursive: true, force: true }),
    fs.rm(path.join(DIST_DIR, 'pirulug-icons.js'), { force: true }),
    fs.rm(path.join(DIST_DIR, 'pirulug-icons.esm.js'), { force: true }),
  ]);
  await Promise.all([
    fs.mkdir(DIST_CSS, { recursive: true }),
    fs.mkdir(DIST_SVG, { recursive: true }),
  ]);

  const allVariants = [];
  const manifestBrands = [];

  for (const dir of entries) {
    const slug = dir.name;
    const brandDir = path.join(ICONS_DIR, slug);
    const data = await readJsonSafe(path.join(brandDir, 'data.json'));

    const svgFiles = (await fs.readdir(brandDir))
      .filter((f) => f.endsWith('.svg'))
      .sort((a, b) => a.localeCompare(b));

    if (svgFiles.length === 0) continue;

    const label = data.name || slug;
    const category = data.category || 'otros';
    const url = data.url || null;
    const tags = Array.isArray(data.tags) && data.tags.length > 0 ? data.tags : [slug];

    const variants = {
      main: null,
      mainDark: null,
      fav: null,
      favDark: null,
    };

    const autoDarkQueue = [];

    for (const file of svgFiles) {
      const fileBase = path.basename(file, '.svg');
      const { slot, publicId } = classifyVariant(slug, fileBase);
      const rawSvg = await fs.readFile(path.join(brandDir, file), 'utf8');

      const optimized = optimizeSvgVariant(rawSvg, {
        file,
        prefix,
        publicId,
        applyDark: false,
      });

      const outFile = `${publicId}.svg`;
      await fs.writeFile(path.join(DIST_SVG, outFile), optimized.data, 'utf8');

      const { viewBox, contents } = extractSvgParts(optimized.data);
      const variantRecord = {
        name: publicId,
        fileName: file,
        className: `${prefix} ${prefix}-${publicId}`,
        dataAttr: `data-${prefix}="${publicId}"`,
        svgPath: `dist/svg/${outFile}`,
        viewBox,
        svg: optimized.data,
      };

      allVariants.push({
        ...variantRecord,
        label,
        tags,
        contents,
      });

      if (slot) {
        variants[slot] = variantRecord;
        if ((slot === 'main' || slot === 'fav') && hasDarkMarker(rawSvg)) {
          autoDarkQueue.push({ slot, rawSvg, file });
        }
      }
    }

    // Autogenerar variante -dark desde data-dark / class="dark" si no existe archivo manual
    for (const item of autoDarkQueue) {
      const darkSlot = item.slot === 'main' ? 'mainDark' : 'favDark';
      if (variants[darkSlot]) continue;

      const darkPublicId = item.slot === 'main' ? `${slug}-dark` : `${slug}-fav-dark`;
      const darkFileName = `${darkPublicId}.svg`;

      const optimizedDark = optimizeSvgVariant(item.rawSvg, {
        file: darkFileName,
        prefix,
        publicId: darkPublicId,
        applyDark: true,
      });

      const outFile = `${darkPublicId}.svg`;
      await fs.writeFile(path.join(DIST_SVG, outFile), optimizedDark.data, 'utf8');

      const { viewBox, contents } = extractSvgParts(optimizedDark.data);
      const darkRecord = {
        name: darkPublicId,
        fileName: darkFileName,
        className: `${prefix} ${prefix}-${darkPublicId}`,
        dataAttr: `data-${prefix}="${darkPublicId}"`,
        svgPath: `dist/svg/${outFile}`,
        viewBox,
        svg: optimizedDark.data,
      };

      allVariants.push({
        ...darkRecord,
        label,
        tags,
        contents,
      });
      variants[darkSlot] = darkRecord;
    }

    const primary = variants.main || variants.fav || variants.mainDark || variants.favDark;
    if (!primary) continue;

    manifestBrands.push({
      name: slug,
      label,
      category,
      url,
      tags,
      variants,
    });
  }

  allVariants.sort((a, b) => a.name.localeCompare(b.name));

  const css = generateCss(allVariants, { prefix });
  const umd = generateUmdBundle(allVariants, { prefix });
  const esm = generateEsmBundle(allVariants, { prefix });
  const dts = generateDts(allVariants);

  await Promise.all([
    fs.writeFile(path.join(DIST_CSS, 'svgpe.css'), css, 'utf8'),
    fs.writeFile(path.join(DIST_DIR, 'svgpe.js'), umd, 'utf8'),
    fs.writeFile(path.join(DIST_DIR, 'svgpe.esm.js'), esm, 'utf8'),
    fs.writeFile(path.join(DIST_DIR, 'svgpe.d.ts'), dts, 'utf8'),
  ]);

  const manifest = {
    name: 'svgpe',
    prefix,
    total: manifestBrands.length,
    totalVariants: allVariants.length,
    categories: config.categories || [],
    icons: manifestBrands,
  };

  await fs.writeFile(
    path.join(DIST_DIR, 'icons-manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  console.log(
    `✓ Generadas ${manifestBrands.length} marcas (${allVariants.length} variantes SVG, JS y CSS)`
  );
}

main().catch((err) => {
  console.error('Error generando íconos:', err);
  process.exit(1);
});
