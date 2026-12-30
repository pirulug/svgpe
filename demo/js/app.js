let manifest = { name: 'svgpe', prefix: 'sp', total: 0, categories: [], icons: [] };
let activeView = 'all'; // 'all' | 'favorites' | categoryId
let query = '';
let sortAsc = true;
let useCssMode = false;
let currentTheme = 'light';
let selectedBrand = null;
let modalVariant = 'main';
let modalTone = 'light';
const cardVariants = new Map();
const favorites = loadFavorites();
let toastTimer;

const listEl = document.getElementById('icons-list');
const emptyEl = document.getElementById('empty-state');
const viewTitleEl = document.getElementById('view-title');
const viewCountEl = document.getElementById('view-count');
const searchInput = document.getElementById('search-input');
const categoryListEl = document.getElementById('category-list');
const navAllCount = document.getElementById('nav-all-count');
const navFavCount = document.getElementById('nav-fav-count');
const topFavBtn = document.getElementById('top-fav-btn');
const topFavCount = document.getElementById('top-fav-count');
const cssModeToggle = document.getElementById('css-mode-toggle');
const sortToggle = document.getElementById('sort-toggle');
const sortLabel = document.getElementById('sort-label');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const toastEl = document.getElementById('toast');
const brandHome = document.getElementById('brand-home');

const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const menuToggle = document.getElementById('menu-toggle');

const modalEl = document.getElementById('icon-modal');
const modalClose = document.getElementById('modal-close');
const modalName = document.getElementById('modal-name');
const modalMeta = document.getElementById('modal-meta');
const modalVariantSwitch = document.getElementById('modal-variant-switch');
const modalToneSwitch = document.getElementById('modal-tone-switch');
const modalGlyph = document.getElementById('modal-glyph');
const exH = document.getElementById('ex-h');
const exBtn = document.getElementById('ex-btn');
const exBadge = document.getElementById('ex-badge');
const codeData = document.getElementById('code-data');
const codeCss = document.getElementById('code-css');
const codeSvg = document.getElementById('code-svg');
const modalWebsite = document.getElementById('modal-website');
const downloadSvgBtn = document.getElementById('download-svg');

const usageModal = document.getElementById('usage-modal');
const usageClose = document.getElementById('usage-close');
const openUsageBtn = document.getElementById('open-usage-btn');
const sidebarUsageBtn = document.getElementById('sidebar-usage-btn');

const ACTION_ICONS = {
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  main: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="m6 16 6-12 6 12"/><path d="M8 12h8"/></svg>`,
  fav: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
};

function loadFavorites() {
  try {
    const raw = localStorage.getItem('svgpe-favorites');
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  try {
    localStorage.setItem('svgpe-favorites', JSON.stringify(Array.from(favorites)));
  } catch {
    // ignore storage errors
  }
}

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 1800);
}

async function copyText(text, label = 'Copiado al portapapeles') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    showToast('No se pudo copiar');
  }
}

function downloadSvgFile(variant) {
  const blob = new Blob([variant.svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = variant.fileName || `${variant.name}.svg`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Descargado ${variant.fileName || `${variant.name}.svg`}`);
}

function hasMain(brand) {
  return Boolean(brand.variants?.main || brand.variants?.mainDark);
}

function hasFav(brand) {
  return Boolean(brand.variants?.fav || brand.variants?.favDark);
}

function hasBothVariants(brand) {
  return hasMain(brand) && hasFav(brand);
}

function getDefaultMode(brand) {
  return hasMain(brand) ? 'main' : 'fav';
}

function hasDarkForMode(brand, mode) {
  if (mode === 'fav') {
    return Boolean(brand.variants?.favDark && brand.variants?.fav);
  }
  return Boolean(brand.variants?.mainDark && brand.variants?.main);
}

function resolveVariant(brand, mode, tone) {
  const v = brand.variants || {};
  if (mode === 'fav') {
    if (tone === 'dark') {
      return v.favDark || v.fav || v.mainDark || v.main;
    }
    return v.fav || v.favDark || v.main || v.mainDark;
  }
  if (tone === 'dark') {
    return v.mainDark || v.main || v.favDark || v.fav;
  }
  return v.main || v.mainDark || v.fav || v.favDark;
}

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function setTheme(theme, persist = true) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
  if (persist) {
    try {
      localStorage.setItem('svgpe-theme', theme);
    } catch {
      // ignore storage errors
    }
  }
  if (manifest.icons.length > 0) {
    renderIcons();
    if (modalEl.open && selectedBrand) {
      modalTone = currentTheme;
      renderModalContent();
    }
  }
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem('svgpe-theme');
  } catch {
    saved = null;
  }
  setTheme(saved || getSystemTheme(), false);

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let userSaved = null;
    try {
      userSaved = localStorage.getItem('svgpe-theme');
    } catch {
      userSaved = null;
    }
    if (!userSaved) {
      setTheme(e.matches ? 'dark' : 'light', false);
    }
  });
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
}

function getCategoryLabel(catId) {
  const found = manifest.categories.find((c) => c.id === catId);
  return found ? found.label : catId;
}

function createIconNode(variant, sizePx) {
  const el = document.createElement('i');
  if (useCssMode) {
    el.className = variant.className;
    if (sizePx) el.style.fontSize = `${sizePx}px`;
  } else {
    el.setAttribute(`data-${manifest.prefix}`, variant.name);
    if (sizePx) {
      el.setAttribute('width', String(sizePx));
      el.setAttribute('height', String(sizePx));
    }
  }
  return el;
}

function updateCounts() {
  navAllCount.textContent = String(manifest.total);
  navFavCount.textContent = String(favorites.size);
  topFavCount.textContent = String(favorites.size);
  topFavCount.classList.toggle('hidden', favorites.size === 0);
}

function renderSidebar() {
  updateCounts();

  document.querySelectorAll('.sidebar-nav .nav-item[data-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === activeView);
  });

  const countsByCat = new Map();
  for (const icon of manifest.icons) {
    countsByCat.set(icon.category, (countsByCat.get(icon.category) || 0) + 1);
  }

  categoryListEl.innerHTML = '';
  for (const cat of manifest.categories) {
    const count = countsByCat.get(cat.id) || 0;
    if (count === 0) continue;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `nav-item${activeView === cat.id ? ' active' : ''}`;
    btn.innerHTML = `<span>${cat.label}</span><span class="nav-count">${count}</span>`;
    btn.addEventListener('click', () => {
      activeView = cat.id;
      renderSidebar();
      renderIcons();
      closeSidebar();
    });
    categoryListEl.appendChild(btn);
  }
}

function getFiltered() {
  const q = query.trim().toLowerCase();
  const list = manifest.icons.filter((brand) => {
    if (activeView === 'favorites' && !favorites.has(brand.name)) return false;
    if (activeView !== 'all' && activeView !== 'favorites' && brand.category !== activeView) {
      return false;
    }
    if (!q) return true;
    return (
      brand.name.toLowerCase().includes(q) ||
      brand.label.toLowerCase().includes(q) ||
      brand.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  list.sort((a, b) =>
    sortAsc ? a.label.localeCompare(b.label) : b.label.localeCompare(a.label)
  );
  return list;
}

function renderModalContent() {
  if (!selectedBrand) return;
  const variant = resolveVariant(selectedBrand, modalVariant, modalTone);
  if (!variant) return;

  modalName.textContent = selectedBrand.label;
  modalMeta.textContent = `data-${manifest.prefix}="${variant.name}" · .${manifest.prefix}-${variant.name}`;

  if (hasBothVariants(selectedBrand)) {
    modalVariantSwitch.classList.remove('hidden');
    modalVariantSwitch.querySelectorAll('.variant-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.variant === modalVariant);
    });
  } else {
    modalVariantSwitch.classList.add('hidden');
  }

  if (hasDarkForMode(selectedBrand, modalVariant)) {
    modalToneSwitch.classList.remove('hidden');
    modalToneSwitch.querySelectorAll('.variant-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tone === modalTone);
    });
  } else {
    modalToneSwitch.classList.add('hidden');
  }

  modalGlyph.innerHTML = '';
  modalGlyph.appendChild(createIconNode(variant));

  exH.innerHTML = '';
  exH.appendChild(createIconNode(variant));
  exBtn.innerHTML = '';
  exBtn.appendChild(createIconNode(variant));
  exBadge.innerHTML = '';
  exBadge.appendChild(createIconNode(variant));

  if (!useCssMode) window.svgpe?.replace();

  codeData.textContent = `<i data-${manifest.prefix}="${variant.name}"></i>`;
  codeCss.textContent = `<i class="${variant.className}"></i>`;
  codeSvg.textContent = variant.svg;

  if (selectedBrand.url) {
    modalWebsite.href = selectedBrand.url;
    modalWebsite.classList.remove('hidden');
  } else {
    modalWebsite.classList.add('hidden');
  }
}

function openModal(brand, initialVariant) {
  selectedBrand = brand;
  const fallback = getDefaultMode(brand);
  if (initialVariant === 'fav' && hasFav(brand)) {
    modalVariant = 'fav';
  } else if (initialVariant === 'main' && hasMain(brand)) {
    modalVariant = 'main';
  } else {
    modalVariant = fallback;
  }
  modalTone = currentTheme;
  renderModalContent();
  modalEl.showModal();
}

function renderIcons() {
  const items = getFiltered();

  if (activeView === 'all') {
    viewTitleEl.textContent = 'Todos los íconos';
  } else if (activeView === 'favorites') {
    viewTitleEl.textContent = 'Favoritos';
  } else {
    viewTitleEl.textContent = getCategoryLabel(activeView);
  }
  viewCountEl.textContent = `${items.length} ${items.length === 1 ? 'marca' : 'marcas'}`;

  listEl.innerHTML = '';
  if (items.length === 0) {
    emptyEl.textContent =
      activeView === 'favorites'
        ? 'Aún no tienes íconos en favoritos. Haz clic en el corazón de cualquier tarjeta.'
        : 'No se encontraron íconos para tu búsqueda.';
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  const fragment = document.createDocumentFragment();

  for (const brand of items) {
    const savedMode = cardVariants.get(brand.name);
    const mode =
      savedMode === 'fav' && hasFav(brand)
        ? 'fav'
        : savedMode === 'main' && hasMain(brand)
          ? 'main'
          : getDefaultMode(brand);
    const variant = resolveVariant(brand, mode, currentTheme);
    if (!variant) continue;

    const li = document.createElement('li');
    li.className = 'icon-card';

    const isFav = favorites.has(brand.name);
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `card-fav-btn${isFav ? ' is-fav' : ''}`;
    favBtn.title = isFav ? 'Quitar de favoritos' : 'Agregar a favoritos';
    favBtn.setAttribute('aria-label', favBtn.title);
    favBtn.innerHTML = isFav ? ACTION_ICONS.heartFilled : ACTION_ICONS.heart;
    favBtn.addEventListener('click', () => {
      if (favorites.has(brand.name)) {
        favorites.delete(brand.name);
      } else {
        favorites.add(brand.name);
      }
      saveFavorites();
      renderSidebar();
      renderIcons();
    });

    const stage = document.createElement('button');
    stage.type = 'button';
    stage.className = 'icon-card-stage';
    stage.setAttribute('aria-label', `Ver detalles de ${brand.label}`);
    stage.appendChild(createIconNode(variant, 74));
    stage.addEventListener('click', () => openModal(brand, mode));

    const info = document.createElement('div');
    info.className = 'icon-card-info';

    const title = document.createElement('span');
    title.className = 'icon-card-title';
    title.textContent = brand.label;
    title.addEventListener('click', () => openModal(brand, mode));

    const cat = document.createElement('span');
    cat.className = 'icon-card-category';
    cat.textContent = getCategoryLabel(brand.category);

    info.append(title, cat);

    const actions = document.createElement('div');
    actions.className = 'icon-card-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'card-action-btn';
    copyBtn.title = `Copiar SVG (${mode === 'fav' ? 'Fav' : 'Logo'})`;
    copyBtn.setAttribute('aria-label', copyBtn.title);
    copyBtn.innerHTML = ACTION_ICONS.copy;
    copyBtn.addEventListener('click', () => copyText(variant.svg, `SVG de ${brand.label} copiado`));
    actions.appendChild(copyBtn);

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'card-action-btn';
    dlBtn.title = `Descargar ${variant.fileName || `${variant.name}.svg`}`;
    dlBtn.setAttribute('aria-label', dlBtn.title);
    dlBtn.innerHTML = ACTION_ICONS.download;
    dlBtn.addEventListener('click', () => downloadSvgFile(variant));
    actions.appendChild(dlBtn);

    if (brand.url) {
      const linkBtn = document.createElement('a');
      linkBtn.href = brand.url;
      linkBtn.target = '_blank';
      linkBtn.rel = 'noopener noreferrer';
      linkBtn.className = 'card-action-btn';
      linkBtn.title = `Ir al sitio web de ${brand.label}`;
      linkBtn.setAttribute('aria-label', linkBtn.title);
      linkBtn.innerHTML = ACTION_ICONS.link;
      actions.appendChild(linkBtn);
    }

    if (hasBothVariants(brand)) {
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = `card-action-btn${mode === 'fav' ? ' active' : ''}`;
      toggleBtn.title = mode === 'fav' ? 'Ver Logo' : 'Ver Fav';
      toggleBtn.setAttribute('aria-label', toggleBtn.title);
      toggleBtn.innerHTML = mode === 'fav' ? ACTION_ICONS.main : ACTION_ICONS.fav;
      toggleBtn.addEventListener('click', () => {
        cardVariants.set(brand.name, mode === 'fav' ? 'main' : 'fav');
        renderIcons();
      });
      actions.appendChild(toggleBtn);
    }

    li.append(favBtn, stage, info, actions);
    fragment.appendChild(li);
  }

  listEl.appendChild(fragment);
  if (!useCssMode) window.svgpe?.replace();
}

// Eventos de navegación
document.querySelectorAll('.sidebar-nav .nav-item[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeView = btn.dataset.view;
    renderSidebar();
    renderIcons();
    closeSidebar();
  });
});

brandHome.addEventListener('click', (e) => {
  e.preventDefault();
  activeView = 'all';
  query = '';
  searchInput.value = '';
  renderSidebar();
  renderIcons();
  closeSidebar();
});

topFavBtn.addEventListener('click', () => {
  activeView = activeView === 'favorites' ? 'all' : 'favorites';
  renderSidebar();
  renderIcons();
});

searchInput.addEventListener('input', () => {
  query = searchInput.value;
  renderIcons();
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchInput.focus();
    searchInput.select();
  }
});

sortToggle.addEventListener('click', () => {
  sortAsc = !sortAsc;
  sortLabel.textContent = sortAsc ? 'Ordenar A–Z' : 'Ordenar Z–A';
  renderIcons();
});

cssModeToggle.addEventListener('change', () => {
  useCssMode = cssModeToggle.checked;
  renderIcons();
});

themeToggle.addEventListener('click', () => {
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
  sidebarBackdrop.classList.toggle('open');
});

sidebarBackdrop.addEventListener('click', closeSidebar);

// Modales
modalClose.addEventListener('click', () => modalEl.close());
modalEl.addEventListener('click', (e) => {
  if (e.target === modalEl) modalEl.close();
});

openUsageBtn.addEventListener('click', () => usageModal.showModal());
sidebarUsageBtn.addEventListener('click', () => {
  closeSidebar();
  usageModal.showModal();
});
usageClose.addEventListener('click', () => usageModal.close());
usageModal.addEventListener('click', (e) => {
  if (e.target === usageModal) usageModal.close();
});

modalVariantSwitch.querySelectorAll('.variant-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    modalVariant = btn.dataset.variant;
    renderModalContent();
  });
});

modalToneSwitch.querySelectorAll('.variant-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    modalTone = btn.dataset.tone;
    renderModalContent();
  });
});

document.querySelectorAll('[data-copy-id]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.copyId);
    if (target) copyText(target.textContent.trim());
  });
});

downloadSvgBtn.addEventListener('click', () => {
  if (!selectedBrand) return;
  const variant = resolveVariant(selectedBrand, modalVariant, modalTone);
  if (variant) downloadSvgFile(variant);
});

async function init() {
  initTheme();
  try {
    const res = await fetch('../dist/icons-manifest.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    manifest = await res.json();
    renderSidebar();
    renderIcons();
  } catch (err) {
    viewTitleEl.textContent = 'Error al cargar catálogo';
    emptyEl.textContent = 'Ejecuta pnpm build y abre el demo con pnpm dev.';
    emptyEl.classList.remove('hidden');
    console.error(err);
  }
}

init();
