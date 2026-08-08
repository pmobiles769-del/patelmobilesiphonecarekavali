-- ==========================================================
-- Patel iPhone Care Kavali — Supabase Schema
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ==========================================================

-- Extensions
create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------
-- Table: products
-- ----------------------------------------------------------
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  model text,
  category text not null check (
    category in (
      'Mobiles',
      'Cases',
      'Tempered Glass',
      'UV Tempered Glass',
      'Chargers',
      'Earbuds',
      'Repairs'
    )
  ),
  price numeric(10, 2) not null default 0,
  stock integer not null default 0,
  rack_no text,
  box_no text,
  description text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on products (category);
create index if not exists idx_products_name on products using gin (to_tsvector('english', name));

-- Keep updated_at fresh on every update
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on products;
create trigger trg_products_updated_at
  before update on products
  for each row execute function set_updated_at();

-- ----------------------------------------------------------
-- Table: sales
-- ----------------------------------------------------------
create table if not exists sales (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products (id) on delete set null,
  product_name text not null,
  model text,
  selling_price numeric(10, 2) not null,
  quantity integer not null,
  total_amount numeric(10, 2) not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_sales_created_at on sales (created_at);

-- ----------------------------------------------------------
-- Table: admin
-- (kept for record-keeping / auditing; the live password check happens via
--  the ADMIN_PASSWORD environment variable in the backend, not this table)
-- ----------------------------------------------------------
create table if not exists admin (
  id uuid primary key default uuid_generate_v4(),
  username text unique not null default 'admin',
  last_login timestamptz,
  created_at timestamptz not null default now()
);

insert into admin (username)
  values ('admin')
  on conflict (username) do nothing;

-- ----------------------------------------------------------
-- Row Level Security
-- The Express backend uses the SERVICE ROLE key (bypasses RLS) and enforces
-- admin-only actions itself via middleware. We still enable RLS and add
-- read-only public policies as defense in depth in case the anon key is
-- ever used directly from the frontend (e.g. for realtime subscriptions).
-- ----------------------------------------------------------
alter table products enable row level security;
alter table sales enable row level security;
alter table admin enable row level security;

drop policy if exists "Public can read products" on products;
create policy "Public can read products"
  on products for select
  using (true);

drop policy if exists "Public can read sales" on sales;
create policy "Public can read sales"
  on sales for select
  using (true);

-- No public policies on "admin" table — only the service role can touch it.

-- ----------------------------------------------------------
-- Realtime
-- Enable realtime so the storefront can reflect stock/price changes live.
-- ----------------------------------------------------------
alter publication supabase_realtime add table products;
alter publication supabase_realtime add table sales;

-- ----------------------------------------------------------
-- Storage bucket for product images
-- ----------------------------------------------------------
insert into storage.buckets (id, name, public)
  values ('product-images', 'product-images', true)
  on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

-- Uploads/deletes to storage happen through the backend using the service
-- role key, so no public write policy is needed here.
