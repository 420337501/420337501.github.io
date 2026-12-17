(() => {
  'use strict';

  const STORAGE_KEY = 'family-pasta-v1';
  const SHOPPING_KEY = 'family-shopping-list-v2';
  const DEFAULT_SLUG = 'bo-fen-cui-pi-zhao-shao-ji-tui';
  const catalog = window.FamilyCatalogData || { records: [] };
  const allRecords = Array.isArray(catalog.records) ? catalog.records : [];

  const CATEGORY_META = {
    主菜: { en: 'Main Dishes' },
    配菜: { en: 'Side & Skillet' },
    主食: { en: 'Rice & Noodles' },
    汤羹: { en: 'Soups & Broths' },
    早餐: { en: 'Morning Table' },
    点心: { en: 'Baking & Sweets' },
    酱料: { en: 'Sauces & Dressings' },
    抹酱: { en: 'Spreads & Jams' },
    饮品: { en: 'Drinks' },
  };

  function resolveRemotePhoto(recipe) {
    if (!recipe || !recipe.image) return null;
    const raw = String(recipe.image).trim();
    if (/^(https?:\/\/|\/|data:image\/)/i.test(raw)) return raw;
    return null;
  }

  const root = document.getElementById('recipe-root');
  const header = document.getElementById('site-header');
  const scrollTitle = document.getElementById('header-scroll-title');

  let wakeLock = null;

  function readLocalState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function writeLocalState(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function linkify(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(
      /(https?:\/\/[^\s<>"'）)]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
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

  function formatListTime(raw) {
    if (!raw) return '';
    const main = formatTimeParts(raw).main;
    if (!main) return '';
    if (/天|day/i.test(main)) {
      const dm = main.match(/(\d+)\s*天/);
      return dm ? `${dm[1]}天+` : '5天+';
    }
    const hm = main.match(/(\d+(?:\.\d+)?)\s*(?:小时|hours?)\s*(\d+)\s*(?:分钟|分|minutes?)/i);
    if (hm) {
      return `${Math.round(parseFloat(hm[1]) * 60 + parseInt(hm[2], 10))} 分钟`;
    }
    const hRange = main.match(/(\d+(?:\.\d+)?)\s*[-–—~～]\s*(\d+(?:\.\d+)?)\s*(?:小时|hours?)/i);
    if (hRange) {
      return `${Math.round(parseFloat(hRange[1]) * 60)}–${Math.round(parseFloat(hRange[2]) * 60)} 分钟`;
    }
    const hOnly = main.match(/(\d+(?:\.\d+)?)\s*(?:小时|hours?)/i);
    if (hOnly) {
      return `${Math.round(parseFloat(hOnly[1]) * 60)} 分钟`;
    }
    const mRange = main.match(/(\d+)\s*[-–—~～]\s*(\d+)\s*(?:分钟|分|minutes?)/i);
    if (mRange) {
      return `${mRange[1]}–${mRange[2]} 分钟`;
    }
    const mOnly = main.match(/(\d+)\s*(?:分钟|分|minutes?)/i);
    if (mOnly) {
      return `${mOnly[1]} 分钟`;
    }
    return main;
  }

  function formatDate(iso) {
    if (!iso) return '';
    const m = String(iso).match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : String(iso);
  }

  function formatNumber(n) {
    const rounded = Math.round(n * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, '');
  }

  function formatIngredientMenu(rawText, scale) {
    const text = String(rawText || '').trim();
    const match = text.match(
      /^(\d+(?:\.\d+)?)(?:\s*([–\-~～])\s*(\d+(?:\.\d+)?))?\s*(g|kg|ml|mL|L|克|毫升|升|个|块|片|根|瓣|勺|大勺|小勺|茶匙|汤匙|碗|杯|把|棵|只|条|粒|段|张|袋|盒|瓶|斤|两)?\s*(.*)$/
    );

    let amountHtml = '';
    let rest = text;

    if (match) {
      const n1 = parseFloat(match[1]);
      const sep = match[2] || '';
      const n2 = match[3] ? parseFloat(match[3]) : null;
      const unit = match[4] || '';
      rest = (match[5] || '').trim();

      const scaled1 = formatNumber(n1 * scale);
      const scaledAmount = n2 != null ? `${scaled1}${sep}${formatNumber(n2 * scale)}` : scaled1;
      const unitDisplay = unit ? ` ${unit}` : '';
      amountHtml = `<span class="ing-amount">${escapeHtml(scaledAmount + unitDisplay)}</span>`;
    }

    let mainName = rest;
    let subNote = '';
    const parenIdx = rest.indexOf('（');
    if (parenIdx > 0 && rest.endsWith('）')) {
      mainName = rest.slice(0, parenIdx).trim();
      subNote = rest
        .slice(parenIdx + 1, -1)
        .replace(/）\s*（/g, ' · ')
        .trim();
    }

    return `
      <span class="ing-content">
        <span class="ing-main-line">
          <span class="ing-name">${escapeHtml(mainName || rest)}</span>
          ${amountHtml}
        </span>
        ${subNote ? `<span class="ing-sub-note">${escapeHtml(subNote)}</span>` : ''}
      </span>`;
  }

  const pathMatch = location.pathname.match(/\/g\/family\/r\/([^/]+)/);
  const params = new URLSearchParams(location.search);
  const slug = (pathMatch ? decodeURIComponent(pathMatch[1]) : '') || params.get('slug') || DEFAULT_SLUG;
  const idx = allRecords.findIndex((r) => r.slug === slug);
  const recipe = idx >= 0 ? allRecords[idx] : allRecords[0];

  if (!recipe) {
    root.innerHTML = `
      <div class="empty-state">
        <p>未找到对应的菜谱数据。</p>
        <a class="empty-state-action" href="/g/family/">返回菜谱索引</a>
      </div>`;
    return;
  }

  document.title = `${recipe.name} · 家里的菜谱`;
  scrollTitle.textContent = recipe.name;

  let currentScale = 1;
  const checkedIngredients = new Set();
  const stepStates = new Map();

  function getPrevNext() {
    const i = allRecords.findIndex((r) => r.slug === recipe.slug);
    return {
      prev: i > 0 ? allRecords[i - 1] : null,
      next: i >= 0 && i < allRecords.length - 1 ? allRecords[i + 1] : null,
    };
  }

  function renderIngredientList() {
    const listEl = document.getElementById('ingredient-list');
    const progressEl = document.getElementById('ing-progress-text');
    const clearBtn = document.getElementById('ing-clear-btn');
    const scaleNotice = document.getElementById('scale-notice');
    const items = recipe.recipeIngredient || [];

    listEl.innerHTML = items
      .map((item, i) => {
        const raw = item.display || item.note || item.originalText || '';
        const checked = checkedIngredients.has(i);
        return `
          <li class="ingredient-item">
            <button
              type="button"
              class="ingredient-btn"
              data-ing-idx="${i}"
              aria-pressed="${checked ? 'true' : 'false'}"
            >
              <span class="check-dot" aria-hidden="true"></span>
              ${formatIngredientMenu(raw, currentScale)}
            </button>
          </li>`;
      })
      .join('');

    progressEl.textContent = `已备 ${checkedIngredients.size} / ${items.length}`;
    clearBtn.hidden = checkedIngredients.size === 0;

    if (scaleNotice) {
      if (currentScale !== 1) {
        const base = recipe.recipeServings ? `原 ${recipe.recipeServings} 人份` : '原配方';
        scaleNotice.textContent = `已按 ×${currentScale} 换算食材主用量，步骤与备注仍按${base}。`;
        scaleNotice.hidden = false;
      } else {
        scaleNotice.hidden = true;
      }
    }
  }

  function readShoppingState() {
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

  function writeShoppingState(next) {
    try {
      localStorage.setItem(SHOPPING_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  function renderHeaderActions() {
    const local = readLocalState();
    const isFav = (local.favorites || []).includes(recipe.legacyId);
    const madeDate = local.made && local.made[recipe.legacyId];
    const shop = readShoppingState();
    const inShop = Boolean(shop.selected[recipe.slug]);

    const favBtn = document.getElementById('btn-fav');
    const madeBtn = document.getElementById('btn-made');
    const shopBtn = document.getElementById('btn-shop');
    const navShopCount = document.getElementById('nav-shopping-count');
    if (favBtn) {
      favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
      favBtn.textContent = isFav ? '★ 已收藏' : '☆ 收藏';
    }
    if (madeBtn) {
      madeBtn.setAttribute('aria-pressed', madeDate ? 'true' : 'false');
      madeBtn.textContent = madeDate ? `做过 (${formatDate(madeDate)})` : '标记做过';
    }
    if (shopBtn) {
      shopBtn.setAttribute('aria-pressed', inShop ? 'true' : 'false');
      shopBtn.textContent = inShop ? '✓ 已在买菜清单' : '＋ 加入买菜清单';
    }
    if (navShopCount) {
      navShopCount.textContent = String(Object.keys(shop.selected).length);
    }
  }

  async function toggleWakeLock(btn) {
    if (!('wakeLock' in navigator)) {
      btn.textContent = '浏览器不支持常亮';
      return;
    }
    try {
      if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = '屏幕常亮';
      } else {
        wakeLock = await navigator.wakeLock.request('screen');
        btn.setAttribute('aria-pressed', 'true');
        btn.textContent = '已保持常亮';
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
          btn.setAttribute('aria-pressed', 'false');
          btn.textContent = '屏幕常亮';
        });
      }
    } catch {
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = '屏幕常亮';
    }
  }

  function buildPage() {
    const catName = (recipe.recipeCategory && recipe.recipeCategory[0] && recipe.recipeCategory[0].name) || '主菜';
    const catEn = (CATEGORY_META[catName] && CATEGORY_META[catName].en) || 'Home Recipe';
    const allCats = (recipe.recipeCategory || []).map((c) => c.name).join(' / ') || catName;
    const timeParts = formatTimeParts(recipe.totalTime);
    const timeText = formatListTime(recipe.totalTime) || '视火候调整';
    const timeSub = timeParts.detail || 'Prep & Cook';
    const servingsText = recipe.recipeServings ? `${recipe.recipeServings} 人份` : '家庭份';
    const updatedText = formatDate(recipe.updatedAt || recipe.dateAdded);
    const nut = recipe.nutrition || {};
    const hasNutrition =
      nut.calories || nut.proteinContent || nut.fatContent || nut.carbohydrateContent;
    const kcalText = nut.calories ? `${nut.calories} kcal` : '未估算';

    const subtitleParts = [`${allCats} / ${catEn}`];
    if (updatedText) subtitleParts.push(`更新 ${updatedText}`);

    const nutritionHtml = hasNutrition
      ? `
        <div class="nutrition-ledger" aria-label="每人份营养估算">
          <p class="nutrition-heading">每人份营养估算 / Nutrition</p>
          <dl class="nutrition-rows">
            <div class="nutrition-row"><dt>热量</dt><dd>${nut.calories ? `${escapeHtml(nut.calories)} kcal` : '未计'}</dd></div>
            <div class="nutrition-row"><dt>蛋白质</dt><dd>${nut.proteinContent ? `${escapeHtml(nut.proteinContent)} g` : '未计'}</dd></div>
            <div class="nutrition-row"><dt>脂肪</dt><dd>${nut.fatContent ? `${escapeHtml(nut.fatContent)} g` : '未计'}</dd></div>
            <div class="nutrition-row"><dt>碳水</dt><dd>${nut.carbohydrateContent ? `${escapeHtml(nut.carbohydrateContent)} g` : '未计'}</dd></div>
          </dl>
        </div>`
      : '';

    const steps = recipe.recipeInstructions || [];
    const stepsHtml = steps
      .map((s, i) => {
        const num = String(i + 1).padStart(2, '0');
        const heading = s.summary || s.title || '';
        return `
          <li class="step-item" data-step-idx="${i}">
            <span class="step-num">${num}</span>
            <div class="step-body">
              ${heading ? `<p class="step-summary">${escapeHtml(heading)}</p>` : ''}
              <p class="step-text">${escapeHtml(s.text || '')}</p>
            </div>
          </li>`;
      })
      .join('');

    const notes = recipe.notes || [];
    const notesHtml = notes.length
      ? `
        <section class="notes-section" id="sec-notes" aria-label="研发记录与备注">
          <div class="col-head">
            <h2 class="section-h2">
              <span class="section-dot" aria-hidden="true">•</span>
              <span>备注</span>
              <span class="section-en">/ Notes</span>
            </h2>
          </div>
          <div class="notes-list">
            ${notes
              .map(
                (n) => `
              <details class="note-accordion">
                <summary>${escapeHtml(n.title || '补充说明')}</summary>
                <div class="note-body">
                  <p class="note-text">${linkify(n.text || '')}</p>
                </div>
              </details>`
              )
              .join('')}
          </div>
        </section>`
      : '';

    const { prev, next } = getPrevNext();
    const pagerHtml = `
      <nav class="recipe-pager" aria-label="相邻菜谱">
        ${
          prev
            ? `<a class="pager-link" href="/g/family/r/${encodeURIComponent(prev.slug)}/">&larr; ${escapeHtml(prev.name)}</a>`
            : '<span></span>'
        }
        ${
          next
            ? `<a class="pager-link" href="/g/family/r/${encodeURIComponent(next.slug)}/">${escapeHtml(next.name)} &rarr;</a>`
            : '<span></span>'
        }
      </nav>`;

    const servingsSuffix = recipe.recipeServings ? `(${recipe.recipeServings}人份)` : '';

    root.innerHTML = `
      <article>
        <header class="editorial-hero">
          <div class="hero-photo-frame" id="recipe-photo-slot"></div>

          <div class="hero-copy">
            <h1 class="hero-title">${escapeHtml(recipe.name)}</h1>
            <p class="mobile-meta-line">${escapeHtml([allCats, timeText, servingsText].filter(Boolean).join(' · '))}</p>
            <p class="hero-subtitle">${escapeHtml(subtitleParts.join(' · '))}</p>
            ${recipe.description ? `<p class="hero-desc">${escapeHtml(recipe.description)}</p>` : ''}

            <dl class="meta-strip" aria-label="菜谱概览">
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
              </div>
            </dl>

            <div class="hero-actions">
              <button type="button" id="btn-shop" class="action-toggle is-shop" aria-pressed="false">＋ 加入买菜清单</button>
              <button type="button" id="btn-fav" class="action-toggle is-fav" aria-pressed="false">☆ 收藏</button>
              <button type="button" id="btn-made" class="action-toggle is-made" aria-pressed="false">标记做过</button>
              <button type="button" id="btn-wake" class="action-toggle is-wake" aria-pressed="false">屏幕常亮</button>
            </div>
          </div>
        </header>

        <nav class="mobile-jump-bar" aria-label="页内快速定位">
          <div class="segmented">
            <a class="segmented-item is-active" href="#sec-ingredients" data-jump="sec-ingredients">材料 (${(recipe.recipeIngredient || []).length})</a>
            <a class="segmented-item" href="#sec-steps" data-jump="sec-steps">做法 (${steps.length})</a>
            ${notes.length ? `<a class="segmented-item" href="#sec-notes" data-jump="sec-notes">备注 (${notes.length})</a>` : ''}
          </div>
        </nav>

        <div class="recipe-spread">
          <aside class="ingredients-col" id="sec-ingredients" aria-label="材料与克数">
            <div class="col-head">
              <h2 class="section-h2">
                <span class="section-dot" aria-hidden="true">•</span>
                <span>材料</span>
                <span class="section-en">/ Ingredients ${escapeHtml(servingsSuffix)}</span>
              </h2>
            </div>

            ${recipe.recipeYield ? `<p class="yield-note">${escapeHtml(recipe.recipeYield)}</p>` : ''}

            <div class="scale-bar">
              <span class="scale-label">份量倍率</span>
              <div class="segmented" role="group" aria-label="份量倍率">
                <button type="button" class="segmented-item" data-scale="0.5" aria-pressed="false">0.5×</button>
                <button type="button" class="segmented-item" data-scale="1" aria-pressed="true">1×</button>
                <button type="button" class="segmented-item" data-scale="1.5" aria-pressed="false">1.5×</button>
                <button type="button" class="segmented-item" data-scale="2" aria-pressed="false">2×</button>
              </div>
            </div>
            <p class="scale-notice" id="scale-notice" hidden></p>

            <ul class="ingredient-list" id="ingredient-list"></ul>

            <div class="ing-progress">
              <span id="ing-progress-text">已备 0 / ${(recipe.recipeIngredient || []).length}</span>
              <button type="button" class="text-action" id="ing-clear-btn" hidden>清空勾选</button>
            </div>

            ${nutritionHtml}
          </aside>

          <div class="steps-col">
            <section id="sec-steps" aria-label="制作步骤">
              <div class="col-head">
                <h2 class="section-h2">
                  <span class="section-dot" aria-hidden="true">•</span>
                  <span>做法</span>
                  <span class="section-en">/ Method</span>
                </h2>
                <span class="steps-hint">点击步骤标记进度</span>
              </div>
              <ol class="step-list" id="step-list">${stepsHtml}</ol>
            </section>
            ${notesHtml}
            ${pagerHtml}
          </div>
        </div>
      </article>`;

    renderHeaderActions();
    renderIngredientList();

    async function renderRecipePhoto() {
      const slot = document.getElementById('recipe-photo-slot');
      if (!slot) return;
      const store = window.FamilyPhotoStore;
      const localPhoto = store ? await store.getPhoto(recipe.slug) : null;
      const photoUrl = localPhoto || resolveRemotePhoto(recipe);

      if (photoUrl) {
        slot.classList.remove('is-empty');
        slot.innerHTML = `
          <img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(recipe.name)}" width="900" height="600">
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
          await store.savePhoto(recipe.slug, dataUrl);
          renderRecipePhoto();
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
          await store.deletePhoto(recipe.slug);
          renderRecipePhoto();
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

    renderRecipePhoto();

    const shopBtn = document.getElementById('btn-shop');
    if (shopBtn) {
      shopBtn.addEventListener('click', () => {
        const shop = readShoppingState();
        if (shop.selected[recipe.slug]) {
          delete shop.selected[recipe.slug];
        } else {
          shop.selected[recipe.slug] = currentScale || 1;
        }
        writeShoppingState(shop);
        renderHeaderActions();
      });
    }

    document.getElementById('btn-fav').addEventListener('click', () => {
      const local = readLocalState();
      const set = new Set(local.favorites || []);
      if (set.has(recipe.legacyId)) set.delete(recipe.legacyId);
      else set.add(recipe.legacyId);
      local.favorites = [...set];
      writeLocalState(local);
      renderHeaderActions();
    });

    document.getElementById('btn-made').addEventListener('click', () => {
      const local = readLocalState();
      local.made = local.made || {};
      if (local.made[recipe.legacyId]) {
        delete local.made[recipe.legacyId];
      } else {
        local.made[recipe.legacyId] = new Date().toISOString();
      }
      writeLocalState(local);
      renderHeaderActions();
    });

    const wakeBtn = document.getElementById('btn-wake');
    if (wakeBtn) {
      wakeBtn.addEventListener('click', () => toggleWakeLock(wakeBtn));
    }

    const scaleBtns = Array.from(document.querySelectorAll('[data-scale]'));
    for (const btn of scaleBtns) {
      btn.addEventListener('click', () => {
        currentScale = parseFloat(btn.dataset.scale) || 1;
        for (const b of scaleBtns) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        }
        renderIngredientList();
      });
    }

    document.getElementById('ingredient-list').addEventListener('click', (e) => {
      const btn = e.target.closest('.ingredient-btn');
      if (!btn) return;
      const i = Number(btn.dataset.ingIdx);
      if (checkedIngredients.has(i)) checkedIngredients.delete(i);
      else checkedIngredients.add(i);
      renderIngredientList();
    });

    document.getElementById('ing-clear-btn').addEventListener('click', () => {
      checkedIngredients.clear();
      renderIngredientList();
    });

    document.getElementById('step-list').addEventListener('click', (e) => {
      const item = e.target.closest('.step-item');
      if (!item) return;
      const i = Number(item.dataset.stepIdx);
      const cur = stepStates.get(i);
      if (!cur) {
        stepStates.set(i, 'active');
        item.classList.add('is-active');
        item.classList.remove('is-done');
      } else if (cur === 'active') {
        stepStates.set(i, 'done');
        item.classList.remove('is-active');
        item.classList.add('is-done');
      } else {
        stepStates.delete(i);
        item.classList.remove('is-active', 'is-done');
      }
    });

    const jumpLinks = Array.from(document.querySelectorAll('[data-jump]'));
    const setActiveJump = (id) => {
      for (const l of jumpLinks) {
        l.classList.toggle('is-active', l.dataset.jump === id);
      }
    };
    for (const link of jumpLinks) {
      link.addEventListener('click', () => setActiveJump(link.dataset.jump));
    }

    const spyTargets = ['sec-ingredients', 'sec-steps', 'sec-notes']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (spyTargets.length) {
      const updateScrollSpy = () => {
        const threshold = 175;
        let activeId = spyTargets[0].id;
        for (const el of spyTargets) {
          if (el.getBoundingClientRect().top <= threshold) {
            activeId = el.id;
          }
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
          activeId = spyTargets[spyTargets.length - 1].id;
        }
        setActiveJump(activeId);
      };
      window.addEventListener('scroll', updateScrollSpy, { passive: true });
      updateScrollSpy();
    }

    const titleEl = root.querySelector('.hero-title');
    if (titleEl && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          header.classList.toggle('is-scrolled', !entries[0].isIntersecting);
        },
        { rootMargin: '-76px 0px 0px 0px', threshold: 0 }
      );
      observer.observe(titleEl);
    }
  }

  buildPage();
})();
