(() => {
  'use strict';

  const STORAGE_KEY = 'family-pasta-v1';
  const SHOPPING_KEY = 'family-shopping-list-v2';
  const catalog = window.FamilyCatalogData || { records: [], categories: [] };
  const allRecords = Array.isArray(catalog.records) ? catalog.records : [];
  const allCategories = Array.isArray(catalog.categories) ? catalog.categories : [];

  const CATEGORY_META = {
    主菜: {
      en: 'Main Dishes',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16"/><path d="M6 11v3a6 6 0 0 0 12 0v-3"/><path d="M2.5 12h1.5M20 12h1.5"/><path d="M9 8c0-1.2 1-1.8 1-3M12 7.5c0-1.2 1-1.8 1-3M15 8c0-1.2 1-1.8 1-3"/></svg>`,
    },
    配菜: {
      en: 'Side & Skillet',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="15" rx="8" ry="3.5"/><path d="M7.5 14c1.2-3 4-4.2 4.5-4.2s3.3 1.2 4.5 4.2"/><path d="M12 9.8V7"/></svg>`,
    },
    主食: {
      en: 'Rice & Noodles',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16"/><path d="M5.5 12a6.5 6.5 0 0 0 13 0"/><path d="M9 19h6"/><path d="M10.5 9l6-4.5M13.5 9.5l5-3"/></svg>`,
    },
    汤羹: {
      en: 'Soups & Broths',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12h15"/><path d="M6 12a6 6 0 0 0 12 0"/><path d="M9.5 19h5"/><path d="M12 8.5c-.8-1.2.8-2.2 0-3.4M9 9.5c-.8-1.1.8-2 0-3M15 9.5c-.8-1.1.8-2 0-3"/></svg>`,
    },
    早餐: {
      en: 'Morning Table',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.6"/><path d="M12 5v1.5M12 17.5V19"/></svg>`,
    },
    点心: {
      en: 'Baking & Sweets',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-7-4.5L5 12v5Z"/><path d="M5 14h14"/><path d="M12 7.5V5"/></svg>`,
    },
    酱料: {
      en: 'Sauces & Dressings',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 6h7"/><path d="M7.5 9h9v8.5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V9Z"/><path d="M9.5 6v3M14.5 6v3"/><path d="M7.5 13.5h9"/></svg>`,
    },
    抹酱: {
      en: 'Spreads & Jams',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 6.5h7"/><path d="M7.5 9.5h9v8a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-8Z"/><path d="M9.5 14h5"/></svg>`,
    },
    饮品: {
      en: 'Drinks',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10h9.5v6a4.5 4.5 0 0 1-4.5 4.5h-.5A4.5 4.5 0 0 1 6 16v-6Z"/><path d="M15.5 11.5h2a2 2 0 0 1 0 4h-2"/><path d="M9.5 7c0-1 .8-1.5.8-2.5M12.5 7c0-1 .8-1.5.8-2.5"/></svg>`,
    },
  };
  const DEFAULT_CAT_ICON = CATEGORY_META['主菜'].icon;

  function resolveRemotePhoto(recipe) {
    if (!recipe || !recipe.image) return null;
    const raw = String(recipe.image).trim();
    if (/^(https?:\/\/|\/|data:image\/)/i.test(raw)) return raw;
    return null;
  }

  const els = {
    totalBadge: document.getElementById('total-badge'),
    viewCountAll: document.getElementById('view-count-all'),
    viewCountFav: document.getElementById('view-count-fav'),
    viewCountMade: document.getElementById('view-count-made'),
    shoppingCount: document.getElementById('nav-shopping-count'),
    viewButtons: Array.from(document.querySelectorAll('[data-view]')),
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    sortSelect: document.getElementById('sort-select'),
    categoryTabs: document.getElementById('category-tabs'),
    ledger: document.getElementById('recipe-ledger'),
    spotlightPhotoSlot: document.getElementById('spotlight-photo-slot'),
    spotlightLink: document.getElementById('spotlight-link'),
    spotlightSubtitle: document.getElementById('spotlight-subtitle'),
    spotlightDesc: document.getElementById('spotlight-desc'),
    spotlightMeta: document.getElementById('spotlight-meta'),
    spotlightReadBtn: document.getElementById('spotlight-read-btn'),
    shuffleBtn: document.getElementById('shuffle-btn'),
  };

  const state = {
    view: 'all',
    categoryId: 'all',
    query: '',
    sort: 'updated',
  };

  let currentSpotlight = null;

  function readLocalState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function getActiveRecords(local) {
    const archived = new Set(local.archived || []);
    return allRecords.filter((r) => !archived.has(r.legacyId));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseCalories(recipe) {
    const raw = recipe.nutrition && recipe.nutrition.calories;
    if (raw == null || raw === '') return null;
    const num = parseFloat(String(raw).replace(/[^\d.]/g, ''));
    return Number.isFinite(num) ? Math.round(num) : null;
  }

  function formatTimeParts(raw) {
    if (!raw) return { main: '', detail: '' };
    let text = String(raw).trim();
    if (/^(\d+)\s*hours?$/i.test(text)) text = text.replace(/^(\d+)\s*hours?$/i, '$1 小时');
    else if (/^(\d+)\s*minutes?$/i.test(text)) text = text.replace(/^(\d+)\s*minutes?$/i, '$1 分钟');
    const paren = text.match(/^([^（(]+)[（(](.+)[）)]$/);
    if (paren) {
      return { main: paren[1].trim(), detail: paren[2].trim() };
    }
    return { main: text, detail: '' };
  }

  async function renderSpotlightPhoto(pick, href) {
    const slot = els.spotlightPhotoSlot;
    if (!slot) return;
    const store = window.FamilyPhotoStore;
    const localPhoto = store ? await store.getPhoto(pick.slug) : null;
    if (!currentSpotlight || currentSpotlight.slug !== pick.slug) return;
    const photoUrl = localPhoto || resolveRemotePhoto(pick);

    if (photoUrl) {
      slot.classList.remove('is-empty');
      slot.innerHTML = `
        <a href="${href}" style="display:block;width:100%;height:100%;">
          <img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(pick.name)}" width="900" height="600">
        </a>
        <div class="photo-overlay-actions">
          <button type="button" class="photo-mini-btn" data-photo-action="upload">更换照片</button>
          ${localPhoto ? '<button type="button" class="photo-mini-btn" data-photo-action="remove">移除</button>' : ''}
        </div>
        <input type="file" accept="image/*" class="sr-only" data-photo-input>`;
    } else {
      slot.classList.add('is-empty');
      slot.innerHTML = `
        <button type="button" class="photo-upload-trigger" data-photo-action="upload">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="1.5"></rect>
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M8 5l1.5-2h5L16 5"></path>
          </svg>
          <span class="photo-upload-title">上传这道菜的实拍图</span>
          <span class="photo-upload-hint">点击选择或拖入照片 · 仅保存在当前浏览器</span>
        </button>
        <input type="file" accept="image/*" class="sr-only" data-photo-input>`;
    }

    const input = slot.querySelector('[data-photo-input]');
    const handleFile = async (file) => {
      if (!file || !store) return;
      try {
        const dataUrl = await store.compressImageFile(file);
        await store.savePhoto(pick.slug, dataUrl);
        renderSpotlightPhoto(pick, href);
      } catch {
        // Ignore invalid image files
      }
    };

    slot.querySelectorAll('[data-photo-action="upload"]').forEach((btn) => {
      btn.addEventListener('click', () => input && input.click());
    });
    const removeBtn = slot.querySelector('[data-photo-action="remove"]');
    if (removeBtn && store) {
      removeBtn.addEventListener('click', async () => {
        await store.deletePhoto(pick.slug);
        renderSpotlightPhoto(pick, href);
      });
    }
    if (input) {
      input.addEventListener('change', () => {
        if (input.files && input.files[0]) handleFile(input.files[0]);
      });
    }
    slot.ondragover = (e) => {
      e.preventDefault();
      slot.classList.add('is-dragover');
    };
    slot.ondragleave = () => slot.classList.remove('is-dragover');
    slot.ondrop = (e) => {
      e.preventDefault();
      slot.classList.remove('is-dragover');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleFile(file);
    };
  }

  function pickSpotlight(pool, preferFeatured = false) {
    if (!pool.length) return;
    let pick = null;
    if (preferFeatured) {
      pick =
        pool.find((r) => r.slug === 'guang-shi-zhu-hou-luo-bo-men-niu-nan') ||
        pool.find((r) => r.slug === 'bo-fen-cui-pi-zhao-shao-ji-tui') ||
        pool[0];
    } else {
      pick = pool[Math.floor(Math.random() * pool.length)];
      if (currentSpotlight && pool.length > 1) {
        for (let i = 0; i < 4 && pick.slug === currentSpotlight.slug; i++) {
          pick = pool[Math.floor(Math.random() * pool.length)];
        }
      }
    }
    currentSpotlight = pick;
    const href = `/g/family/r/${encodeURIComponent(pick.slug)}/`;
    const catName = (pick.recipeCategory && pick.recipeCategory[0] && pick.recipeCategory[0].name) || '主菜';
    const catEn = (CATEGORY_META[catName] && CATEGORY_META[catName].en) || 'Home Cooking';

    renderSpotlightPhoto(pick, href);
    els.spotlightLink.textContent = pick.name;
    els.spotlightLink.href = href;
    els.spotlightReadBtn.href = href;
    els.spotlightSubtitle.textContent = `今日一菜 · ${catName} / ${catEn}`;
    els.spotlightDesc.textContent = pick.description || '按家庭口味校准克数与火候，打开即可下厨。';

    const timeParts = formatTimeParts(pick.totalTime);
    const timeText = timeParts.main || '视火候调整';
    const timeSub = timeParts.detail || 'Prep & Cook';
    const servingsText = pick.recipeServings ? `${pick.recipeServings} 人份` : '家庭份';
    const kcal = parseCalories(pick);
    const kcalText = kcal != null ? `${kcal} kcal` : '未估算';

    els.spotlightMeta.innerHTML = `
      <div class="meta-cell">
        <dt>耗时：${escapeHtml(timeText)}</dt>
        <dd>${escapeHtml(timeSub)}</dd>
      </div>
      <div class="meta-cell">
        <dt>份量：${escapeHtml(servingsText)}</dt>
        <dd>Servings</dd>
      </div>
      <div class="meta-cell">
        <dt>热量：${escapeHtml(kcalText)}</dt>
        <dd>Per Serving</dd>
      </div>`;
  }

  function rankSearch(recipe, rawQuery) {
    const search = rawQuery.trim().toLowerCase();
    if (!search) return 0;
    const terms = (search.match(/"[^"]+"|'[^']+'|[^\s,，、]+/g) || []).map((t) =>
      t.replace(/^["']|["']$/g, '')
    );
    const hasMatch = (values, queries = terms) =>
      queries.some((term) => values.some((v) => String(v ?? '').toLowerCase().includes(term)));

    if (hasMatch([recipe.name], [search])) return 4;
    if (hasMatch([recipe.name])) return 3;
    const ingValues = (recipe.recipeIngredient || []).flatMap((i) => [
      i.food && i.food.name,
      i.note,
      i.originalText,
      i.display,
    ]);
    if (hasMatch(ingValues)) return 2;
    const bodyValues = [
      recipe.description,
      ...(recipe.recipeInstructions || []).flatMap((s) => [s.title, s.summary, s.text]),
      ...(recipe.notes || []).flatMap((n) => [n.title, n.text]),
    ];
    if (hasMatch(bodyValues)) return 1;
    return 0;
  }

  function renderCategoryTabs(activeRecords) {
    const counts = new Map();
    for (const r of activeRecords) {
      for (const c of r.recipeCategory || []) {
        counts.set(c.id, (counts.get(c.id) || 0) + 1);
      }
    }

    const sortedCats = [...allCategories]
      .filter((c) => (counts.get(c.id) || 0) > 0)
      .sort((a, b) => (counts.get(b.id) || 0) - (counts.get(a.id) || 0));

    const tabs = [
      { id: 'all', name: '全部章节', count: activeRecords.length },
      ...sortedCats.map((c) => ({ id: c.id, name: c.name, count: counts.get(c.id) || 0 })),
    ];

    els.categoryTabs.innerHTML = tabs
      .map(
        (t) => `
        <button
          type="button"
          class="cat-tab"
          role="tab"
          data-cat="${escapeHtml(t.id)}"
          aria-selected="${state.categoryId === t.id ? 'true' : 'false'}"
        >${escapeHtml(t.name)}<span class="cat-tab-count">${t.count}</span></button>`
      )
      .join('');
  }

  function extractMainIngredients(recipe) {
    const items = recipe.recipeIngredient || [];
    const skip = /^(盐|食盐|清水|水|冷水|热水|开水|食用油|植物油|油|白胡椒|黑胡椒|料酒|生抽|老抽|淀粉|玉米淀粉|糖|白糖|白砂糖)$/;
    const names = [];
    for (const item of items) {
      let name = (item.food && item.food.name) || '';
      if (!name) {
        const raw = String(item.display || item.note || item.originalText || '').trim();
        name = raw
          .replace(/^[\d.\-~～–]+\s*(g|kg|ml|mL|L|克|毫升|升|个|块|片|根|瓣|勺|大勺|小勺|茶匙|汤匙|碗|杯|把|棵|只|条|粒|段|张|袋|盒|瓶|斤|两)?\s*/i, '')
          .replace(/[（(].*$/, '')
          .trim();
      }
      if (!name || name.length > 10 || skip.test(name)) continue;
      if (!names.includes(name)) names.push(name);
      if (names.length >= 4) break;
    }
    return names.join(' · ');
  }

  function renderEntry(r, favSet, madeMap, showCat) {
    const cats = (r.recipeCategory || []).map((c) => c.name).join(' / ');
    const timeText = formatTimeParts(r.totalTime).main;
    const kcal = parseCalories(r);
    const servings = r.recipeServings ? `${r.recipeServings}人份` : '';
    const isFav = favSet.has(r.legacyId);
    const isMade = Boolean(madeMap[r.legacyId]);
    const remotePhoto = resolveRemotePhoto(r);
    const mainIngs = extractMainIngredients(r);

    const metaParts = [];
    if (showCat && cats) metaParts.push(`<span class="meta-cat">${escapeHtml(cats)}</span>`);
    if (timeText) metaParts.push(`<span>${escapeHtml(timeText)}</span>`);
    if (servings) metaParts.push(`<span>${escapeHtml(servings)}</span>`);
    if (kcal != null) metaParts.push(`<span>${kcal} kcal</span>`);

    const metaHtml = metaParts.join('<span class="meta-sep" aria-hidden="true">·</span>');

    const flags = [];
    if (isFav) flags.push('<span class="flag-fav">★</span>');
    if (isMade) flags.push('<span class="flag-made">做过</span>');

    const hasPhotoClass = remotePhoto ? ' has-photo' : '';
    const photoHtml = remotePhoto
      ? `<div class="menu-entry-photo"><img src="${escapeHtml(remotePhoto)}" alt="${escapeHtml(r.name)}" width="248" height="186" loading="lazy"></div>`
      : '';

    return `
      <a class="menu-entry${hasPhotoClass}" href="/g/family/r/${encodeURIComponent(r.slug)}/" data-entry-slug="${escapeHtml(r.slug)}">
        <div class="menu-entry-media" data-entry-media="${escapeHtml(r.slug)}">${photoHtml}</div>
        <div class="menu-entry-main">
          <div class="menu-entry-top">
            <h3 class="menu-entry-title">${escapeHtml(r.name)}</h3>
            ${flags.length ? `<span class="menu-entry-flags">${flags.join('')}</span>` : ''}
          </div>
          ${mainIngs ? `<p class="menu-entry-ings">${escapeHtml(mainIngs)}</p>` : ''}
          ${metaParts.length ? `<div class="menu-entry-meta">${metaHtml}</div>` : ''}
        </div>
        <span class="menu-entry-arrow" aria-hidden="true">&rarr;</span>
      </a>`;
  }

  async function hydrateEntryThumbnails() {
    const store = window.FamilyPhotoStore;
    if (!store) return;
    const slots = Array.from(els.ledger.querySelectorAll('[data-entry-media]'));
    await Promise.all(
      slots.map(async (media) => {
        const slug = media.dataset.entryMedia;
        if (!slug) return;
        const localPhoto = await store.getPhoto(slug);
        if (localPhoto && media.isConnected) {
          const entry = media.closest('.menu-entry');
          if (entry) entry.classList.add('has-photo');
          media.innerHTML = `<div class="menu-entry-photo"><img src="${escapeHtml(localPhoto)}" alt="" width="248" height="186" loading="lazy"></div>`;
        }
      })
    );
  }

  function render() {
    const local = readLocalState();
    const favSet = new Set(local.favorites || []);
    const madeMap = local.made || {};
    const activeRecords = getActiveRecords(local);

    if (!currentSpotlight) {
      pickSpotlight(activeRecords, true);
    }

    const favCount = activeRecords.filter((r) => favSet.has(r.legacyId)).length;
    const madeCount = activeRecords.filter((r) => Boolean(madeMap[r.legacyId])).length;

    els.totalBadge.textContent = `${activeRecords.length} 道私房菜`;
    els.viewCountAll.textContent = String(activeRecords.length);
    els.viewCountFav.textContent = String(favCount);
    els.viewCountMade.textContent = String(madeCount);
    if (els.shoppingCount) {
      try {
        const shop = JSON.parse(localStorage.getItem(SHOPPING_KEY) || '{}') || {};
        const count = shop.selected && typeof shop.selected === 'object' ? Object.keys(shop.selected).length : 0;
        els.shoppingCount.textContent = String(count);
      } catch {
        els.shoppingCount.textContent = '0';
      }
    }

    for (const btn of els.viewButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.view === state.view ? 'true' : 'false');
    }

    renderCategoryTabs(activeRecords);

    let list = activeRecords.filter((r) => {
      if (state.view === 'favorites' && !favSet.has(r.legacyId)) return false;
      if (state.view === 'made' && !madeMap[r.legacyId]) return false;
      if (state.view === 'unmade' && madeMap[r.legacyId]) return false;
      if (
        state.categoryId !== 'all' &&
        !(r.recipeCategory || []).some((c) => c.id === state.categoryId)
      ) {
        return false;
      }
      if (state.query.trim() && rankSearch(r, state.query) === 0) return false;
      return true;
    });

    if (state.sort === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    } else if (state.sort === 'calories') {
      list.sort((a, b) => {
        const ca = parseCalories(a);
        const cb = parseCalories(b);
        if (ca == null && cb == null) return 0;
        if (ca == null) return 1;
        if (cb == null) return -1;
        return ca - cb;
      });
    } else if (state.sort === 'made') {
      list.sort((a, b) =>
        String(madeMap[b.legacyId] || '').localeCompare(String(madeMap[a.legacyId] || ''))
      );
    } else {
      list.sort((a, b) =>
        String(b.updatedAt || b.createdAt || b.dateAdded || '').localeCompare(
          String(a.updatedAt || a.createdAt || a.dateAdded || '')
        )
      );
    }

    if (state.query.trim()) {
      list.sort((a, b) => rankSearch(b, state.query) - rankSearch(a, state.query));
    }

    if (list.length === 0) {
      els.ledger.innerHTML = `
        <div class="empty-state">
          <p>当前筛选条件下没有匹配的菜谱。</p>
          <button type="button" class="empty-state-action" id="reset-filters">重置筛选条件</button>
        </div>`;
      const resetBtn = document.getElementById('reset-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.view = 'all';
          state.categoryId = 'all';
          state.query = '';
          els.searchInput.value = '';
          els.searchClear.hidden = true;
          render();
        });
      }
      return;
    }

    const useChapters = state.categoryId === 'all' && !state.query.trim() && state.sort === 'updated';

    if (useChapters) {
      const grouped = new Map();
      for (const r of list) {
        const catName = (r.recipeCategory && r.recipeCategory[0] && r.recipeCategory[0].name) || '其他';
        if (!grouped.has(catName)) grouped.set(catName, []);
        grouped.get(catName).push(r);
      }

      const chapterOrder = ['主菜', '配菜', '主食', '汤羹', '早餐', '点心', '酱料', '抹酱', '饮品'];
      const sortedNames = [...grouped.keys()].sort((a, b) => {
        const ia = chapterOrder.indexOf(a);
        const ib = chapterOrder.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });

      els.ledger.innerHTML = sortedNames
        .map((catName) => {
          const items = grouped.get(catName);
          const en = (CATEGORY_META[catName] && CATEGORY_META[catName].en) || 'Archive';
          const icon = (CATEGORY_META[catName] && CATEGORY_META[catName].icon) || DEFAULT_CAT_ICON;
          return `
            <section class="chapter-section" aria-label="${escapeHtml(catName)}">
              <div class="chapter-head">
                <h2 class="section-h2">
                  <span class="chapter-icon" aria-hidden="true">${icon}</span>
                  <span>${escapeHtml(catName)}</span>
                  <span class="section-en">/ ${escapeHtml(en)}</span>
                </h2>
                <span class="chapter-count">${items.length} 道</span>
              </div>
              <div class="menu-grid">
                ${items.map((r) => renderEntry(r, favSet, madeMap, false)).join('')}
              </div>
            </section>`;
        })
        .join('');
    } else {
      const activeCat = allCategories.find((c) => c.id === state.categoryId);
      const heading = activeCat
        ? activeCat.name
        : state.query.trim()
        ? `搜索「${state.query.trim()}」`
        : '全部菜谱';
      const en = activeCat
        ? (CATEGORY_META[activeCat.name] && CATEGORY_META[activeCat.name].en) || 'Archive'
        : 'Search Results';
      const icon = activeCat
        ? (CATEGORY_META[activeCat.name] && CATEGORY_META[activeCat.name].icon) || DEFAULT_CAT_ICON
        : DEFAULT_CAT_ICON;

      els.ledger.innerHTML = `
        <section class="chapter-section">
          <div class="chapter-head">
            <h2 class="section-h2">
              <span class="chapter-icon" aria-hidden="true">${icon}</span>
              <span>${escapeHtml(heading)}</span>
              <span class="section-en">/ ${escapeHtml(en)}</span>
            </h2>
            <span class="chapter-count">${list.length} 道</span>
          </div>
          <div class="menu-grid">
            ${list.map((r) => renderEntry(r, favSet, madeMap, !activeCat)).join('')}
          </div>
        </section>`;
    }

    hydrateEntryThumbnails();
  }

  for (const btn of els.viewButtons) {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      render();
    });
  }

  els.categoryTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.cat-tab');
    if (!tab) return;
    state.categoryId = tab.dataset.cat;
    render();
  });

  els.searchInput.addEventListener('input', () => {
    state.query = els.searchInput.value;
    els.searchClear.hidden = state.query.length === 0;
    render();
  });

  els.searchClear.addEventListener('click', () => {
    state.query = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    els.searchInput.focus();
    render();
  });

  els.sortSelect.addEventListener('change', () => {
    state.sort = els.sortSelect.value;
    document.querySelectorAll('[data-sort-tab]').forEach((t) => {
      t.setAttribute('aria-selected', t.dataset.sortTab === state.sort ? 'true' : 'false');
    });
    render();
  });

  const mobileSortTabs = document.getElementById('mobile-sort-tabs');
  if (mobileSortTabs) {
    mobileSortTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sort-tab]');
      if (!btn) return;
      state.sort = btn.dataset.sortTab;
      els.sortSelect.value = state.sort;
      mobileSortTabs.querySelectorAll('[data-sort-tab]').forEach((t) => {
        t.setAttribute('aria-selected', t === btn ? 'true' : 'false');
      });
      render();
    });
  }

  els.shuffleBtn.addEventListener('click', () => {
    const local = readLocalState();
    pickSpotlight(getActiveRecords(local), false);
  });

  render();
})();
