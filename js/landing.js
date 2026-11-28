/**
 * Urmi's Approach — Landing Page Dynamic Behavior & Scroll Effects
 */
(function () {
  function initScrollEffects() {
    const progressEl = document.getElementById('scroll-progress');
    const parallaxEl = document.querySelector('[data-parallax]');

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressEl && docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        progressEl.style.width = `${pct}%`;
      }
      if (parallaxEl && window.innerWidth > 980) {
        const offset = Math.min(36, scrollTop * 0.06);
        parallaxEl.style.transform = `translateY(${offset}px)`;
      } else if (parallaxEl) {
        parallaxEl.style.transform = '';
      }
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function applySettingsToDom(settings) {
    if (!settings) return;
    document.querySelectorAll('[data-brand-name]').forEach((el) => {
      el.textContent = settings.business_name || "Urmi's Approach";
    });
    document.querySelectorAll('[data-founder-name]').forEach((el) => {
      el.textContent = settings.founder_name || 'Urmi';
    });
    document.querySelectorAll('[data-studio-location]').forEach((el) => {
      el.textContent = settings.studio_location || 'Dhaka, Bangladesh';
    });
    window.UrmiCart.initFloatingContact(settings);
  }

  const t = (k, v) => (window.UrmiI18n ? window.UrmiI18n.t(k, v) : k);
  let cachedProducts = [];
  let cachedSettings = {};

  function renderFeaturedSection(products, settings) {
    const container = document.getElementById('featured-container');
    if (!container) return;
    const sym = (settings && settings.currency_symbol) || '৳';

    const featured = products.filter((p) => p.featured).slice(0, 4);
    const displayList = featured.length > 0 ? featured : products.slice(0, 4);

    if (displayList.length === 0) {
      // Catalog intentionally starts empty until Admin uploads products
      container.innerHTML = `
        <div class="moodboard-shell">
          <div>
            <span class="pill-tag pill-sage" style="margin-bottom:0.85rem;">${escapeHtml(t('moodboardPill'))}</span>
            <h3 class="heading-serif" style="font-size:1.75rem;margin-bottom:0.75rem;">
              ${escapeHtml(t('moodboardTitle'))}
            </h3>
            <p style="color:var(--ink-secondary);margin-bottom:1.5rem;">
              ${escapeHtml(t('moodboardDesc'))}
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
              <a href="products.html" class="btn btn-primary">${escapeHtml(t('moodboardBtnProducts'))}</a>
              <a href="admin.html" class="btn btn-outline">${escapeHtml(t('moodboardBtnAdmin'))}</a>
            </div>
          </div>
          <div class="moodboard-gallery" aria-label="Curated skincare moodboard">
            <div class="moodboard-tile">
              <img src="Products/WhatsApp Image 2026-11-28 at 8.20.05 PM.jpeg" alt="Gentle Rice Cleansing Inspiration">
            </div>
            <div class="moodboard-tile">
              <img src="Products/WhatsApp Image 2026-11-28 at 8.20.50 PM.jpeg" alt="Soothing Botanical Serum Inspiration">
            </div>
            <div class="moodboard-tile">
              <img src="Products/WhatsApp Image 2026-11-28 at 8.22.03 PM.jpeg" alt="Barrier Relief Cream Inspiration">
            </div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="featured-grid">
        ${displayList.map((p) => {
          const isInStock = p.in_stock !== false;
          return `
            <article class="editorial-product-card">
              <a href="products.html" class="editorial-card-img">
                <img src="${escapeAttr(p.image_url)}" alt="${escapeAttr(p.name)}" loading="lazy">
              </a>
              <span class="editorial-card-brand">${escapeHtml(p.brand || p.category)}</span>
              <h3 class="editorial-card-title">${escapeHtml(p.name)}</h3>
              <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.6rem;">
                ${p.skin_concern ? `<span class="pill-tag pill-sage">${escapeHtml(p.skin_concern)}</span>` : ''}
                <span class="pill-tag" style="background:${isInStock ? 'var(--accent-sage-soft)' : '#fde8e8'};color:${isInStock ? 'var(--accent-sage)' : '#b91c1c'};">
                  ${escapeHtml(isInStock ? t('inStock') : t('outOfStock'))}
                </span>
              </div>
              <div class="editorial-card-footer">
                <span class="editorial-price">${window.UrmiCart.formatMoney(p.price, sym)}</span>
                ${isInStock
                  ? `<button class="btn btn-primary btn-sm" data-quick-add="${escapeAttr(p.id)}">${escapeHtml(t('addToBag'))}</button>`
                  : `<button class="btn btn-outline btn-sm" disabled style="opacity:0.65;cursor:not-allowed;">${escapeHtml(t('outOfStock'))}</button>`
                }
              </div>
            </article>
          `;
        }).join('')}
      </div>
      <div style="text-align:center;margin-top:2.25rem;">
        <a href="products.html" class="btn btn-outline">${escapeHtml(t('exploreFullCatalog', { count: products.length }))}</a>
      </div>
    `;

    container.querySelectorAll('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = products.find((item) => item.id === btn.dataset.quickAdd);
        if (prod) {
          window.UrmiCart.addItem(prod, 1);
          window.UrmiCart.showToast(t('toastAdded', { name: prod.name }));
        }
      });
    });
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  async function init() {
    const yearEl = document.getElementById('year-now');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    initScrollEffects();

    const featuredEl = document.getElementById('featured-container');
    if (featuredEl) {
      featuredEl.innerHTML = `<div class="section-loader"><span class="spinner spinner-lg"></span><span>${escapeHtml(t('loadingHighlights'))}</span></div>`;
    }

    try {
      const [settings, products] = await Promise.all([
        window.UrmiDB.getSettings(),
        window.UrmiDB.getProducts()
      ]);

      cachedSettings = settings;
      cachedProducts = products;

      applySettingsToDom(settings);
      renderFeaturedSection(products, settings);

      window.addEventListener('urmi:lang-changed', () => {
        applySettingsToDom(cachedSettings);
        renderFeaturedSection(cachedProducts, cachedSettings);
      });
    } finally {
      window.UrmiCart.hidePageLoader();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
