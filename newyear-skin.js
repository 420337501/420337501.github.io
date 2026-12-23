(() => {
  'use strict';

  const RECIPE_STATE_KEY = 'family-pasta-v1';
  const SHOPPING_KEY = 'family-shopping-list-v2';
  const DEFAULT_SLUG = 'bo-fen-cui-pi-zhao-shao-ji-tui';

  function getAllRecords() {
    const catalog = window.FamilyCatalogData || { records: [] };
    return Array.isArray(catalog.records) ? catalog.records : [];
  }

  const localPhotoMap = new Map();
  let dirtyForEditorial = false;
  let hydratedPhotos = false;

  function detectRoute() {
    const path = window.location.pathname || '/';
    if (/\/shopping-lists(\/|$)/i.test(path)) {
      return { view: 'shopping', slug: '' };
    }
    const m = path.match(/\/g\/family\/r\/([^/]+)/i);
    const params = new URLSearchParams(window.location.search);
    if (m || params.get('slug') || (!/^\/($|index\.html$|g\/family\/?($|index\.html$))/i.test(path))) {
      const slug = (m ? decodeURIComponent(m[1]) : '') || params.get('slug') || DEFAULT_SLUG;
      return { view: 'detail', slug };
    }
    return { view: 'home', slug: '' };
  }

  const route = detectRoute();
  const state = {
    view: route.view,
    slug: route.slug,
    detailTab: 'ings',
    shopTab: 'list',
    shopCat: 'all',
    shopQuery: '',
    showIngNotes: true,
    category: 'all',
    query: '',
    scale: 1,
    photoSpotIdx: 0,
    shaking: false,
    doneIngs: new Set(),
    doneSteps: new Set(),
  };

  function ensureContainer() {
    let el = document.getElementById('newyear-poster-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'newyear-poster-root';
      document.body.appendChild(el);
    }
    return el;
  }

  function readRecipeLocal() {
    try {
      return JSON.parse(localStorage.getItem(RECIPE_STATE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function writeRecipeLocal(next) {
    try { localStorage.setItem(RECIPE_STATE_KEY, JSON.stringify(next)); } catch {}
    dirtyForEditorial = true;
  }

  function getActiveRecords() {
    const local = readRecipeLocal();
    const archived = new Set(local.archived || []);
    return getAllRecords().filter(r => !archived.has(r.legacyId));
  }

  function getRecordKey(r) {
    return r.legacyId || r.slug;
  }

  function readShop() {
    try {
      const raw = JSON.parse(localStorage.getItem(SHOPPING_KEY) || '{}') || {};
      return {
        selected: raw.selected && typeof raw.selected === 'object' ? raw.selected : {},
        checked: raw.checked && typeof raw.checked === 'object' ? raw.checked : {},
        custom: Array.isArray(raw.custom) ? raw.custom : [],
      };
    } catch {
      return { selected: {}, checked: {}, custom: [] };
    }
  }

  function writeShop(next) {
    try { localStorage.setItem(SHOPPING_KEY, JSON.stringify(next)); } catch {}
    dirtyForEditorial = true;
  }

  function resolvePhoto(recipe) {
    if (!recipe) return null;
    if (localPhotoMap.has(recipe.slug)) return localPhotoMap.get(recipe.slug);
    if (!recipe.image) return null;
    const raw = String(recipe.image).trim();
    if (/^(https?:\/\/|\/|data:image\/)/i.test(raw)) return raw;
    return null;
  }

  function getPhotoPool(records) {
    return records.filter(r => Boolean(resolvePhoto(r)));
  }

  async function hydrateLocalPhotos() {
    if (hydratedPhotos) return;
    const store = window.FamilyPhotoStore;
    if (!store || typeof store.getPhoto !== 'function') return;
    hydratedPhotos = true;
    let changed = false;
    await Promise.all(getAllRecords().map(async (r) => {
      const dataUrl = await store.getPhoto(r.slug);
      if (dataUrl) {
        localPhotoMap.set(r.slug, dataUrl);
        changed = true;
      }
    }));
    if (changed && isNewYearActive()) render();
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getCat(recipe) {
    if (recipe && Array.isArray(recipe.recipeCategory) && recipe.recipeCategory[0]) {
      return recipe.recipeCategory[0].name || '家常';
    }
    return '家常';
  }

  function parseCalories(recipe) {
    const raw = recipe?.nutrition?.calories;
    if (raw == null || raw === '') return null;
    const num = parseFloat(String(raw).replace(/[^\d.]/g, ''));
    return Number.isFinite(num) ? Math.round(num) : null;
  }

  function formatTime(raw) {
    if (!raw) return '';
    let t = String(raw).trim();
    t = t.replace(/^(\d+)\s*hours?$/i, '$1 小时').replace(/^(\d+)\s*minutes?$/i, '$1 分钟');
    const paren = t.match(/^([^（(]+)[（(]/);
    return (paren ? paren[1].trim() : t).replace(/^约\s*/, '');
  }

  function formatCompactTime(raw) {
    const main = formatTime(raw);
    if (!main) return '';
    if (/天|day/i.test(main)) {
      const nums = main.match(/\d+/g);
      return nums && nums.length ? `${nums[0]}天+` : '多日';
    }
    const head = main.split(/[，,；;]/)[0].trim();
    return head.replace(/^(?:实操|准备|约|\s)+/g, '').replace(/\s+/g, '');
  }

  function splitDishTitle(rawName) {
    const s = String(rawName || '').trim();
    const m = s.match(/^([^（(]+)[（(](.+)[）)]$/);
    if (m) return { main: m[1].trim(), sub: m[2].trim() };
    return { main: s, sub: '' };
  }

  function scaleNumber(n) {
    const r = Math.round(n * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1).replace(/\.0$/, '');
  }

  function parseLedgerIngredient(rawText, scale) {
    const text = String(rawText || '').trim();
    const m = text.match(
      /^(\d+(?:\.\d+)?)(?:\s*([–\-~～])\s*(\d+(?:\.\d+)?))?\s*(g|kg|ml|mL|L|克|毫升|升|个|块|片|根|瓣|勺|大勺|小勺|茶匙|汤匙|碗|杯|把|棵|只|条|粒|段|张|袋|盒|瓶|斤|两)?\s*(.*)$/
    );

    let amount = '';
    let rest = text;

    if (m && (m[4] || m[5])) {
      const n1 = parseFloat(m[1]);
      const sep = m[2] || '';
      const n2 = m[3] ? parseFloat(m[3]) : null;
      const unit = m[4] ? ` ${m[4]}` : '';
      rest = (m[5] || '').trim();
      const s1 = scaleNumber(n1 * scale);
      amount = (n2 != null ? `${s1}${sep}${scaleNumber(n2 * scale)}` : s1) + unit;
    }

    let name = rest;
    let subNote = '';
    const firstParen = rest.search(/[（(]/);
    if (firstParen > 0) {
      const baseName = rest.slice(0, firstParen).trim();
      const rawParen = rest.slice(firstParen).trim();
      const parts = [];
      rawParen.replace(/[（(]([^）)]+)[）)]/g, (_, inner) => {
        const clean = inner.trim();
        if (clean && !parts.includes(clean)) parts.push(clean);
        return '';
      });
      if (parts.length) {
        name = baseName;
        subNote = parts.join(' · ');
      }
    }

    if (!amount) amount = '适量';
    return { name, amount, subNote };
  }

  const UNIT_MAP = {
    '克': 'g', 'G': 'g', 'g': 'g', '千克': 'kg', '公斤': 'kg', 'KG': 'kg', 'kg': 'kg',
    '毫升': 'ml', 'ML': 'ml', 'ml': 'ml', '升': 'L', 'l': 'L', 'L': 'L',
    '枚': '个', '颗': '个', '个': '个', '只': '只', '根': '根', '片': '片', '瓣': '瓣',
    '把': '把', '盒': '盒', '罐': '罐', '包': '包', '条': '条', '块': '块',
    '朵': '朵', '棵': '棵', '杯': '杯', '勺': '勺', '小勺': '小勺', '大勺': '大勺', '汤匙': '汤匙', '茶匙': '茶匙',
  };
  const UNIT_PATTERN = Object.keys(UNIT_MAP).sort((a, b) => b.length - a.length).join('|');
  const SHOP_ING_RE = new RegExp('^(\\d+(?:\\.\\d+)?)\\s*(' + UNIT_PATTERN + ')\\s+(.+)$', 'i');
  const NAME_ALIASES = { '大蒜': '蒜', '蒜头': '蒜', '蒜瓣': '蒜', '食用盐': '盐', '细盐': '盐', '食盐': '盐' };

  function normUnit(u) {
    if (!u) return '';
    return UNIT_MAP[u] || UNIT_MAP[u.toLowerCase()] || u;
  }

  function parseShopIngredient(ing) {
    const text = String(ing.display || ing.note || '').trim();
    if (ing.food?.name && Number(ing.quantity) > 0) {
      const name = String(ing.food.name).trim();
      const unit = normUnit(ing.unit?.abbreviation || ing.unit?.name || '');
      return { name: NAME_ALIASES[name] || name, qty: Number(ing.quantity), unit };
    }
    const m = text.match(SHOP_ING_RE);
    if (m) {
      let qty = parseFloat(m[1]);
      let unit = normUnit(m[2]);
      if (unit === 'kg') { qty *= 1000; unit = 'g'; }
      if (unit === 'L') { qty *= 1000; unit = 'ml'; }
      const rest = m[3].trim();
      const namePart = rest.split(/[（(]/)[0].trim() || rest;
      return { name: NAME_ALIASES[namePart] || namePart, qty, unit };
    }
    const fallback = text.split(/[（(]/)[0].trim() || text;
    return { name: NAME_ALIASES[fallback] || fallback, qty: null, unit: '' };
  }

  function buildAggregatedShopping(shop, records) {
    const map = new Map();
    const bySlug = new Map(records.map(r => [r.slug, r]));
    for (const [slug, mult] of Object.entries(shop.selected)) {
      const r = bySlug.get(slug);
      if (!r) continue;
      for (const ing of (r.recipeIngredient || [])) {
        const p = parseShopIngredient(ing);
        if (!p.name) continue;
        const key = `ing:${p.name}::${p.unit}`;
        if (!map.has(key)) {
          map.set(key, { key, name: p.name, unit: p.unit, qty: p.qty !== null ? 0 : null, sources: new Set() });
        }
        const entry = map.get(key);
        if (p.qty !== null && entry.qty !== null) entry.qty += p.qty * mult;
        entry.sources.add(mult === 1 ? r.name : `${r.name}×${scaleNumber(mult)}`);
      }
    }
    const agg = [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    const custom = shop.custom.map(c => ({ key: 'custom:' + c.id, id: c.id, name: c.text, isCustom: true }));
    const combined = [...agg, ...custom];
    combined.sort((a, b) => Number(!!shop.checked[a.key]) - Number(!!shop.checked[b.key]));
    return combined;
  }

  function getCategories(records) {
    const map = new Map();
    records.forEach(r => {
      const c = getCat(r);
      map.set(c, (map.get(c) || 0) + 1);
    });
    const order = ['主菜', '配菜', '主食', '汤羹', '早餐', '点心', '酱料', '抹酱', '饮品'];
    const entries = Array.from(map.entries()).sort((a, b) => {
      const ia = order.indexOf(a[0]);
      const ib = order.indexOf(b[0]);
      if (ia === -1 && ib === -1) return b[1] - a[1];
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return [['all', records.length], ...entries];
  }

  function getFiltered(records, queryStr, catFilter) {
    const q = queryStr.trim().toLowerCase();
    const list = records.filter(r => {
      if (catFilter !== 'all' && getCat(r) !== catFilter) return false;
      if (!q) return true;
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q) ||
        (r.recipeIngredient || []).some(i => (i.display || i.note || '').toLowerCase().includes(q))
      );
    });
    return list.slice().sort((a, b) => {
      const pa = resolvePhoto(a) ? 1 : 0;
      const pb = resolvePhoto(b) ? 1 : 0;
      if (pa !== pb) return pb - pa;
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
  }

  function recipeHref(slug) {
    return `/g/family/r/${encodeURIComponent(slug)}/`;
  }

  function showToast(msg) {
    let el = document.querySelector('.ny-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'ny-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function switchBackToEditorial() {
    if (window.FamilySkinManager && typeof window.FamilySkinManager.setSkin === 'function') {
      window.FamilySkinManager.setSkin('editorial', { reloadForSync: dirtyForEditorial });
    }
  }

  function drawPhotoFortune() {
    const pool = getPhotoPool(getActiveRecords());
    if (pool.length <= 1) return;
    let next = Math.floor(Math.random() * pool.length);
    if (next === state.photoSpotIdx % pool.length) {
      next = (next + 1) % pool.length;
    }
    state.photoSpotIdx = next;
    state.shaking = true;
    render();
    setTimeout(() => {
      state.shaking = false;
      const box = document.querySelector('#newyear-poster-root .ny-fortune-art');
      if (box) box.classList.remove('is-shaking');
    }, 420);
  }

  /* ========================================================================
     1. HOMEPAGE RENDERER (/ and /g/family/)
     ======================================================================== */
  function renderHome(records) {
    const art = window.PosterArt;
    const photoPool = getPhotoPool(records);
    const spot = photoPool.length ? photoPool[state.photoSpotIdx % photoPool.length] : null;
    const spotPhoto = spot ? resolvePhoto(spot) : null;
    const canShufflePhoto = photoPool.length >= 2;

    const shop = readShop();
    const shopDishCount = Object.keys(shop.selected).length;
    const cats = getCategories(records);
    const list = getFiltered(records, state.query, state.category);

    const chapters = [];
    if (state.category === 'all' && !state.query.trim()) {
      cats.filter(([c]) => c !== 'all').forEach(([cat]) => {
        const items = list.filter(r => getCat(r) === cat);
        if (items.length) chapters.push({ cat, items });
      });
    } else {
      chapters.push({
        cat: state.category === 'all' ? '寻味结果' : state.category,
        items: list,
      });
    }

    return `
      <header class="ny-topbar">
        <a class="ny-brand-mini" href="/g/family/">家里的菜谱 · 新春版</a>
        <div class="ny-top-right">
          <a class="ny-shop-pill" href="/shopping-lists/">买菜清单 (${shopDishCount})</a>
          <button type="button" class="ny-skin-btn" data-ny-switch-editorial>切日常版</button>
        </div>
      </header>

      <section class="ny-hero">
        <div class="ny-hero-lockup">
          ${art.persimmonLeft}
          ${art.persimmonRight}
          ${art.waveLeft}
          ${art.waveRight}
          <div class="ny-hero-en">(New Year Kitchen)</div>
          <h1 class="ny-hero-h1">
            <span class="ny-hero-l1">
              <span>重逢在</span>
              <span class="ny-nianwei">
                ${art.asteriskFlower}
                <span class="ny-nian">年</span><span class="ny-wei">味</span>
              </span>
            </span>
            <span class="ny-hero-l2">
              <span class="ny-yanhuo">的烟火里</span>
              <span class="ny-butter-sticker">收录 ${records.length} 道私房好菜<br>团圆开火 · 岁岁常欢</span>
            </span>
          </h1>
        </div>
      </section>

      <div class="ny-red-stage">
        ${spot && spotPhoto ? `
          <section class="ny-fortune" aria-label="实拍菜谱推荐">
            <div class="ny-fortune-top">
              <div class="ny-fortune-art ${canShufflePhoto ? 'is-clickable' : ''} ${state.shaking ? 'is-shaking' : ''}" ${canShufflePhoto ? 'data-ny-shuffle' : ''}>
                ${art.fortuneCylinder}
              </div>
              <div class="ny-fortune-copy">
                <a class="ny-fortune-title" href="${recipeHref(spot.slug)}">#&#8288;${escapeHtml(spot.name)}</a>
                <p class="ny-fortune-desc">${escapeHtml(spot.description || '点照片查看详细备料克数与火候。')}</p>
                ${canShufflePhoto ? `<button type="button" class="ny-butter-btn" data-ny-shuffle>摇一签 · 换一道</button>` : ''}
              </div>
            </div>

            <a class="ny-polaroid" href="${recipeHref(spot.slug)}">
              <img src="${escapeHtml(spotPhoto)}" alt="${escapeHtml(spot.name)}">
            </a>
          </section>
        ` : ''}

        <input class="ny-search" type="search" data-ny-search value="${escapeHtml(state.query)}" placeholder="搜菜名或食材，如：大虾、腊肉、意面…">
      </div>

      <div class="ny-paper-sheet">
        <div class="ny-sticky-bar">
          <nav class="ny-cats-inner ny-no-scrollbar" role="tablist" aria-label="菜谱分类">
            ${cats.map(([cat, count]) => `
              <button type="button" class="ny-cat-btn ${state.category === cat ? 'active' : ''}" data-ny-cat="${escapeHtml(cat)}">
                ${cat === 'all' ? '全部' : escapeHtml(cat)} ${count}
              </button>
            `).join('')}
          </nav>
        </div>

        <main class="ny-paper-body">
          ${list.length ? chapters.map((ch, idx) => `
            <section class="ny-chapter">
              <div class="ny-chapter-head ${idx % 2 === 1 ? 'is-reverse' : ''}">
                <div class="ny-chapter-title-wrap">
                  <span class="ny-peacock-num">${idx + 1}</span>
                  <h2 class="ny-chapter-h2">#${escapeHtml(ch.cat)}</h2>
                  <span class="ny-chapter-count">${ch.items.length} 道</span>
                </div>
                <div class="ny-chapter-art">
                  ${art.forCategory(ch.cat)}
                </div>
              </div>

              <div class="ny-dishes-grid">
                ${ch.items.map(r => {
                  const photo = resolvePhoto(r);
                  const cal = parseCalories(r);
                  const timeStr = formatCompactTime(r.totalTime);

                  if (photo) {
                    return `
                      <a class="ny-dish-photo" href="${recipeHref(r.slug)}">
                        <div class="ny-thumb">
                          <img src="${escapeHtml(photo)}" alt="${escapeHtml(r.name)}" loading="lazy">
                        </div>
                        <div>
                          <h3 class="ny-photo-title">${escapeHtml(r.name)}</h3>
                          <div class="ny-photo-meta">
                            ${timeStr ? `<span>${escapeHtml(timeStr)}</span>` : ''}
                            ${cal ? `<span>${cal} kcal</span>` : ''}
                          </div>
                        </div>
                      </a>
                    `;
                  }

                  const parts = splitDishTitle(r.name);
                  const rightMeta = [timeStr, cal ? `${cal} kcal` : ''].filter(Boolean).join(' · ');

                  return `
                    <a class="ny-dish-line" href="${recipeHref(r.slug)}">
                      <div class="ny-line-left">
                        <span class="ny-line-name">${escapeHtml(parts.main)}</span>
                        ${parts.sub ? `<span class="ny-line-var">${escapeHtml(parts.sub)}</span>` : ''}
                      </div>
                      <span class="ny-line-dots" aria-hidden="true"></span>
                      <span class="ny-line-meta">${escapeHtml(rightMeta)}</span>
                    </a>
                  `;
                }).join('')}
              </div>

              ${idx < chapters.length - 1 ? `<div class="ny-coil-div">${art.springCoil}</div>` : ''}
            </section>
          `).join('') : `
            <p style="text-align:center;padding:36px 12px;color:var(--ny-paper-sub);">没搜到匹配的菜谱，换个词试试吧～</p>
          `}
        </main>
      </div>

      <footer class="ny-footer">
        <div>
          <div class="ny-footer-tag">[HOME KITCHEN]</div>
          <div class="ny-footer-big">腊月 → 新春团圆</div>
        </div>
        <div>
          <div class="ny-footer-tag">[ARCHIVE]</div>
          <div style="font-size:var(--ny-s);color:var(--ny-cream);">家里私房食谱 · ${records.length} 道</div>
        </div>
        ${art.blueSwallow}
      </footer>
    `;
  }

  /* ========================================================================
     2. DETAIL PAGE RENDERER (/g/family/r/<slug>/)
     ======================================================================== */
  function renderDetail(records) {
    const art = window.PosterArt;
    const idx = records.findIndex(x => x.slug === state.slug);
    const r = idx >= 0 ? records[idx] : (getAllRecords().find(x => x.slug === state.slug) || records[0]);
    if (!r) return '';

    const prev = idx > 0 ? records[idx - 1] : null;
    const next = idx >= 0 && idx < records.length - 1 ? records[idx + 1] : null;

    const photo = resolvePhoto(r);
    const hasLocalPhoto = localPhotoMap.has(r.slug);
    const ings = r.recipeIngredient || [];
    const steps = r.recipeInstructions || [];
    const notes = r.notes || [];
    const hasNotes = notes.length > 0 || Boolean(r.orgURL);
    const activeTab = (!hasNotes && state.detailTab === 'notes') ? 'ings' : state.detailTab;
    const n = r.nutrition || {};

    const shop = readShop();
    const inShop = Boolean(shop.selected[r.slug]);
    const shopCount = Object.keys(shop.selected).length;

    const recLocal = readRecipeLocal();
    const rKey = getRecordKey(r);
    const isFav = Array.isArray(recLocal.favorites) && recLocal.favorites.includes(rKey);
    const isMade = Boolean(recLocal.made && recLocal.made[rKey]);

    const nutris = [
      { l: '热量', v: n.calories ? `${Math.round(parseFloat(n.calories))} kcal` : '—' },
      { l: '蛋白质', v: n.proteinContent ? `${n.proteinContent} g` : '—' },
      { l: '脂肪', v: n.fatContent ? `${n.fatContent} g` : '—' },
      { l: '碳水', v: n.carbohydrateContent ? `${n.carbohydrateContent} g` : '—' },
    ];

    const parsedIngs = ings.map(ing => parseLedgerIngredient(ing.display || ing.note || '', state.scale));
    const hasAnySubNote = parsedIngs.some(p => p.subNote);

    let tabBodyHtml = '';
    if (activeTab === 'ings') {
      tabBodyHtml = `
        <div class="ny-ing-toolbar">
          <span class="ny-ing-prog">点按划掉已备食材（${state.doneIngs.size}/${ings.length}）</span>
          <div class="ny-ing-ctrls">
            ${hasAnySubNote ? `
              <button type="button" class="ny-notes-toggle ${state.showIngNotes ? 'is-active' : ''}" data-ny-toggle-notes>
                ${state.showIngNotes ? '收起细则' : '显示细则'}
              </button>
            ` : ''}
            <div class="ny-scale-seg" aria-label="份数倍率">
              ${[0.5, 1, 2].map(s => `
                <button type="button" class="${state.scale === s ? 'active' : ''}" data-ny-scale="${s}">${s}×</button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="${state.showIngNotes ? '' : 'hide-notes'}">
          ${parsedIngs.map((item, i) => {
            const done = state.doneIngs.has(i);
            return `
              <div class="ny-ledger-item ${done ? 'is-done' : ''}" data-ny-ing="${i}">
                <div class="ny-ledger-main">
                  <span class="ny-ledger-name">${escapeHtml(item.name)}</span>
                  <span class="ny-line-dots" aria-hidden="true"></span>
                  <span class="ny-ledger-amt">${escapeHtml(item.amount)}</span>
                </div>
                ${item.subNote ? `<div class="ny-ledger-note">${escapeHtml(item.subNote)}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'steps') {
      tabBodyHtml = `
        <div class="ny-step-stack">
          ${steps.map((st, i) => {
            const done = state.doneSteps.has(i);
            return `
              <div class="ny-step-row ${done ? 'is-done' : ''}" data-ny-step="${i}">
                <span class="ny-peacock-num">${i + 1}</span>
                <div class="ny-step-content">
                  ${st.summary || st.title ? `<div class="ny-step-sum">${escapeHtml(st.summary || st.title)}</div>` : ''}
                  <div class="ny-step-txt">${escapeHtml(st.text || '')}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      tabBodyHtml = `
        <div style="padding-top:4px;">
          ${notes.map(nt => `
            <div class="ny-note-card">
              ${nt.title ? `<h3 class="ny-note-h3">${escapeHtml(nt.title)}</h3>` : ''}
              <p class="ny-note-p">${escapeHtml(nt.text || '')}</p>
            </div>
          `).join('')}
          ${r.orgURL ? `<a class="ny-source-link" href="${escapeHtml(r.orgURL)}" target="_blank" rel="noopener noreferrer">查看原配方出处 →</a>` : ''}
        </div>
      `;
    }

    return `
      <header class="ny-detail-head">
        <div class="ny-back-row">
          <a class="ny-back-btn" href="/g/family/">← 返回菜谱</a>
          <div class="ny-top-right">
            <a class="ny-shop-pill" href="/shopping-lists/">买菜清单 (${shopCount})</a>
            <button type="button" class="ny-skin-btn" data-ny-switch-editorial>切日常版</button>
          </div>
        </div>

        <div class="ny-title-row">
          <h1 class="ny-detail-h1">#&#8288;${escapeHtml(r.name)}</h1>
          ${art.goldStar}
        </div>
        ${r.description ? `<p class="ny-detail-desc">${escapeHtml(r.description)}</p>` : ''}

        <div>
          <span class="ny-butter-sticker" style="display:inline-block;">${escapeHtml(getCat(r))}${formatTime(r.totalTime) ? ` · ${escapeHtml(formatTime(r.totalTime))}` : ''}${r.recipeServings ? ` · ${escapeHtml(r.recipeServings)}人份` : ''}</span>
        </div>

        <div class="ny-act-bar">
          <button type="button" class="ny-act-btn ${inShop ? 'is-on' : ''}" data-ny-shop-dish="${escapeHtml(r.slug)}">
            ${inShop ? '✓ 已在买菜清单' : '＋ 加入买菜清单'}
          </button>
          <button type="button" class="ny-act-btn ${isFav ? 'is-on' : ''}" data-ny-fav="${escapeHtml(r.slug)}">
            ${isFav ? '★ 已收藏' : '☆ 收藏'}
          </button>
          <button type="button" class="ny-act-btn ${isMade ? 'is-on' : ''}" data-ny-made="${escapeHtml(r.slug)}">
            ${isMade ? '✓ 做过' : '标记做过'}
          </button>
          <label class="ny-act-btn" style="cursor:pointer;">
            ${photo ? '更换实拍图' : '＋ 实拍图'}
            <input type="file" accept="image/*" hidden data-ny-photo-input="${escapeHtml(r.slug)}">
          </label>
          ${hasLocalPhoto ? `<button type="button" class="ny-act-btn" data-ny-photo-del="${escapeHtml(r.slug)}">删本地图</button>` : ''}
        </div>

        ${photo ? `
          <div class="ny-polaroid">
            <img src="${escapeHtml(photo)}" alt="${escapeHtml(r.name)}">
          </div>
        ` : ''}

        <div class="ny-nutri-strip">
          ${nutris.map(item => `
            <div>
              <span class="ny-nutri-val">${escapeHtml(item.v)}</span>
              <span class="ny-nutri-lbl">${item.l}</span>
            </div>
          `).join('')}
        </div>
      </header>

      <div class="ny-paper-sheet">
        <div class="ny-sticky-bar">
          <nav class="ny-tabs ${hasNotes ? '' : 'two-cols'}" role="tablist" aria-label="食谱内容切换">
            <button type="button" class="ny-tab ${activeTab === 'ings' ? 'active' : ''}" data-ny-tab="ings">
              备料 (${ings.length})
            </button>
            <button type="button" class="ny-tab ${activeTab === 'steps' ? 'active' : ''}" data-ny-tab="steps">
              做法 (${steps.length})
            </button>
            ${hasNotes ? `
              <button type="button" class="ny-tab ${activeTab === 'notes' ? 'active' : ''}" data-ny-tab="notes">
                叮嘱 (${notes.length || 1})
              </button>
            ` : ''}
          </nav>
        </div>

        <main class="ny-paper-body">
          ${tabBodyHtml}

          <nav class="ny-pager" aria-label="相邻菜谱">
            ${prev ? `<a href="${recipeHref(prev.slug)}">← ${escapeHtml(prev.name)}</a>` : '<span></span>'}
            ${next ? `<a href="${recipeHref(next.slug)}">${escapeHtml(next.name)} →</a>` : '<span></span>'}
          </nav>
        </main>
      </div>

      <footer class="ny-footer">
        <div>
          <div class="ny-footer-tag">[ENJOY COOKING]</div>
          <div class="ny-footer-big">岁岁常欢愉</div>
        </div>
        ${art.blueSwallow}
      </footer>
    `;
  }

  /* ========================================================================
     3. SHOPPING LIST RENDERER (/shopping-lists/)
     ======================================================================== */
  function renderShopping(records) {
    const art = window.PosterArt;
    const shop = readShop();
    const selectedEntries = Object.entries(shop.selected);
    const bySlug = new Map(records.map(r => [r.slug, r]));
    const items = buildAggregatedShopping(shop, records);
    const uncheckedCount = items.filter(it => !shop.checked[it.key]).length;
    const cats = getCategories(records);
    const pickList = getFiltered(records, state.shopQuery, state.shopCat);

    let tabBody = '';
    if (state.shopTab === 'list') {
      tabBody = `
        ${selectedEntries.length ? `
          <div class="ny-shop-pills">
            ${selectedEntries.map(([slug, mult]) => {
              const r = bySlug.get(slug);
              if (!r) return '';
              return `
                <span class="ny-sel-pill">
                  <a href="${recipeHref(slug)}">${escapeHtml(r.name)}${mult !== 1 ? ` ×${scaleNumber(mult)}` : ''}</a>
                  <button type="button" data-ny-shop-mult="${escapeHtml(slug)}" data-mult="0" aria-label="移除">×</button>
                </span>
              `;
            }).join('')}
          </div>
        ` : ''}

        <div class="ny-shop-actions">
          <button type="button" class="ny-shop-btn is-primary" data-ny-shop-copy>一键复制清单</button>
          <button type="button" class="ny-shop-btn" data-ny-shop-clear>清空已买</button>
          <button type="button" class="ny-shop-btn" data-ny-shop-reset>重置全部</button>
        </div>

        <form class="ny-shop-form" id="ny-shop-form">
          <input class="ny-shop-input" id="ny-shop-input" type="text" placeholder="手动添买（如：鸡蛋、葱姜蒜）">
          <button type="submit" class="ny-shop-btn is-primary">添加</button>
        </form>

        ${items.length ? `
          <div>
            ${items.map(it => {
              const done = Boolean(shop.checked[it.key]);
              const amtStr = it.isCustom ? '手添' : (it.qty !== null ? `${scaleNumber(it.qty)} ${it.unit}` : '适量');
              const srcStr = it.isCustom ? '手动补充项' : `来自：${[...it.sources].join('、')}`;
              return `
                <div class="ny-ledger-item ${done ? 'is-done' : ''}" data-ny-shop-check="${escapeHtml(it.key)}">
                  <div class="ny-ledger-main">
                    <span class="ny-ledger-name">${escapeHtml(it.name)}</span>
                    <span class="ny-line-dots" aria-hidden="true"></span>
                    <span class="ny-ledger-amt">${escapeHtml(amtStr)}</span>
                  </div>
                  <div class="ny-ledger-note">${escapeHtml(srcStr)}</div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <p style="text-align:center;padding:30px 12px;color:var(--ny-paper-sub);">
            买菜清单还是空的～<br>点上方 <strong>「选菜组单」</strong> 挑几道菜，会自动合并同名食材克数。
          </p>
        `}
      `;
    } else {
      tabBody = `
        <div style="margin-bottom:10px;">
          <input class="ny-shop-input" style="width:100%;" type="search" data-ny-shop-search value="${escapeHtml(state.shopQuery)}" placeholder="搜索要买的菜名或食材…">
        </div>
        <nav class="ny-cats-inner ny-no-scrollbar" style="padding-bottom:10px;border-bottom:1px solid var(--ny-paper-line);margin-bottom:6px;">
          ${cats.map(([cat, count]) => `
            <button type="button" class="ny-cat-btn ${state.shopCat === cat ? 'active' : ''}" data-ny-shop-cat="${escapeHtml(cat)}">
              ${cat === 'all' ? '全部' : escapeHtml(cat)} ${count}
            </button>
          `).join('')}
        </nav>

        <div>
          ${pickList.map(r => {
            const mult = shop.selected[r.slug] || 0;
            const parts = splitDishTitle(r.name);
            return `
              <div class="ny-shop-pick-row ${mult ? 'is-selected' : ''}">
                <a style="min-width:0;flex:1;" href="${recipeHref(r.slug)}">
                  <div class="ny-line-name">${escapeHtml(parts.main)} ${parts.sub ? `<span class="ny-line-var">${escapeHtml(parts.sub)}</span>` : ''}</div>
                  <div style="font-size:var(--ny-s);color:var(--ny-paper-muted);">${escapeHtml(getCat(r))} · ${(r.recipeIngredient || []).length} 项食材</div>
                </a>
                ${!mult ? `
                  <button type="button" class="ny-shop-btn" data-ny-shop-mult="${escapeHtml(r.slug)}" data-mult="1">＋ 加入</button>
                ` : `
                  <div class="ny-stepper">
                    <button type="button" data-ny-shop-mult="${escapeHtml(r.slug)}" data-mult="${mult <= 0.5 ? 0 : mult - 0.5}">−</button>
                    <span>${scaleNumber(mult)}×</span>
                    <button type="button" data-ny-shop-mult="${escapeHtml(r.slug)}" data-mult="${mult + 0.5}">＋</button>
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    return `
      <header class="ny-detail-head">
        <div class="ny-back-row">
          <a class="ny-back-btn" href="/g/family/">← 返回菜谱</a>
          <button type="button" class="ny-skin-btn" data-ny-switch-editorial>切日常版</button>
        </div>
        <div class="ny-title-row">
          <h1 class="ny-detail-h1">#买菜清单</h1>
          ${art.goldStar}
        </div>
        <div>
          <span class="ny-butter-sticker" style="display:inline-block;">已选 ${selectedEntries.length} 道菜 · ${uncheckedCount} 项待买</span>
        </div>
      </header>

      <div class="ny-paper-sheet">
        <div class="ny-sticky-bar">
          <nav class="ny-tabs two-cols" role="tablist">
            <button type="button" class="ny-tab ${state.shopTab === 'list' ? 'active' : ''}" data-ny-shop-tab="list">
              采购清单 (${uncheckedCount})
            </button>
            <button type="button" class="ny-tab ${state.shopTab === 'pick' ? 'active' : ''}" data-ny-shop-tab="pick">
              选菜组单 (${selectedEntries.length})
            </button>
          </nav>
        </div>

        <main class="ny-paper-body">
          ${tabBody}
        </main>
      </div>

      <footer class="ny-footer">
        <div>
          <div class="ny-footer-tag">[MARKET LIST]</div>
          <div class="ny-footer-big">备齐食材开火</div>
        </div>
        ${art.blueSwallow}
      </footer>
    `;
  }

  function isNewYearActive() {
    return document.documentElement.getAttribute('data-skin') === 'newyear';
  }

  function render() {
    if (!isNewYearActive()) return;
    const art = window.PosterArt;
    if (!art) return;
    const root = ensureContainer();
    const activeEl = document.activeElement;
    const wasHomeSearch = activeEl && activeEl.matches('[data-ny-search]');
    const wasShopSearch = activeEl && activeEl.matches('[data-ny-shop-search]');
    const selStart = (wasHomeSearch || wasShopSearch) ? activeEl.selectionStart : null;

    const records = getActiveRecords();
    if (state.view === 'detail') {
      root.innerHTML = renderDetail(records);
    } else if (state.view === 'shopping') {
      root.innerHTML = renderShopping(records);
    } else {
      root.innerHTML = renderHome(records);
    }

    bind(root, records);

    if (wasHomeSearch) {
      const next = root.querySelector('[data-ny-search]');
      if (next) { next.focus(); if (selStart != null) next.setSelectionRange(selStart, selStart); }
    } else if (wasShopSearch) {
      const next = root.querySelector('[data-ny-shop-search]');
      if (next) { next.focus(); if (selStart != null) next.setSelectionRange(selStart, selStart); }
    }
  }

  function bind(root, records) {
    root.querySelectorAll('[data-ny-switch-editorial]').forEach(el => {
      el.addEventListener('click', switchBackToEditorial);
    });
    root.querySelectorAll('[data-ny-shuffle]').forEach(el => {
      el.addEventListener('click', drawPhotoFortune);
    });
    root.querySelectorAll('[data-ny-cat]').forEach(el => {
      el.addEventListener('click', () => {
        state.category = el.dataset.nyCat;
        render();
      });
    });
    root.querySelectorAll('[data-ny-tab]').forEach(el => {
      el.addEventListener('click', () => {
        state.detailTab = el.dataset.nyTab;
        render();
      });
    });
    root.querySelectorAll('[data-ny-toggle-notes]').forEach(el => {
      el.addEventListener('click', () => {
        state.showIngNotes = !state.showIngNotes;
        render();
      });
    });
    root.querySelectorAll('[data-ny-scale]').forEach(el => {
      el.addEventListener('click', () => {
        state.scale = parseFloat(el.dataset.nyScale) || 1;
        render();
      });
    });
    root.querySelectorAll('[data-ny-ing]').forEach(el => {
      el.addEventListener('click', () => {
        const i = parseInt(el.dataset.nyIng, 10);
        if (state.doneIngs.has(i)) state.doneIngs.delete(i);
        else state.doneIngs.add(i);
        render();
      });
    });
    root.querySelectorAll('[data-ny-step]').forEach(el => {
      el.addEventListener('click', () => {
        const i = parseInt(el.dataset.nyStep, 10);
        if (state.doneSteps.has(i)) state.doneSteps.delete(i);
        else state.doneSteps.add(i);
        render();
      });
    });

    root.querySelectorAll('[data-ny-shop-dish]').forEach(el => {
      el.addEventListener('click', () => {
        const slug = el.dataset.nyShopDish;
        const shop = readShop();
        if (shop.selected[slug]) {
          delete shop.selected[slug];
          showToast('已从买菜清单移除');
        } else {
          shop.selected[slug] = state.scale || 1;
          showToast('已加入买菜清单');
        }
        writeShop(shop);
        render();
      });
    });

    root.querySelectorAll('[data-ny-fav]').forEach(el => {
      el.addEventListener('click', () => {
        const r = getAllRecords().find(x => x.slug === el.dataset.nyFav);
        if (!r) return;
        const key = getRecordKey(r);
        const local = readRecipeLocal();
        const favs = new Set(Array.isArray(local.favorites) ? local.favorites : []);
        if (favs.has(key)) { favs.delete(key); showToast('已取消收藏'); }
        else { favs.add(key); showToast('已收藏'); }
        local.favorites = [...favs];
        writeRecipeLocal(local);
        render();
      });
    });

    root.querySelectorAll('[data-ny-made]').forEach(el => {
      el.addEventListener('click', () => {
        const r = getAllRecords().find(x => x.slug === el.dataset.nyMade);
        if (!r) return;
        const key = getRecordKey(r);
        const local = readRecipeLocal();
        local.made = local.made && typeof local.made === 'object' ? local.made : {};
        if (local.made[key]) { delete local.made[key]; showToast('已取消做过记录'); }
        else { local.made[key] = new Date().toISOString().slice(0, 10); showToast('已记录做过'); }
        writeRecipeLocal(local);
        render();
      });
    });

    root.querySelectorAll('[data-ny-photo-input]').forEach(inp => {
      inp.addEventListener('change', async () => {
        const file = inp.files && inp.files[0];
        const slug = inp.dataset.nyPhotoInput;
        const store = window.FamilyPhotoStore;
        if (!file || !slug || !store) return;
        try {
          const dataUrl = await store.compressImageFile(file);
          await store.savePhoto(slug, dataUrl);
          localPhotoMap.set(slug, dataUrl);
          dirtyForEditorial = true;
          render();
          showToast('实拍图已保存在当前浏览器');
        } catch {
          showToast('读取图片失败');
        }
      });
    });

    root.querySelectorAll('[data-ny-photo-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const slug = btn.dataset.nyPhotoDel;
        const store = window.FamilyPhotoStore;
        if (!slug || !store) return;
        await store.deletePhoto(slug);
        localPhotoMap.delete(slug);
        dirtyForEditorial = true;
        render();
        showToast('已移除本地实拍图');
      });
    });

    root.querySelectorAll('[data-ny-shop-tab]').forEach(el => {
      el.addEventListener('click', () => {
        state.shopTab = el.dataset.nyShopTab;
        render();
      });
    });

    root.querySelectorAll('[data-ny-shop-cat]').forEach(el => {
      el.addEventListener('click', () => {
        state.shopCat = el.dataset.nyShopCat;
        render();
      });
    });

    root.querySelectorAll('[data-ny-shop-mult]').forEach(el => {
      el.addEventListener('click', () => {
        const slug = el.dataset.nyShopMult;
        const mult = parseFloat(el.dataset.mult) || 0;
        const shop = readShop();
        if (mult <= 0) delete shop.selected[slug];
        else shop.selected[slug] = Math.round(mult * 10) / 10;
        writeShop(shop);
        render();
      });
    });

    root.querySelectorAll('[data-ny-shop-check]').forEach(el => {
      el.addEventListener('click', () => {
        const key = el.dataset.nyShopCheck;
        const shop = readShop();
        if (shop.checked[key]) delete shop.checked[key];
        else shop.checked[key] = true;
        writeShop(shop);
        render();
      });
    });

    const customForm = root.querySelector('#ny-shop-form');
    if (customForm) {
      customForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = root.querySelector('#ny-shop-input');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        const shop = readShop();
        shop.custom.push({ id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), text: txt });
        writeShop(shop);
        render();
        showToast('已添加到采购清单');
      });
    }

    const copyBtn = root.querySelector('[data-ny-shop-copy]');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const shop = readShop();
        const items = buildAggregatedShopping(shop, records);
        if (!items.length) { showToast('清单还是空的'); return; }
        const lines = items.map(it => {
          const mark = shop.checked[it.key] ? '✓' : '□';
          const amt = it.isCustom ? '' : (it.qty !== null ? ` ${scaleNumber(it.qty)}${it.unit}` : ' 适量');
          return `${mark} ${it.name}${amt}`;
        });
        try {
          await navigator.clipboard.writeText(lines.join('\n'));
          showToast('已复制采购清单到剪贴板');
        } catch {
          showToast('复制失败，请手动长按复制');
        }
      });
    }

    const clearBtn = root.querySelector('[data-ny-shop-clear]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const shop = readShop();
        shop.custom = shop.custom.filter(c => !shop.checked['custom:' + c.id]);
        shop.checked = {};
        writeShop(shop);
        render();
        showToast('已清理已勾选项目');
      });
    }

    const resetBtn = root.querySelector('[data-ny-shop-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (!confirm('确定清空已选菜谱和整个买菜清单吗？')) return;
        writeShop({ selected: {}, checked: {}, custom: [] });
        render();
        showToast('买菜清单已清空');
      });
    }

    const homeSearch = root.querySelector('[data-ny-search]');
    if (homeSearch) {
      homeSearch.addEventListener('input', (e) => {
        state.query = e.target.value;
        render();
      });
    }

    const shopSearch = root.querySelector('[data-ny-shop-search]');
    if (shopSearch) {
      shopSearch.addEventListener('input', (e) => {
        state.shopQuery = e.target.value;
        render();
      });
    }
  }

  // Initialize shopping default tab smartly on /shopping-lists/
  if (state.view === 'shopping') {
    const shop = readShop();
    state.shopTab = (Object.keys(shop.selected).length || shop.custom.length) ? 'list' : 'pick';
  }

  window.addEventListener('family:skinchange', (ev) => {
    if (ev.detail && ev.detail.skin === 'newyear') {
      hydrateLocalPhotos();
      render();
    }
  });

  function boot() {
    if (isNewYearActive()) {
      render();
      hydrateLocalPhotos();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
