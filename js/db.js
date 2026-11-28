/**
 * Urmi's Approach — Dual-Mode Database & Storage Adapter
 * ---------------------------------------------------------------------------
 * Uses Supabase (PostgreSQL + Storage + Auth) when configured in js/config.js,
 * and falls back to browser localStorage when running locally without keys.
 * Starts with an empty product catalog until the admin uploads products.
 */
(function () {
  const LS_PRODUCTS_KEY = 'urmi_products_v1';
  const LS_SETTINGS_KEY = 'urmi_settings_v1';
  const LS_LOCAL_AUTH_KEY = 'urmi_local_admin_auth';

  let supabaseClient = null;

  function isSupabaseConfigured() {
    const cfg = window.URMI_CONFIG || {};
    return Boolean(
      cfg.SUPABASE_URL &&
      cfg.SUPABASE_ANON_KEY &&
      cfg.SUPABASE_URL.startsWith('http') &&
      window.supabase &&
      typeof window.supabase.createClient === 'function'
    );
  }

  function getClient() {
    if (!isSupabaseConfigured()) return null;
    if (!supabaseClient) {
      const cfg = window.URMI_CONFIG;
      supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    }
    return supabaseClient;
  }

  function getMode() {
    return isSupabaseConfigured() ? 'supabase' : 'local';
  }

  // ---- Local Helpers ----
  function readLocalProducts() {
    try {
      const raw = localStorage.getItem(LS_PRODUCTS_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Could not read local products cache:', e);
    }
    const defaults = structuredClone(window.URMI_DEFAULT_PRODUCTS || []);
    localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(defaults));
    return defaults;
  }

  function writeLocalProducts(list) {
    localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(list));
  }

  function readLocalSettings() {
    const defaults = structuredClone((window.URMI_CONFIG && window.URMI_CONFIG.DEFAULT_SETTINGS) || {});
    try {
      const raw = localStorage.getItem(LS_SETTINGS_KEY);
      if (raw) return { ...defaults, ...JSON.parse(raw) };
    } catch (e) {
      console.warn('Could not read local settings:', e);
    }
    return defaults;
  }

  function writeLocalSettings(settings) {
    localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(settings));
  }

  // ---- Public API ----
  async function getProducts() {
    const client = getClient();
    if (client) {
      const { data, error } = await client
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getProducts error, falling back to local:', error);
        return readLocalProducts();
      }
      return Array.isArray(data) ? data : [];
    }
    return readLocalProducts();
  }

  async function saveProduct(product) {
    const record = {
      id: product.id || ('prod-' + Date.now()),
      name: String(product.name || '').trim(),
      brand: String(product.brand || '').trim(),
      category: String(product.category || 'Skincare').trim(),
      size: String(product.size || '').trim(),
      price: Number(product.price || 0),
      compare_price: product.compare_price ? Number(product.compare_price) : null,
      skin_concern: String(product.skin_concern || '').trim(),
      badge: String(product.badge || '').trim(),
      description: String(product.description || '').trim(),
      image_url: String(product.image_url || '').trim(),
      featured: Boolean(product.featured),
      in_stock: product.in_stock !== false,
      sort_order: Number(product.sort_order ?? 99)
    };

    const client = getClient();
    if (client) {
      const { data, error } = await client
        .from('products')
        .upsert(record, { onConflict: 'id' })
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const list = readLocalProducts();
    const idx = list.findIndex((p) => p.id === record.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...record };
    } else {
      list.unshift(record);
    }
    writeLocalProducts(list);
    return record;
  }

  async function deleteProduct(id) {
    const client = getClient();
    if (client) {
      const { error } = await client.from('products').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const list = readLocalProducts().filter((p) => p.id !== id);
    writeLocalProducts(list);
    return true;
  }

  async function importProducts(items) {
    if (!Array.isArray(items)) throw new Error('Invalid JSON format: expected an array of products.');
    const client = getClient();
    if (client) {
      const { data, error } = await client
        .from('products')
        .upsert(items, { onConflict: 'id' })
        .select();
      if (error) throw error;
      return data.length;
    }
    writeLocalProducts(items);
    return items.length;
  }

  async function uploadProductImage(file) {
    if (!file) throw new Error('No image file selected.');
    const client = getClient();
    if (client) {
      const bucket = (window.URMI_CONFIG && window.URMI_CONFIG.STORAGE_BUCKET) || 'product-images';
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `uploads/${Date.now()}_${safeName}`;
      const { error: uploadError } = await client.storage
        .from(bucket)
        .upload(path, file, { cacheControl: '3600', upsert: false });
      if (uploadError) throw uploadError;

      const { data } = client.storage.from(bucket).getPublicUrl(path);
      return data.publicUrl;
    }

    // Local preview fallback: resize & convert to compressed Data URL so localStorage stays light
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 900;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        };
        img.onerror = () => resolve(reader.result);
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
  }

  async function getSettings() {
    const defaults = readLocalSettings();
    const client = getClient();
    if (client) {
      const { data, error } = await client
        .from('store_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();
      if (!error && data) return { ...defaults, ...data };
    }
    return defaults;
  }

  async function saveSettings(settings) {
    const clean = {
      id: 'default',
      business_name: String(settings.business_name || "Urmi's Approach").trim(),
      founder_name: String(settings.founder_name || 'Urmi').trim(),
      whatsapp_number: String(settings.whatsapp_number || '').replace(/[^0-9]/g, ''),
      currency_symbol: String(settings.currency_symbol || '৳').trim(),
      delivery_fee: Number(settings.delivery_fee || 0),
      free_delivery_threshold: Number(settings.free_delivery_threshold || 0),
      studio_location: String(settings.studio_location || 'Dhaka, Bangladesh').trim()
    };

    const client = getClient();
    if (client) {
      const { data, error } = await client
        .from('store_settings')
        .upsert(clean, { onConflict: 'id' })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    writeLocalSettings(clean);
    return clean;
  }

  // ---- Admin Auth ----
  async function getAdminSession() {
    const client = getClient();
    if (client) {
      const { data } = await client.auth.getSession();
      return data && data.session ? { mode: 'supabase', user: data.session.user } : null;
    }
    return sessionStorage.getItem(LS_LOCAL_AUTH_KEY) === '1'
      ? { mode: 'local', user: { email: 'local-admin' } }
      : null;
  }

  async function signInAdmin(emailOrPasscode, password) {
    const client = getClient();
    if (client) {
      const { data, error } = await client.auth.signInWithPassword({
        email: emailOrPasscode,
        password
      });
      if (error) throw error;
      return { mode: 'supabase', user: data.user };
    }

    const expected = (window.URMI_CONFIG && window.URMI_CONFIG.LOCAL_ADMIN_PASSCODE) || 'urmi2026';
    if (emailOrPasscode === expected || password === expected) {
      sessionStorage.setItem(LS_LOCAL_AUTH_KEY, '1');
      return { mode: 'local', user: { email: 'local-admin' } };
    }
    throw new Error('Incorrect local admin passcode.');
  }

  async function signOutAdmin() {
    const client = getClient();
    if (client) {
      await client.auth.signOut();
    }
    sessionStorage.removeItem(LS_LOCAL_AUTH_KEY);
  }

  window.UrmiDB = {
    getMode,
    isSupabaseConfigured,
    getProducts,
    saveProduct,
    deleteProduct,
    importProducts,
    uploadProductImage,
    getSettings,
    saveSettings,
    getAdminSession,
    signInAdmin,
    signOutAdmin
  };
})();
