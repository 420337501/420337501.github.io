(() => {
  'use strict';

  const SCHEME_KEY = 'family-color-scheme';
  const SKIN_KEY = 'family-ui-skin';
  const ASSET_VER = '20261223a';
  const mql = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedScheme() {
    try {
      const v = localStorage.getItem(SCHEME_KEY);
      return v === 'dark' || v === 'light' ? v : null;
    } catch {
      return null;
    }
  }

  function resolveScheme() {
    const saved = getSavedScheme();
    if (saved) return saved;
    return mql && mql.matches ? 'dark' : 'light';
  }

  function resolveSkin() {
    try {
      const qp = new URLSearchParams(window.location.search).get('skin');
      if (qp === 'newyear' || qp === 'editorial' || qp === 'default') {
        const normalized = qp === 'newyear' ? 'newyear' : 'editorial';
        try { localStorage.setItem(SKIN_KEY, normalized); } catch {}
        return normalized;
      }
    } catch {}
    try {
      const saved = localStorage.getItem(SKIN_KEY);
      if (saved === 'newyear' || saved === 'editorial') return saved;
    } catch {}
    return 'newyear';
  }

  function ensureNewYearAssets() {
    const head = document.head;
    if (!head) return;
    if (!document.querySelector('link[href*="newyear-skin.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `/newyear-skin.css?v=${ASSET_VER}`;
      head.appendChild(link);
    }
    if (!document.querySelector('script[src*="newyear-illustrations.js"]')) {
      const s1 = document.createElement('script');
      s1.defer = true;
      s1.src = `/newyear-illustrations.js?v=${ASSET_VER}`;
      head.appendChild(s1);
    }
    if (!document.querySelector('script[src*="newyear-skin.js"]')) {
      const s2 = document.createElement('script');
      s2.defer = true;
      s2.src = `/newyear-skin.js?v=${ASSET_VER}`;
      head.appendChild(s2);
    }
  }

  function updateMetaColor(scheme, skin) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    if (skin === 'newyear') {
      meta.setAttribute('content', '#AC433A');
    } else {
      meta.setAttribute('content', scheme === 'dark' ? '#181614' : '#F4F0E8');
    }
  }

  function syncThemeButtons(theme) {
    const isDark = theme === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? '切换到浅色模式' : '切换到深色模式');
      btn.setAttribute('title', isDark ? '切换到浅色模式' : '切换到深色模式');
      btn.innerHTML = isDark
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    });
  }

  function applyTheme(theme) {
    const skin = document.documentElement.getAttribute('data-skin') === 'newyear' ? 'newyear' : 'editorial';
    document.documentElement.setAttribute('data-color-scheme', theme);
    updateMetaColor(theme, skin);
    syncThemeButtons(theme);
  }

  function setSkin(nextSkin, opts) {
    const normalized = nextSkin === 'newyear' ? 'newyear' : 'editorial';
    try { localStorage.setItem(SKIN_KEY, normalized); } catch {}
    if (normalized === 'newyear') {
      document.documentElement.setAttribute('data-skin', 'newyear');
    } else {
      document.documentElement.removeAttribute('data-skin');
    }
    const scheme = document.documentElement.getAttribute('data-color-scheme') || resolveScheme();
    updateMetaColor(scheme, normalized);

    if (opts && opts.reloadForSync) {
      window.location.reload();
      return;
    }
    window.dispatchEvent(new CustomEvent('family:skinchange', { detail: { skin: normalized } }));
  }

  // Synchronous head initialization to eliminate FOUC
  const initialSkin = resolveSkin();
  const initialScheme = resolveScheme();
  if (initialSkin === 'newyear') {
    document.documentElement.setAttribute('data-skin', 'newyear');
  }
  document.documentElement.setAttribute('data-color-scheme', initialScheme);
  updateMetaColor(initialScheme, initialSkin);
  ensureNewYearAssets();

  window.FamilySkinManager = {
    getSkin: () => (document.documentElement.getAttribute('data-skin') === 'newyear' ? 'newyear' : 'editorial'),
    setSkin,
  };

  if (mql && mql.addEventListener) {
    mql.addEventListener('change', () => {
      if (!getSavedScheme()) applyTheme(resolveScheme());
    });
  }

  function injectEditorialSwitchButtons() {
    document.querySelectorAll('[data-theme-toggle]').forEach((themeBtn) => {
      const parent = themeBtn.parentElement;
      if (!parent || parent.querySelector('[data-editorial-skin-btn]')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skin-switch-editorial-btn';
      btn.setAttribute('data-editorial-skin-btn', 'true');
      btn.setAttribute('title', '切换到新春年味画报皮肤');
      btn.setAttribute('aria-label', '切换到新春年味画报皮肤');
      btn.textContent = '新春版';
      btn.addEventListener('click', () => setSkin('newyear'));
      parent.insertBefore(btn, themeBtn);
    });
  }

  function bind() {
    syncThemeButtons(resolveScheme());
    injectEditorialSwitchButtons();
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-color-scheme') === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(SCHEME_KEY, next); } catch {}
        applyTheme(next);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
