# Connecting Supabase to Urmi's Approach

Your storefront works immediately out of the box in **Local Preview Mode** (using `js/catalog-data.js` and browser `localStorage`). Follow these 4 quick steps whenever you're ready to go live with your shared **Supabase Database + Image Storage**:

1. **Create a Free Supabase Project**
   - Go to [supabase.com](https://supabase.com) and create a new project.
2. **Run the Database & Storage Setup SQL**
   - In your Supabase dashboard, open **SQL Editor → New Query**.
   - Copy the entire contents of `supabase_setup.sql` and click **Run**.
   - This creates the `products` table, `store_settings` table, `product-images` public storage bucket, and security policies.
3. **Create Your Admin Login User**
   - Go to **Authentication → Users → Add user → Create new user** (for your aunt's email & password).
   - Only logged-in admin users can add, edit, or delete products and upload images.
4. **Add Your Keys to `js/config.js`**
   - Go to **Project Settings → Data API / API Keys** in Supabase.
   - Paste your **Project URL** into `SUPABASE_URL` and your **anon public key** into `SUPABASE_ANON_KEY` in `js/config.js`.
   - Open `admin.html`, log in with the user you created in Step 3, and click **"Sync Initial 24 Products to Supabase"** if your cloud table is empty.
