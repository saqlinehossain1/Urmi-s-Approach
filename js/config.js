/**
 * Urmi's Approach — Storefront & Supabase Configuration
 * ---------------------------------------------------------------------------
 * Leave SUPABASE_URL and SUPABASE_ANON_KEY blank to run in Instant Local
 * Preview Mode (uses js/catalog-data.js + browser localStorage).
 *
 * Once your Supabase project is ready:
 * 1. Run supabase_setup.sql in your Supabase SQL Editor.
 * 2. Paste your Project URL & anon public key below.
 */
window.URMI_CONFIG = {
  SUPABASE_URL: 'https://afpcymskfckvnamlrbkr.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_zgUuriqFnsYNBvN-5NrslA_TOG3ZbN4',
  STORAGE_BUCKET: 'product-images',

  // Default store settings (can also be edited live inside admin.html)
  DEFAULT_SETTINGS: {
    id: 'default',
    business_name: "Urmi's Approach",
    founder_name: 'Urmi',
    whatsapp_number: '8801706668642', // Country code + number, no + or spaces
    facebook_url: 'https://www.facebook.com/dilaraurmi',
    currency_symbol: '৳',
    delivery_fee: 80,
    free_delivery_threshold: 3000,
    studio_location: 'Dhaka, Bangladesh'
  },

  // Local fallback passcode when Supabase is not yet connected
  LOCAL_ADMIN_PASSCODE: 'urmi2026'
};
