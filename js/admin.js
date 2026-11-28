/**
 * Urmi's Approach — Admin Studio Logic (Supabase + Local Mode)
 */
(function () {
  const t = (k, v) => (window.UrmiI18n ? window.UrmiI18n.t(k, v) : k);
  const tCat = (c) => (window.UrmiI18n ? window.UrmiI18n.tCat(c) : c);

  let products = [];
  let settings = {};
  let editingId = null;

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function updateModeBadge() {
    const badge = document.getElementById('db-mode-badge');
    if (!badge) return;
    if (window.UrmiDB.getMode() === 'supabase') {
      badge.textContent = t('modeCloud');
      badge.className = 'mode-badge cloud';
    } else {
      badge.textContent = t('modeLocal');
      badge.className = 'mode-badge local';
    }
  }

  function setupAuthUI() {
    const isCloud = window.UrmiDB.getMode() === 'supabase';
    const emailWrap = document.getElementById('email-field-wrap');
    const passLabel = document.getElementById('auth-password-label');
    const subtitle = document.getElementById('auth-subtitle');
    if (isCloud) {
      if (emailWrap) emailWrap.style.display = 'flex';
      if (passLabel) passLabel.textContent = t('authPassLabel');
      if (subtitle) subtitle.textContent = t('authSubCloud');
    } else {
      if (emailWrap) emailWrap.style.display = 'none';
      if (passLabel) passLabel.textContent = t('authLocalPassLabel');
      if (subtitle) subtitle.textContent = t('authSubLocal');
    }
  }

  async function checkAuthAndLoad() {
    updateModeBadge();
    setupAuthUI();

    window.UrmiCart.showPageLoader(t('loaderCheckingSession'));
    try {
      const session = await window.UrmiDB.getAdminSession();
      const authGate = document.getElementById('auth-gate');
      const workspace = document.getElementById('admin-workspace');
      const signOutBtn = document.getElementById('sign-out-btn');

      if (!session) {
        if (authGate) authGate.style.display = 'block';
        if (workspace) workspace.style.display = 'none';
        if (signOutBtn) signOutBtn.style.display = 'none';
        return;
      }

      if (authGate) authGate.style.display = 'none';
      if (workspace) workspace.style.display = 'block';
      if (signOutBtn) signOutBtn.style.display = 'inline-flex';

      await loadStudioData();
    } finally {
      window.UrmiCart.hidePageLoader();
    }
  }

  async function loadStudioData() {
    const listEl = document.getElementById('inventory-list');
    if (listEl) {
      listEl.innerHTML = `<div class="section-loader"><span class="spinner spinner-lg"></span><span>${escapeHtml(t('loadingInventory'))}</span></div>`;
    }

    const [loadedSettings, loadedProducts] = await Promise.all([
      window.UrmiDB.getSettings(),
      window.UrmiDB.getProducts()
    ]);
    settings = loadedSettings;
    products = loadedProducts;

    renderKpis();
    populateCategoryFilter();
    renderInventory();
    populateSettingsForm();
  }

  function switchAdminTab(tabName) {
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.classList.toggle('is-tab-active', btn.dataset.adminTab === tabName);
    });
    document.querySelectorAll('[data-tab-panel]').forEach((panel) => {
      panel.classList.toggle('is-tab-active', panel.dataset.tabPanel === tabName);
    });
  }

  function renderKpis() {
    document.getElementById('kpi-total').textContent = String(products.length);
    const tabCount = document.getElementById('tab-count-inv');
    if (tabCount) tabCount.textContent = String(products.length);
    document.getElementById('kpi-instock').textContent = String(products.filter((p) => p.in_stock !== false).length);
    document.getElementById('kpi-featured').textContent = String(products.filter((p) => p.featured).length);
    document.getElementById('kpi-wa').textContent = settings.whatsapp_number ? `+${settings.whatsapp_number}` : 'Not set';
  }

  function populateCategoryFilter() {
    const select = document.getElementById('admin-cat-filter');
    if (!select) return;
    const current = select.value || 'All';
    const cats = new Set(['All']);
    products.forEach((p) => { if (p.category) cats.add(p.category); });
    select.innerHTML = Array.from(cats)
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c === 'All' ? t('allCategoriesOpt') : tCat(c))}</option>`)
      .join('');
    if (cats.has(current)) select.value = current;
  }

  function renderInventory() {
    const listEl = document.getElementById('inventory-list');
    if (!listEl) return;

    const q = (document.getElementById('admin-search')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('admin-cat-filter')?.value || 'All';
    const sym = settings.currency_symbol || '৳';

    const filtered = products.filter((p) => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.skin_concern}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div style="text-align:center;padding:2.5rem 1rem;border:1px dashed var(--border-strong);border-radius:var(--radius-md);color:var(--ink-secondary);">
          <p style="font-family:var(--font-display);font-size:1.25rem;color:var(--ink-primary);margin-bottom:0.35rem;">
            ${escapeHtml(products.length === 0 ? t('emptyInvTitle') : t('emptyInvMatchTitle'))}
          </p>
          <p style="font-size:0.84rem;margin-bottom:1rem;">${escapeHtml(t('emptyInvDesc'))}</p>
          <button type="button" class="btn btn-primary btn-sm" id="empty-goto-add">${escapeHtml(t('addFirstProdBtn'))}</button>
        </div>
      `;
      document.getElementById('empty-goto-add')?.addEventListener('click', () => {
        switchAdminTab('form');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      return;
    }

    listEl.innerHTML = filtered.map((p) => `
      <div class="inventory-row">
        <img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}">
        <div>
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;margin-bottom:0.2rem;">
            <span style="font-size:0.68rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent-sage);">
              ${escapeHtml(p.brand || 'Brand')}
            </span>
            <span class="pill-tag pill-terracotta">${escapeHtml(tCat(p.category))}</span>
            <span class="pill-tag" style="background:${p.in_stock === false ? '#fee2e2' : 'var(--accent-sage-soft)'};color:${p.in_stock === false ? '#b91c1c' : 'var(--accent-sage)'};">
              ${escapeHtml(p.in_stock === false ? t('outOfStock') : t('inStock'))}
            </span>
          </div>
          <div style="font-weight:600;font-size:0.94rem;">${escapeHtml(p.name)}</div>
          <div style="font-size:0.8rem;color:var(--ink-secondary);">
            <strong>${window.UrmiCart.formatMoney(p.price, sym)}</strong>
            ${p.size ? ` • ${escapeHtml(p.size)}` : ''}
            ${p.skin_concern ? ` • ${escapeHtml(p.skin_concern)}` : ''}
          </div>
        </div>
        <div class="inventory-actions">
          <button class="btn btn-outline btn-sm" data-toggle-stock="${escapeHtml(p.id)}" style="padding:0.35rem 0.65rem;font-size:0.72rem;">
            ${escapeHtml(p.in_stock === false ? t('markInStock') : t('markOutStock'))}
          </button>
          <button class="icon-btn ${p.featured ? 'featured-on' : ''}" data-toggle-featured="${escapeHtml(p.id)}" title="${escapeHtml(t('toggleFeaturedLabel'))}">★</button>
          <button class="icon-btn" data-edit-id="${escapeHtml(p.id)}">✎</button>
          <button class="icon-btn danger" data-delete-id="${escapeHtml(p.id)}">🗑</button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-toggle-stock]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const prod = products.find((p) => p.id === btn.dataset.toggleStock);
        if (!prod) return;
        const nextStock = prod.in_stock === false;
        try {
          await window.UrmiDB.saveProduct({ ...prod, in_stock: nextStock });
          window.UrmiCart.showToast(nextStock ? t('toastStockIn') : t('toastStockOut'));
          await loadStudioData();
        } catch (err) {
          alert(err.message || 'Could not update stock status.');
        }
      });
    });

    listEl.querySelectorAll('[data-toggle-featured]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const prod = products.find((p) => p.id === btn.dataset.toggleFeatured);
        if (!prod) return;
        try {
          await window.UrmiDB.saveProduct({ ...prod, featured: !prod.featured });
          window.UrmiCart.showToast(prod.featured ? t('toastFeatRem') : t('toastFeatAdd'));
          await loadStudioData();
        } catch (err) {
          alert(err.message || 'Could not update product.');
        }
      });
    });

    listEl.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = products.find((p) => p.id === btn.dataset.editId);
        if (prod) loadProductIntoForm(prod);
      });
    });

    listEl.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const prod = products.find((p) => p.id === btn.dataset.deleteId);
        if (!prod) return;
        if (!confirm(t('confirmDelete', { name: prod.name }))) return;
        try {
          await window.UrmiDB.deleteProduct(prod.id);
          if (editingId === prod.id) clearProductForm();
          window.UrmiCart.showToast(t('toastProdRemoved'));
          await loadStudioData();
        } catch (err) {
          alert(err.message || 'Could not delete product.');
        }
      });
    });
  }

  function loadProductIntoForm(p) {
    editingId = p.id;
    document.getElementById('form-heading').textContent = t('formEditHeading');
    const tabFormBtn = document.getElementById('tab-btn-form');
    if (tabFormBtn) tabFormBtn.innerHTML = `<span>${escapeHtml(t('tabEditProduct'))}</span>`;
    document.getElementById('prod-id').value = p.id;
    document.getElementById('prod-name').value = p.name || '';
    document.getElementById('prod-brand').value = p.brand || '';
    document.getElementById('prod-category').value = p.category || 'Serums';
    document.getElementById('prod-price').value = p.price ?? '';
    document.getElementById('prod-compare').value = p.compare_price ?? '';
    document.getElementById('prod-size').value = p.size || '';
    document.getElementById('prod-concern').value = p.skin_concern || '';
    document.getElementById('prod-badge').value = p.badge || '';
    document.getElementById('prod-desc').value = p.description || '';
    document.getElementById('prod-image-url').value = p.image_url || '';
    document.getElementById('prod-img-preview').src = p.image_url || 'logo/547180677_1314727680556641_526998958960597023_n.jpg';
    document.getElementById('prod-featured').checked = Boolean(p.featured);
    document.getElementById('prod-instock').checked = p.in_stock !== false;
    switchAdminTab('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function clearProductForm() {
    editingId = null;
    document.getElementById('form-heading').textContent = t('formAddHeading');
    const tabFormBtn = document.getElementById('tab-btn-form');
    if (tabFormBtn) tabFormBtn.innerHTML = `<span>${escapeHtml(t('tabAddProduct'))}</span>`;
    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('prod-instock').checked = true;
    document.getElementById('prod-img-preview').src = 'logo/547180677_1314727680556641_526998958960597023_n.jpg';
    document.getElementById('upload-status').textContent = t('uploadHintDefault');
  }

  function populateSettingsForm() {
    document.getElementById('set-business').value = settings.business_name || "Urmi's Approach";
    document.getElementById('set-founder').value = settings.founder_name || 'Urmi';
    document.getElementById('set-whatsapp').value = settings.whatsapp_number || '8801706668642';
    document.getElementById('set-currency').value = settings.currency_symbol || '৳';
    document.getElementById('set-delivery').value = settings.delivery_fee ?? 80;
    document.getElementById('set-free-threshold').value = settings.free_delivery_threshold ?? 3000;
  }

  function bindEvents() {
    // Mobile section tabs
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchAdminTab(btn.dataset.adminTab));
    });

    // Login form
    document.getElementById('auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('auth-email')?.value.trim();
      const pass = document.getElementById('auth-password')?.value;
      const errEl = document.getElementById('auth-error');
      const submitBtn = document.getElementById('auth-submit-btn');
      const originalHtml = submitBtn ? submitBtn.innerHTML : '';

      errEl.style.display = 'none';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner spinner-light"></span><span>${escapeHtml(t('authSigningIn'))}</span>`;
      }
      try {
        await window.UrmiDB.signInAdmin(email || pass, pass);
        window.UrmiCart.showPageLoader(t('loaderOpeningAdmin'));
        await checkAuthAndLoad();
      } catch (err) {
        errEl.textContent = err.message || 'Sign-in failed.';
        errEl.style.display = 'block';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHtml;
        }
      }
    });

    document.getElementById('sign-out-btn')?.addEventListener('click', async () => {
      window.UrmiCart.showPageLoader(t('loaderSigningOut'));
      await window.UrmiDB.signOutAdmin();
      await checkAuthAndLoad();
    });

    // Image Upload Handler
    document.getElementById('prod-image-file')?.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const statusEl = document.getElementById('upload-status');
      statusEl.textContent = t('uploadInProgress');
      try {
        const url = await window.UrmiDB.uploadProductImage(file);
        document.getElementById('prod-image-url').value = url;
        document.getElementById('prod-img-preview').src = url;
        statusEl.textContent = window.UrmiDB.getMode() === 'supabase'
          ? t('uploadDoneCloud')
          : t('uploadDoneLocal');
      } catch (err) {
        statusEl.textContent = t('uploadFailPrefix') + (err.message || 'error');
      }
    });

    document.getElementById('prod-image-url')?.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) document.getElementById('prod-img-preview').src = val;
    });

    // Save Product
    document.getElementById('product-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('save-product-btn');
      btn.disabled = true;
      btn.textContent = t('savingProductBtn');
      try {
        await window.UrmiDB.saveProduct({
          id: document.getElementById('prod-id').value || undefined,
          name: document.getElementById('prod-name').value,
          brand: document.getElementById('prod-brand').value,
          category: document.getElementById('prod-category').value,
          price: document.getElementById('prod-price').value,
          compare_price: document.getElementById('prod-compare').value || null,
          size: document.getElementById('prod-size').value,
          skin_concern: document.getElementById('prod-concern').value,
          badge: document.getElementById('prod-badge').value,
          description: document.getElementById('prod-desc').value,
          image_url: document.getElementById('prod-image-url').value,
          featured: document.getElementById('prod-featured').checked,
          in_stock: document.getElementById('prod-instock').checked
        });
        window.UrmiCart.showToast(editingId ? t('toastProdUpdated') : t('toastProdAdded'));
        clearProductForm();
        switchAdminTab('inventory');
        await loadStudioData();
      } catch (err) {
        alert(err.message || 'Could not save product.');
      } finally {
        btn.disabled = false;
        btn.textContent = t('saveProductBtn');
      }
    });

    document.getElementById('clear-form-btn')?.addEventListener('click', clearProductForm);
    document.getElementById('admin-search')?.addEventListener('input', renderInventory);
    document.getElementById('admin-cat-filter')?.addEventListener('change', renderInventory);

    // Save Settings
    document.getElementById('settings-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await window.UrmiDB.saveSettings({
          business_name: document.getElementById('set-business').value,
          founder_name: document.getElementById('set-founder').value,
          whatsapp_number: document.getElementById('set-whatsapp').value,
          currency_symbol: document.getElementById('set-currency').value,
          delivery_fee: document.getElementById('set-delivery').value,
          free_delivery_threshold: document.getElementById('set-free-threshold').value
        });
        window.UrmiCart.showToast(t('toastSettingsSaved'));
        await loadStudioData();
      } catch (err) {
        alert(err.message || 'Failed to save settings.');
      }
    });

    // Export & Import JSON
    document.getElementById('export-json-btn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(products, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `urmis-approach-catalog-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('import-json-input')?.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const count = await window.UrmiDB.importProducts(parsed);
        window.UrmiCart.showToast(t('toastImported', { count }));
        await loadStudioData();
      } catch (err) {
        alert(err.message || 'Could not import JSON file.');
      } finally {
        e.target.value = '';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    checkAuthAndLoad();
    window.addEventListener('urmi:lang-changed', () => {
      updateModeBadge();
      setupAuthUI();
      populateCategoryFilter();
      renderInventory();
    });
  });
})();
