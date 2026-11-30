-- Forma Additive Workshop — Products Catalog & Storage Migration
-- Run this in Supabase SQL Editor to enable spreadsheet/CSV catalog management.

create table if not exists public.products (
  id text primary key,
  sku text unique not null,
  name text not null,
  collection text not null check (collection in ('Household', 'Workshop', 'Gaming', 'Travel')),
  sub_collection text,
  category text not null,
  base_price numeric(10, 2) not null default 0,
  rating numeric(3, 2) not null default 4.9,
  reviews_count integer not null default 0,
  summary text not null default '',
  description text not null default '',
  compatible_models jsonb not null default '[]'::jsonb,
  incompatible_notes text,
  print_specs jsonb not null default '{"weightGrams":50,"printTimeMinutes":120,"layerHeightMm":0.2,"recommendedMaterial":"PLA+"}'::jsonb,
  badge text,
  features jsonb not null default '[]'::jsonb,
  icon_type text not null default 'mount',
  image_url text not null,
  images jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_collection_active on public.products (collection, active, sort_order);

alter table public.products enable row level security;

create policy "Public can read active products"
  on public.products for select
  using (active = true);

grant all on table public.products to service_role;

-- Optional public Storage bucket for product photos uploaded in the future
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;
