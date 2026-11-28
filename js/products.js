/**
 * Urmi's Approach — Products Catalog, Price Filter, Order Bill & WhatsApp Redirect
 */
(function () {
  const t = (k, v) => (window.UrmiI18n ? window.UrmiI18n.t(k, v) : k);
  const tCat = (c) => (window.UrmiI18n ? window.UrmiI18n.tCat(c) : c);

  let allProducts = [];
  let settings = {};
  let activeCategory = 'All';
  let searchQuery = '';
  let minPrice = null;
  let maxPrice = null;
  let sortBy = 'featured';
  let sliderCeiling = 5000;

  const STANDARD_CATEGORIES = [
    'All',
    'Cleansers',
    'Serums',
    'Moisturizers',
    'Sunscreens',
    'Kits & Sets',
    'Hair & Body',
    'Fragrance & Lip'
  ];

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function applySettings() {
    document.querySelectorAll('[data-brand-name]').forEach((el) => {
      el.textContent = settings.business_name || "Urmi's Approach";
    });
    document.querySelectorAll('[data-studio-location]').forEach((el) => {
      el.textContent = settings.studio_location || 'Dhaka, Bangladesh';
    });
    window.UrmiCart.initFloatingContact(settings);

    const sym = settings.currency_symbol || '৳';
    const presets = document.getElementById('budget-presets');
    if (presets) {
      presets.innerHTML = `
        <button class="budget-chip active" data-min="" data-max="">${escapeHtml(t('allPrices'))}</button>
        <button class="budget-chip" data-min="0" data-max="1000">${escapeHtml(t('underPrice', { sym }))}</button>
        <button class="budget-chip" data-min="1000" data-max="2000">${escapeHtml(t('midPrice', { sym }))}</button>
        <button class="budget-chip" data-min="2000" data-max="">${escapeHtml(t('abovePrice', { sym }))}</button>
      `;
      bindPresetClicks();
    }
  }

  function renderCategoryPills() {
    const container = document.getElementById('category-pills');
    if (!container) return;
    const dynamicCats = new Set(STANDARD_CATEGORIES);
    allProducts.forEach((p) => {
      if (p.category) dynamicCats.add(p.category);
    });

    container.innerHTML = Array.from(dynamicCats)
      .map((cat) => `
        <button class="filter-pill ${activeCategory === cat ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
          ${escapeHtml(tCat(cat))}
        </button>
      `).join('');

    container.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        renderCategoryPills();
        renderProducts();
      });
    });
  }

  function configurePriceSlider() {
    const highest = allProducts.reduce((m, p) => Math.max(m, Number(p.price || 0)), 0);
    sliderCeiling = highest > 0 ? Math.ceil(highest / 500) * 500 : 5000;
    const slider = document.getElementById('max-price-slider');
    if (slider) {
      slider.max = String(sliderCeiling);
      slider.value = String(sliderCeiling);
    }
    updateSliderReadout();
  }

  function updateSliderReadout() {
    const el = document.getElementById('slider-readout');
    if (!el) return;
    const sym = settings.currency_symbol || '৳';
    el.textContent = maxPrice === null || maxPrice >= sliderCeiling
      ? t('allLabel')
      : t('upToPrice', { price: window.UrmiCart.formatMoney(maxPrice, sym) });
  }

  function getFilteredProducts() {
    const q = searchQuery.trim().toLowerCase();
    let list = allProducts.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      const price = Number(p.price || 0);
      if (minPrice !== null && price < minPrice) return false;
      if (maxPrice !== null && price > maxPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.skin_concern} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'newest') {
      list.sort((a, b) => String(b.created_at || b.id).localeCompare(String(a.created_at || a.id)));
    } else {
      list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (a.sort_order || 99) - (b.sort_order || 99));
    }
    return list;
  }

  function renderProducts() {
    const container = document.getElementById('products-grid-container');
    const countBadge = document.getElementById('catalog-count-badge');
    if (!container) return;
    const sym = settings.currency_symbol || '৳';

    // When catalog has zero products uploaded yet
    if (allProducts.length === 0) {
      if (countBadge) countBadge.textContent = t('productsCountZero');
      container.innerHTML = `
        <div class="empty-catalog-card">
          <img src="logo/547180677_1314727680556641_526998958960597023_n.jpg" alt="Urmi's Approach Logo">
          <span class="eyebrow" style="justify-content:center;margin-bottom:0.75rem;">${escapeHtml(t('emptyCatalogEyebrow'))}</span>
          <h2 class="heading-serif" style="font-size:1.85rem;margin-bottom:0.65rem;">
            ${escapeHtml(t('emptyCatalogTitle'))}
          </h2>
          <p style="color:var(--ink-secondary);max-width:480px;margin:0 auto 1.5rem;">
            ${escapeHtml(t('emptyCatalogDesc'))}
          </p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.85rem;">
            <a href="admin.html" class="btn btn-primary">${escapeHtml(t('emptyCatalogBtnAdmin'))}</a>
            <a href="index.html" class="btn btn-outline">${escapeHtml(t('emptyCatalogBtnHome'))}</a>
          </div>
        </div>
      `;
      return;
    }

    const filtered = getFilteredProducts();
    if (countBadge) {
      const unit = filtered.length === 1 ? t('productSingular') : t('productPlural');
      countBadge.textContent = t('productsCountAvailable', { count: filtered.length, unit });
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-catalog-card">
          <h3 class="heading-serif" style="font-size:1.55rem;margin-bottom:0.5rem;">${escapeHtml(t('noMatchTitle'))}</h3>
          <p style="color:var(--ink-secondary);margin-bottom:1.25rem;">${escapeHtml(t('noMatchDesc'))}</p>
          <button class="btn btn-outline" id="reset-filters-btn">${escapeHtml(t('resetFiltersBtn'))}</button>
        </div>
      `;
      document.getElementById('reset-filters-btn')?.addEventListener('click', resetFilters);
      return;
    }

    const cart = window.UrmiCart.getCart();

    container.innerHTML = `
      <div class="products-grid">
        ${filtered.map((p) => {
          const inBag = cart.find((item) => item.id === p.id);
          const isInStock = p.in_stock !== false;
          return `
            <article class="product-card ${isInStock ? '' : 'is-out-of-stock'}" data-product-card="${escapeHtml(p.id)}">
              ${p.badge ? `<span class="product-badge-top">${escapeHtml(p.badge)}</span>` : ''}
              <div class="product-thumb-wrap" data-quick-view="${escapeHtml(p.id)}">
                <img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy">
              </div>
              <div class="product-meta-row">
                <span class="product-brand">${escapeHtml(p.brand || tCat(p.category))}</span>
                ${p.size ? `<span class="product-size">${escapeHtml(p.size)}</span>` : ''}
              </div>
              <h3 class="product-name" data-quick-view="${escapeHtml(p.id)}">${escapeHtml(p.name)}</h3>
              ${p.skin_concern ? `<span class="pill-tag pill-sage" style="align-self:flex-start;margin-bottom:0.5rem;">${escapeHtml(p.skin_concern)}</span>` : ''}
              ${p.description ? `<p class="product-desc-clamp">${escapeHtml(p.description)}</p>` : ''}
              <div class="product-price-row">
                <span class="product-price">${window.UrmiCart.formatMoney(p.price, sym)}</span>
                ${p.compare_price && Number(p.compare_price) > Number(p.price)
                  ? `<span class="product-compare">${window.UrmiCart.formatMoney(p.compare_price, sym)}</span>`
                  : ''}
                <span class="stock-pill ${isInStock ? 'stock-in' : 'stock-out'}">${escapeHtml(isInStock ? t('inStock') : t('outOfStock'))}</span>
              </div>
              <div class="product-card-actions">
                ${!isInStock
                  ? `<button class="btn btn-outline btn-sm" disabled style="grid-column:1 / -1;opacity:0.65;cursor:not-allowed;">${escapeHtml(t('currentlyOutOfStock'))}</button>`
                  : (inBag
                      ? `<div class="qty-stepper">
                           <button data-qty-delta="-1" data-id="${escapeHtml(p.id)}" aria-label="Decrease quantity">−</button>
                           <span>${escapeHtml(t('inBagQty', { qty: inBag.qty }))}</span>
                           <button data-qty-delta="1" data-id="${escapeHtml(p.id)}" aria-label="Increase quantity">+</button>
                         </div>`
                      : `<button class="btn btn-primary btn-sm" data-add-id="${escapeHtml(p.id)}">${escapeHtml(t('addToBagShort'))}</button>`
                    ) + `<button class="btn btn-outline btn-sm" data-buy-now="${escapeHtml(p.id)}">${escapeHtml(t('buyNow'))}</button>`
                }
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    // Bind card interactions
    container.querySelectorAll('[data-add-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = allProducts.find((item) => item.id === btn.dataset.addId);
        if (prod) {
          window.UrmiCart.addItem(prod, 1);
          window.UrmiCart.showToast(t('toastAdded', { name: prod.name }));
          renderProducts();
        }
      });
    });

    container.querySelectorAll('[data-qty-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.UrmiCart.updateQty(btn.dataset.id, Number(btn.dataset.qtyDelta));
        renderProducts();
      });
    });

    container.querySelectorAll('[data-buy-now]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = allProducts.find((item) => item.id === btn.dataset.buyNow);
        if (prod) {
          const cartNow = window.UrmiCart.getCart();
          if (!cartNow.some((c) => c.id === prod.id)) {
            window.UrmiCart.addItem(prod, 1);
          }
          renderProducts();
          openBillDrawer();
        }
      });
    });

    container.querySelectorAll('[data-quick-view]').forEach((el) => {
      el.addEventListener('click', () => {
        const prod = allProducts.find((item) => item.id === el.dataset.quickView);
        if (prod) openQuickView(prod);
      });
    });
  }

  function resetFilters() {
    activeCategory = 'All';
    searchQuery = '';
    minPrice = null;
    maxPrice = null;
    sortBy = 'featured';
    const searchEl = document.getElementById('search-input');
    const minEl = document.getElementById('min-price-input');
    const maxEl = document.getElementById('max-price-input');
    const sortEl = document.getElementById('sort-select');
    const slider = document.getElementById('max-price-slider');
    if (searchEl) searchEl.value = '';
    if (minEl) minEl.value = '';
    if (maxEl) maxEl.value = '';
    if (sortEl) sortEl.value = 'featured';
    if (slider) slider.value = String(sliderCeiling);
    document.querySelectorAll('.budget-chip').forEach((c, idx) => c.classList.toggle('active', idx === 0));
    updateSliderReadout();
    renderCategoryPills();
    renderProducts();
  }

  // ---- Order Bill Drawer ----
  function openBillDrawer() {
    renderBillDrawer();
    document.getElementById('bill-drawer')?.classList.add('open');
    document.getElementById('drawer-backdrop')?.classList.add('open');
  }

  function closeBillDrawer() {
    document.getElementById('bill-drawer')?.classList.remove('open');
    document.getElementById('drawer-backdrop')?.classList.remove('open');
  }

  function renderBillDrawer() {
    const body = document.getElementById('drawer-body');
    const footer = document.getElementById('drawer-footer');
    const countLabel = document.getElementById('drawer-item-count');
    const mobileBar = document.getElementById('mobile-bag-bar');
    const mobileSummary = document.getElementById('mobile-bag-summary');
    if (!body || !footer) return;

    const cart = window.UrmiCart.getCart();
    const totals = window.UrmiCart.getTotals(settings);
    const sym = settings.currency_symbol || '৳';

    if (countLabel) {
      const unit = totals.count === 1 ? t('itemSingular') : t('itemPlural');
      countLabel.textContent = t('billItemsSelected', { count: totals.count, unit });
    }
    if (mobileBar && mobileSummary) {
      mobileBar.classList.toggle('visible', totals.count > 0);
      mobileSummary.textContent = t('mobileBagSummary', {
        count: totals.count,
        total: window.UrmiCart.formatMoney(totals.total, sym)
      });
    }
    document.getElementById('floating-contact-dock')?.classList.toggle('has-mobile-bag', totals.count > 0);

    if (cart.length === 0) {
      body.innerHTML = `
        <div style="text-align:center;padding:3rem 1rem;color:var(--ink-secondary);">
          <p style="font-family:var(--font-display);font-size:1.3rem;color:var(--ink-primary);margin-bottom:0.5rem;">
            ${escapeHtml(t('emptyBillTitle'))}
          </p>
          <p style="font-size:0.88rem;">${escapeHtml(t('emptyBillDesc'))}</p>
        </div>
      `;
      footer.innerHTML = `
        <button class="btn btn-outline" id="drawer-continue-btn" style="width:100%;">${escapeHtml(t('continueBrowsing'))}</button>
      `;
      document.getElementById('drawer-continue-btn')?.addEventListener('click', closeBillDrawer);
      return;
    }

    body.innerHTML = `
      <div>
        ${cart.map((item) => `
          <div class="cart-item-row">
            <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}">
            <div>
              <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--accent-sage);font-weight:700;">
                ${escapeHtml(item.brand || 'Skincare')}
              </div>
              <div style="font-weight:600;font-size:0.9rem;line-height:1.25;">${escapeHtml(item.name)}</div>
              <div style="font-size:0.78rem;color:var(--ink-muted);margin:0.2rem 0 0.45rem;">
                ${window.UrmiCart.formatMoney(item.price, sym)} ${escapeHtml(t('eachLabel'))}
              </div>
              <div class="qty-stepper" style="width:112px;padding:0.2rem 0.5rem;">
                <button data-bill-delta="-1" data-id="${escapeHtml(item.id)}" aria-label="Decrease">−</button>
                <span>${item.qty}</span>
                <button data-bill-delta="1" data-id="${escapeHtml(item.id)}" aria-label="Increase">+</button>
              </div>
            </div>
            <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:0.45rem;">
              <strong>${window.UrmiCart.formatMoney(item.price * item.qty, sym)}</strong>
              <button data-bill-remove="${escapeHtml(item.id)}" style="font-size:0.74rem;color:var(--ink-muted);text-decoration:underline;">${escapeHtml(t('removeLabel'))}</button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="customer-bill-form">
        <div style="font-weight:700;font-size:0.86rem;">${escapeHtml(t('deliveryDetailsTitle'))}</div>
        <div>
          <label for="cust-name">${escapeHtml(t('custNameLabel'))}</label>
          <input id="cust-name" type="text" placeholder="${escapeHtml(t('custNamePh'))}">
        </div>
        <div>
          <label for="cust-phone">${escapeHtml(t('custPhoneLabel'))}</label>
          <input id="cust-phone" type="tel" placeholder="${escapeHtml(t('custPhonePh'))}">
        </div>
        <div>
          <label for="cust-address">${escapeHtml(t('custAddressLabel'))}</label>
          <input id="cust-address" type="text" placeholder="${escapeHtml(t('custAddressPh'))}">
        </div>
        <div>
          <label for="cust-notes">${escapeHtml(t('custNotesLabel'))}</label>
          <textarea id="cust-notes" rows="2" placeholder="${escapeHtml(t('custNotesPh'))}"></textarea>
        </div>
      </div>
    `;

    footer.innerHTML = `
      <div class="bill-line">
        <span>${escapeHtml(t('itemsSubtotal'))}</span>
        <span>${window.UrmiCart.formatMoney(totals.subtotal, sym)}</span>
      </div>
      <div class="bill-line">
        <span>${escapeHtml(t('deliveryCharge'))} ${settings.free_delivery_threshold > 0 ? escapeHtml(t('freeAboveNote', { amount: window.UrmiCart.formatMoney(settings.free_delivery_threshold, sym) })) : ''}</span>
        <span>${totals.delivery === 0 ? escapeHtml(t('freeLabel')) : window.UrmiCart.formatMoney(totals.delivery, sym)}</span>
      </div>
      <div class="bill-total">
        <span>${escapeHtml(t('totalBill'))}</span>
        <span>${window.UrmiCart.formatMoney(totals.total, sym)}</span>
      </div>
      <button class="btn btn-whatsapp" id="proceed-whatsapp-btn" style="width:100%;">
        ${escapeHtml(t('proceedWhatsappBtn'))}
      </button>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <button id="copy-bill-btn" style="font-size:0.75rem;color:var(--ink-secondary);text-decoration:underline;">${escapeHtml(t('copyBillBtn'))}</button>
        <button id="clear-bill-btn" style="font-size:0.75rem;color:var(--ink-muted);text-decoration:underline;">${escapeHtml(t('clearBagBtn'))}</button>
      </div>
    `;

    body.querySelectorAll('[data-bill-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.UrmiCart.updateQty(btn.dataset.id, Number(btn.dataset.billDelta));
        renderBillDrawer();
        renderProducts();
      });
    });

    body.querySelectorAll('[data-bill-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.UrmiCart.removeItem(btn.dataset.billRemove);
        renderBillDrawer();
        renderProducts();
      });
    });

    const getCustomerInfo = () => ({
      name: document.getElementById('cust-name')?.value.trim() || '',
      phone: document.getElementById('cust-phone')?.value.trim() || '',
      address: document.getElementById('cust-address')?.value.trim() || '',
      notes: document.getElementById('cust-notes')?.value.trim() || ''
    });

    document.getElementById('proceed-whatsapp-btn')?.addEventListener('click', () => {
      const waUrl = window.UrmiCart.buildWhatsAppOrderUrl(getCustomerInfo(), settings);
      window.open(waUrl, '_blank', 'noopener');
    });

    document.getElementById('copy-bill-btn')?.addEventListener('click', async () => {
      const url = window.UrmiCart.buildWhatsAppOrderUrl(getCustomerInfo(), settings);
      const rawText = decodeURIComponent(url.split('text=')[1] || '');
      try {
        await navigator.clipboard.writeText(rawText);
        window.UrmiCart.showToast('Order bill copied to clipboard!');
      } catch {
        window.UrmiCart.showToast('Ready to send via WhatsApp');
      }
    });

    document.getElementById('clear-bill-btn')?.addEventListener('click', () => {
      window.UrmiCart.clearCart();
      renderBillDrawer();
      renderProducts();
    });
  }

  // ---- Quick View Modal ----
  function openQuickView(prod) {
    const backdrop = document.getElementById('qv-modal-backdrop');
    const imgEl = document.getElementById('qv-image');
    const content = document.getElementById('qv-content');
    if (!backdrop || !imgEl || !content) return;

    const sym = settings.currency_symbol || '৳';
    const isInStock = prod.in_stock !== false;
    imgEl.src = prod.image_url;
    imgEl.alt = prod.name;

    content.innerHTML = `
      <span class="eyebrow">${escapeHtml(prod.brand || tCat(prod.category))}</span>
      <h2 id="qv-title" class="heading-serif" style="font-size:1.65rem;">${escapeHtml(prod.name)}</h2>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
        ${prod.category ? `<span class="pill-tag pill-terracotta">${escapeHtml(tCat(prod.category))}</span>` : ''}
        ${prod.skin_concern ? `<span class="pill-tag pill-sage">${escapeHtml(prod.skin_concern)}</span>` : ''}
        <span class="stock-pill ${isInStock ? 'stock-in' : 'stock-out'}" style="margin-left:0;">${escapeHtml(isInStock ? t('inStock') : t('outOfStock'))}</span>
        ${prod.size ? `<span style="font-size:0.8rem;color:var(--ink-muted);">${escapeHtml(prod.size)}</span>` : ''}
      </div>
      <div style="font-size:1.35rem;font-weight:700;margin-top:0.25rem;">
        ${window.UrmiCart.formatMoney(prod.price, sym)}
        ${prod.compare_price && Number(prod.compare_price) > Number(prod.price)
          ? `<span class="product-compare" style="font-size:0.9rem;margin-left:0.5rem;">${window.UrmiCart.formatMoney(prod.compare_price, sym)}</span>`
          : ''}
      </div>
      <p style="font-size:0.92rem;color:var(--ink-secondary);line-height:1.6;">
        ${escapeHtml(prod.description || '')}
      </p>
      <div style="display:flex;gap:0.65rem;margin-top:auto;padding-top:0.75rem;">
        ${isInStock
          ? `<button class="btn btn-primary" id="qv-add-btn" style="flex:1;">${escapeHtml(t('addToOrderBill'))}</button>
             <button class="btn btn-whatsapp" id="qv-buy-btn">${escapeHtml(t('buyNow'))}</button>`
          : `<button class="btn btn-outline" disabled style="flex:1;opacity:0.65;cursor:not-allowed;">${escapeHtml(t('currentlyOutOfStock'))}</button>`
        }
      </div>
    `;

    document.getElementById('qv-add-btn')?.addEventListener('click', () => {
      window.UrmiCart.addItem(prod, 1);
      window.UrmiCart.showToast(`Added "${prod.name}" to your bill`);
      backdrop.classList.remove('open');
      renderProducts();
    });

    document.getElementById('qv-buy-btn')?.addEventListener('click', () => {
      window.UrmiCart.addItem(prod, 1);
      backdrop.classList.remove('open');
      renderProducts();
      openBillDrawer();
    });

    backdrop.classList.add('open');
  }

  function bindPresetClicks() {
    document.querySelectorAll('.budget-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.budget-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        minPrice = chip.dataset.min !== '' ? Number(chip.dataset.min) : null;
        maxPrice = chip.dataset.max !== '' ? Number(chip.dataset.max) : null;
        const minEl = document.getElementById('min-price-input');
        const maxEl = document.getElementById('max-price-input');
        const slider = document.getElementById('max-price-slider');
        if (minEl) minEl.value = minPrice !== null ? String(minPrice) : '';
        if (maxEl) maxEl.value = maxPrice !== null ? String(maxPrice) : '';
        if (slider) slider.value = maxPrice !== null ? String(Math.min(maxPrice, sliderCeiling)) : String(sliderCeiling);
        updateSliderReadout();
        renderProducts();
      });
    });
  }

  function bindControls() {
    document.getElementById('search-input')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });

    document.getElementById('sort-select')?.addEventListener('change', (e) => {
      sortBy = e.target.value;
      renderProducts();
    });

    const minEl = document.getElementById('min-price-input');
    const maxEl = document.getElementById('max-price-input');
    const slider = document.getElementById('max-price-slider');

    const clearActiveChips = () => {
      document.querySelectorAll('.budget-chip').forEach((c) => c.classList.remove('active'));
    };

    minEl?.addEventListener('input', () => {
      clearActiveChips();
      minPrice = minEl.value !== '' ? Number(minEl.value) : null;
      renderProducts();
    });

    maxEl?.addEventListener('input', () => {
      clearActiveChips();
      maxPrice = maxEl.value !== '' ? Number(maxEl.value) : null;
      if (slider) slider.value = maxPrice !== null ? String(Math.min(maxPrice, sliderCeiling)) : String(sliderCeiling);
      updateSliderReadout();
      renderProducts();
    });

    slider?.addEventListener('input', () => {
      clearActiveChips();
      const val = Number(slider.value);
      maxPrice = val >= sliderCeiling ? null : val;
      if (maxEl) maxEl.value = maxPrice !== null ? String(maxPrice) : '';
      updateSliderReadout();
      renderProducts();
    });

    document.getElementById('open-bill-btn')?.addEventListener('click', openBillDrawer);
    document.getElementById('mobile-bag-bar')?.addEventListener('click', openBillDrawer);
    document.getElementById('footer-open-bill')?.addEventListener('click', (e) => {
      e.preventDefault();
      openBillDrawer();
    });
    document.getElementById('close-bill-btn')?.addEventListener('click', closeBillDrawer);
    document.getElementById('drawer-backdrop')?.addEventListener('click', closeBillDrawer);

    const qvBackdrop = document.getElementById('qv-modal-backdrop');
    document.getElementById('qv-close-btn')?.addEventListener('click', () => qvBackdrop?.classList.remove('open'));
    qvBackdrop?.addEventListener('click', (e) => {
      if (e.target === qvBackdrop) qvBackdrop.classList.remove('open');
    });

    window.addEventListener('urmi:cart-changed', renderBillDrawer);
  }

  async function init() {
    const yearEl = document.getElementById('year-now');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    bindControls();

    const gridContainer = document.getElementById('products-grid-container');
    if (gridContainer) {
      gridContainer.innerHTML = `<div class="section-loader"><span class="spinner spinner-lg"></span><span>Loading curated skincare collection…</span></div>`;
    }

    try {
      const [loadedSettings, loadedProducts] = await Promise.all([
        window.UrmiDB.getSettings(),
        window.UrmiDB.getProducts()
      ]);

      settings = loadedSettings;
      allProducts = loadedProducts;

      applySettings();
      configurePriceSlider();
      renderCategoryPills();
      renderProducts();
      renderBillDrawer();

      window.addEventListener('urmi:lang-changed', () => {
        applySettings();
        updateSliderReadout();
        renderCategoryPills();
        renderProducts();
        renderBillDrawer();
      });

      if (window.location.hash === '#bag') {
        openBillDrawer();
      }
    } finally {
      window.UrmiCart.hidePageLoader();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
