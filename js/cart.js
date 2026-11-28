/**
 * Urmi's Approach — Shared Shopping Bag, Order Bill & WhatsApp Checkout
 */
(function () {
  const LS_CART_KEY = 'urmi_cart_v1';

  function getCart() {
    try {
      const raw = localStorage.getItem(LS_CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(LS_CART_KEY, JSON.stringify(items));
    updateCartBadges();
    window.dispatchEvent(new CustomEvent('urmi:cart-changed', { detail: items }));
  }

  function addItem(product, qty = 1) {
    if (!product || !product.id) return getCart();
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        brand: product.brand || '',
        size: product.size || '',
        price: Number(product.price || 0),
        image_url: product.image_url,
        qty
      });
    }
    saveCart(cart);
    return cart;
  }

  function updateQty(productId, delta) {
    const cart = getCart();
    const idx = cart.findIndex((item) => item.id === productId);
    if (idx === -1) return cart;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart(cart);
    return cart;
  }

  function removeItem(productId) {
    const cart = getCart().filter((item) => item.id !== productId);
    saveCart(cart);
    return cart;
  }

  function clearCart() {
    saveCart([]);
  }

  function getItemCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
  }

  function getTotals(settings) {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
    const fee = Number((settings && settings.delivery_fee) ?? 80);
    const threshold = Number((settings && settings.free_delivery_threshold) ?? 3000);
    const delivery = subtotal === 0 ? 0 : (threshold > 0 && subtotal >= threshold ? 0 : fee);
    return {
      subtotal,
      delivery,
      total: subtotal + delivery,
      count: cart.reduce((sum, item) => sum + item.qty, 0)
    };
  }

  function formatMoney(amount, symbol = '৳') {
    const num = Number(amount || 0);
    return `${symbol} ${num.toLocaleString('en-US')}`;
  }

  function updateCartBadges() {
    const count = getItemCount();
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.textContent = count;
      el.style.display = count > 0 ? 'inline-flex' : 'none';
    });
  }

  function tr(key, vars) {
    return window.UrmiI18n ? window.UrmiI18n.t(key, vars) : key;
  }

  function buildWhatsAppOrderUrl(customer, settings) {
    const cart = getCart();
    const sym = (settings && settings.currency_symbol) || '৳';
    const business = (settings && settings.business_name) || "Urmi's Approach";
    const phone = String((settings && settings.whatsapp_number) || '8801706668642').replace(/[^0-9]/g, '');
    const totals = getTotals(settings);

    const lines = [
      tr('waGreeting', { business }),
      '',
      tr('waBillHeader'),
      '----------------------------'
    ];

    cart.forEach((item, index) => {
      const lineTotal = item.price * item.qty;
      lines.push(
        `${index + 1}. ${item.brand ? item.brand + ' — ' : ''}${item.name}${item.size ? ` (${item.size})` : ''}`,
        tr('waQtyLine', {
          qty: item.qty,
          unit: formatMoney(item.price, sym),
          total: formatMoney(lineTotal, sym)
        })
      );
    });

    lines.push('----------------------------');
    lines.push(tr('waSubtotal', { amount: formatMoney(totals.subtotal, sym) }));
    lines.push(tr('waDelivery', { amount: totals.delivery === 0 ? tr('freeLabel') : formatMoney(totals.delivery, sym) }));
    lines.push(tr('waTotalPayable', { amount: formatMoney(totals.total, sym) }));

    if (customer && (customer.name || customer.phone || customer.address || customer.notes)) {
      lines.push('', tr('waCustHeader'));
      if (customer.name) lines.push(tr('waCustName', { val: customer.name }));
      if (customer.phone) lines.push(tr('waCustPhone', { val: customer.phone }));
      if (customer.address) lines.push(tr('waCustAddr', { val: customer.address }));
      if (customer.notes) lines.push(tr('waCustNote', { val: customer.notes }));
    }

    lines.push('', tr('waClosing'));

    return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function showToast(message) {
    let container = document.getElementById('urmi-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'urmi-toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2400);
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || targets.length === 0) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    targets.forEach((el) => observer.observe(el));
  }

  function getContactLinks(settings) {
    const cfgDefaults = (window.URMI_CONFIG && window.URMI_CONFIG.DEFAULT_SETTINGS) || {};
    const phoneDigits = String((settings && settings.whatsapp_number) || cfgDefaults.whatsapp_number || '8801706668642').replace(/[^0-9]/g, '');
    const fbUrl = (settings && settings.facebook_url) || cfgDefaults.facebook_url || 'https://www.facebook.com/dilaraurmi';
    const business = (settings && settings.business_name) || cfgDefaults.business_name || "Urmi's Approach";
    const formattedPhone = phoneDigits.startsWith('880') && phoneDigits.length === 13
      ? `+880 ${phoneDigits.slice(3, 7)}-${phoneDigits.slice(7)}`
      : `+${phoneDigits}`;

    return {
      phoneDigits,
      formattedPhone,
      telUrl: `tel:+${phoneDigits}`,
      waUrl: `https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Hello ${business}! I'd like skincare advice or order help.`)}`,
      fbUrl
    };
  }

  function syncContactLinks(settings) {
    const links = getContactLinks(settings);
    document.querySelectorAll('[data-wa-contact]').forEach((el) => {
      el.href = links.waUrl;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    });
    document.querySelectorAll('[data-fb-contact]').forEach((el) => {
      el.href = links.fbUrl;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    });
    document.querySelectorAll('[data-call-contact]').forEach((el) => {
      el.href = links.telUrl;
    });
    document.querySelectorAll('[data-phone-display]').forEach((el) => {
      el.textContent = links.formattedPhone;
    });
    return links;
  }

  function initFloatingContact(settings) {
    const links = syncContactLinks(settings);
    let dock = document.getElementById('floating-contact-dock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'floating-contact-dock';
      dock.className = 'floating-contact-dock';
      dock.setAttribute('aria-label', 'Quick Contact Options');
      dock.innerHTML = `
        <a class="float-btn float-wa" href="${links.waUrl}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
          <span class="float-tooltip" data-i18n="floatWa">${tr('floatWa')}</span>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.03 2a9.97 9.97 0 0 0-8.57 15.08L2 22l5.07-1.33A9.97 9.97 0 1 0 12.03 2Zm5.82 14.12c-.25.7-1.42 1.34-1.97 1.41-.51.07-1.15.1-1.85-.12-.42-.14-.97-.32-1.67-.62-2.94-1.27-4.86-4.25-5.01-4.45-.14-.2-1.2-1.59-1.2-3.04 0-1.44.75-2.15 1.02-2.44.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.18.29.78 1.29 1.67 2.08 1.15 1.02 2.11 1.34 2.41 1.49.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.57.34.07.12.07.7-.18 1.4Z"/></svg>
        </a>
        <a class="float-btn float-fb" href="${links.fbUrl}" target="_blank" rel="noopener noreferrer" aria-label="Visit Facebook Page">
          <span class="float-tooltip" data-i18n="floatFb">${tr('floatFb')}</span>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.5-1.46h1.6V4.95c-.28-.04-1.23-.12-2.34-.12-2.31 0-3.9 1.41-3.9 4v2.27H7.7v3h2.66v8h3.14Z"/></svg>
        </a>
        <a class="float-btn float-call" href="${links.telUrl}" aria-label="Call ${links.formattedPhone}">
          <span class="float-tooltip" data-i18n="floatCall">${tr('floatCall')}</span>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z"/></svg>
        </a>
      `;
      document.body.appendChild(dock);
    } else {
      dock.querySelector('.float-wa')?.setAttribute('href', links.waUrl);
      dock.querySelector('.float-fb')?.setAttribute('href', links.fbUrl);
      dock.querySelector('.float-call')?.setAttribute('href', links.telUrl);
    }
  }

  function ensurePageLoader() {
    let loader = document.getElementById('urmi-page-loader');
    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'urmi-page-loader';
      loader.className = 'urmi-page-loader';
      loader.setAttribute('role', 'status');
      loader.setAttribute('aria-live', 'polite');
      loader.innerHTML = `
        <div class="loader-emblem-wrap">
          <div class="loader-ring"></div>
          <img src="logo/547180677_1314727680556641_526998958960597023_n.jpg" alt="Loading">
        </div>
        <div class="loader-text" id="urmi-loader-text">Loading…</div>
      `;
      document.body.appendChild(loader);
    }
    return loader;
  }

  function showPageLoader(message = 'Loading…') {
    const loader = ensurePageLoader();
    const label = loader.querySelector('#urmi-loader-text');
    if (label) label.textContent = message;
    loader.classList.add('visible');
  }

  function hidePageLoader() {
    const loader = document.getElementById('urmi-page-loader');
    if (loader) loader.classList.remove('visible');
  }

  function initPageNavigationLoader() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) return;

      try {
        const dest = new URL(link.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        // Same-page hash jump does not reload
        if (dest.pathname === window.location.pathname && dest.search === window.location.search) return;

        let msg = tr('loaderOpeningStore');
        if (dest.pathname.includes('products')) msg = tr('loaderOpeningProducts');
        else if (dest.pathname.includes('admin')) msg = tr('loaderOpeningAdmin');
        else if (dest.pathname.includes('index')) msg = tr('loaderReturningHome');

        showPageLoader(msg);
      } catch {
        // Ignore malformed URLs
      }
    });

    // Clear loader when browser restores page from bfcache (Back/Forward)
    window.addEventListener('pageshow', () => {
      hidePageLoader();
    });
  }

  function initSharedChrome() {
    updateCartBadges();
    initScrollReveal();
    initPageNavigationLoader();

    const header = document.querySelector('.site-header');
    if (header) {
      const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    const menuBtn = document.querySelector('[data-mobile-menu-btn]');
    const navLinks = document.querySelector('.nav-links');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('open');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initSharedChrome);

  window.UrmiCart = {
    getCart,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    getItemCount,
    getTotals,
    formatMoney,
    updateCartBadges,
    buildWhatsAppOrderUrl,
    showToast,
    initScrollReveal,
    initFloatingContact,
    syncContactLinks,
    showPageLoader,
    hidePageLoader
  };
})();
