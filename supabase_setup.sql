-- ============================================================================
-- Urmi's Approach — Supabase Database, Storage & RLS Setup
-- Run this once in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Products Catalog Table
create table if not exists public.products (
  id text primary key,
  name text not null,
  brand text not null default '',
  category text not null default 'Skincare',
  size text default '',
  price numeric(10, 2) not null check (price >= 0),
  compare_price numeric(10, 2),
  skin_concern text default '',
  badge text default '',
  description text default '',
  image_url text not null,
  featured boolean not null default false,
  in_stock boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Store Settings Table (single-row config editable from Admin Panel)
create table if not exists public.store_settings (
  id text primary key default 'default',
  business_name text not null default 'Urmi''s Approach',
  founder_name text not null default 'Urmi',
  whatsapp_number text not null default '8801706668642',
  currency_symbol text not null default '৳',
  delivery_fee numeric(10, 2) not null default 80,
  free_delivery_threshold numeric(10, 2) not null default 3000,
  studio_location text not null default 'Dhaka, Bangladesh',
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id)
values ('default')
on conflict (id) do nothing;

-- 3. Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_settings_updated_at on public.store_settings;
create trigger trg_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

-- 4. Grant table permissions & enable Row Level Security (RLS)
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.store_settings to anon, authenticated;
grant insert, update on public.store_settings to authenticated;

alter table public.products enable row level security;
alter table public.store_settings enable row level security;

-- Public read access for shoppers
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (true);

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings for select
  using (true);

-- Authenticated admin write access
drop policy if exists "Authenticated admin can insert products" on public.products;
create policy "Authenticated admin can insert products"
  on public.products for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated admin can update products" on public.products;
create policy "Authenticated admin can update products"
  on public.products for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admin can delete products" on public.products;
create policy "Authenticated admin can delete products"
  on public.products for delete
  to authenticated
  using (true);

drop policy if exists "Authenticated admin can update settings" on public.store_settings;
create policy "Authenticated admin can update settings"
  on public.store_settings for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admin can insert settings" on public.store_settings;
create policy "Authenticated admin can insert settings"
  on public.store_settings for insert
  to authenticated
  with check (true);

-- 5. Public Storage Bucket for Uploaded Product Images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated admin can upload product images" on storage.objects;
create policy "Authenticated admin can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Authenticated admin can update product images" on storage.objects;
create policy "Authenticated admin can update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated admin can delete product images" on storage.objects;
create policy "Authenticated admin can delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');
