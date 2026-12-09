-- Multi-Vendor Marketplace — initial schema (Milestone 1)
-- Supabase / PostgreSQL. Amounts are integer minor units (cents/paise).
-- Run with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
-- RLS is enabled on every table; policies are defined at the end.

-- ─────────────────────────────────────────────────────────────────────────────
-- Extensions
-- ─────────────────────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "pg_trgm";        -- fuzzy product search

-- ─────────────────────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────────────────────
create type user_role        as enum ('buyer', 'seller', 'admin');
create type account_status   as enum ('active', 'suspended');
create type seller_status    as enum ('pending', 'approved', 'rejected', 'suspended');
create type product_status   as enum ('draft', 'pending_review', 'active', 'hidden', 'removed');
create type order_status      as enum ('pending_payment', 'paid', 'partially_fulfilled', 'fulfilled', 'cancelled', 'refunded');
create type sub_order_status  as enum ('processing', 'shipped', 'delivered', 'cancelled', 'refunded');
create type payment_status    as enum ('initiated', 'succeeded', 'failed', 'refunded');
create type payout_status     as enum ('requested', 'approved', 'paid', 'rejected');
create type ledger_type       as enum ('credit', 'debit');
create type coupon_type       as enum ('percent', 'fixed');

-- ─────────────────────────────────────────────────────────────────────────────
-- Helper: updated_at trigger
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function set_updated_at() returns trigger
  language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- profiles (1:1 with auth.users)
-- ─────────────────────────────────────────────────────────────────────────────
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        user_role      not null default 'buyer',
  status      account_status not null default 'active',
  full_name   text,
  phone       text,
  avatar_path text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trg_profiles_updated before update on profiles for each row execute function set_updated_at();

-- Role check used by RLS policies (runs as definer to read profiles safely)
create or replace function current_role_is(target user_role) returns boolean
  language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles p where p.id = auth.uid() and p.role = target);
$$;

create or replace function is_admin() returns boolean
  language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

-- Create a profile row automatically when a new auth user signs up
create or replace function handle_new_user() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────────
-- seller_profiles
-- ─────────────────────────────────────────────────────────────────────────────
create table seller_profiles (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null unique references profiles(id) on delete cascade,
  store_name    text not null,
  slug          text not null unique,
  description   text,
  logo_path     text,
  banner_path   text,
  status        seller_status not null default 'pending',
  payout_detail jsonb,                        -- bank/UPI details (kept minimal for M1)
  is_active     boolean not null default true,
  rejected_reason text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_seller_updated before update on seller_profiles for each row execute function set_updated_at();
create index idx_seller_status on seller_profiles(status);

-- ─────────────────────────────────────────────────────────────────────────────
-- addresses
-- ─────────────────────────────────────────────────────────────────────────────
create table addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  label       text,
  recipient   text not null,
  phone       text not null,
  line1       text not null,
  line2       text,
  city        text not null,
  state       text,
  postal_code text not null,
  country     text not null default 'IN',
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);
create index idx_addresses_user on addresses(user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- categories (self-referencing tree)
-- ─────────────────────────────────────────────────────────────────────────────
create table categories (
  id         uuid primary key default gen_random_uuid(),
  parent_id  uuid references categories(id) on delete set null,
  name       text not null,
  slug       text not null unique,
  image_path text,
  position   int not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);
create index idx_categories_parent on categories(parent_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- products
-- ─────────────────────────────────────────────────────────────────────────────
create table products (
  id           uuid primary key default gen_random_uuid(),
  seller_id    uuid not null references seller_profiles(id) on delete cascade,
  category_id  uuid references categories(id) on delete set null,
  title        text not null,
  slug         text not null unique,
  description  text,
  price_minor  bigint not null check (price_minor >= 0),
  currency     text not null default 'INR',
  stock        int not null default 0 check (stock >= 0),
  status       product_status not null default 'draft',
  rating_avg   numeric(3,2) not null default 0,
  rating_count int not null default 0,
  is_featured  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger trg_products_updated before update on products for each row execute function set_updated_at();
create index idx_products_seller   on products(seller_id);
create index idx_products_category on products(category_id, status);
create index idx_products_status   on products(status);
create index idx_products_search   on products using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(description,'')));

create table product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  name        text not null,            -- e.g. "Large / Black"
  sku         text,
  price_minor bigint check (price_minor >= 0),  -- null = inherit product price
  stock       int not null default 0 check (stock >= 0),
  created_at  timestamptz not null default now()
);
create index idx_variants_product on product_variants(product_id);

create table product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  storage_path text not null,           -- Supabase Storage object path
  alt         text,
  position    int not null default 0
);
create index idx_images_product on product_images(product_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- cart_items
-- ─────────────────────────────────────────────────────────────────────────────
create table cart_items (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete set null,
  quantity   int not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id, variant_id)
);
create trigger trg_cart_updated before update on cart_items for each row execute function set_updated_at();
create index idx_cart_user on cart_items(user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- coupons
-- ─────────────────────────────────────────────────────────────────────────────
create table coupons (
  id             uuid primary key default gen_random_uuid(),
  seller_id      uuid references seller_profiles(id) on delete cascade, -- null = platform-wide
  code           text not null unique,
  type           coupon_type not null,
  value          bigint not null check (value > 0),    -- percent (1-100) or fixed minor units
  min_order_minor bigint not null default 0,
  max_uses       int,
  used_count     int not null default 0,
  starts_at      timestamptz,
  ends_at        timestamptz,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- orders / sub_orders / order_items
-- ─────────────────────────────────────────────────────────────────────────────
create table orders (
  id              uuid primary key default gen_random_uuid(),
  buyer_id        uuid not null references profiles(id) on delete restrict,
  status          order_status not null default 'pending_payment',
  coupon_id       uuid references coupons(id) on delete set null,
  subtotal_minor  bigint not null default 0,
  discount_minor  bigint not null default 0,
  shipping_minor  bigint not null default 0,
  tax_minor       bigint not null default 0,
  total_minor     bigint not null default 0,
  currency        text not null default 'INR',
  shipping_address jsonb not null,        -- snapshot of the chosen address
  placed_at       timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create trigger trg_orders_updated before update on orders for each row execute function set_updated_at();
create index idx_orders_buyer on orders(buyer_id, created_at desc);

create table sub_orders (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references orders(id) on delete cascade,
  seller_id        uuid not null references seller_profiles(id) on delete restrict,
  status           sub_order_status not null default 'processing',
  items_subtotal_minor bigint not null default 0,
  commission_minor bigint not null default 0,   -- platform cut
  seller_earning_minor bigint not null default 0,
  tracking_number  text,
  shipped_at       timestamptz,
  delivered_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create trigger trg_suborders_updated before update on sub_orders for each row execute function set_updated_at();
create index idx_suborders_seller on sub_orders(seller_id, status);
create index idx_suborders_order on sub_orders(order_id);

create table order_items (
  id            uuid primary key default gen_random_uuid(),
  sub_order_id  uuid not null references sub_orders(id) on delete cascade,
  product_id    uuid not null references products(id) on delete restrict,
  variant_id    uuid references product_variants(id) on delete set null,
  title         text not null,           -- snapshot
  unit_price_minor bigint not null,      -- snapshot
  quantity      int not null check (quantity > 0),
  line_total_minor bigint not null
);
create index idx_items_suborder on order_items(sub_order_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- payments
-- ─────────────────────────────────────────────────────────────────────────────
create table payments (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null unique references orders(id) on delete cascade,
  provider      text not null default 'manual',
  provider_ref  text,
  amount_minor  bigint not null,
  currency      text not null default 'INR',
  status        payment_status not null default 'initiated',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_payments_updated before update on payments for each row execute function set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- reviews
-- ─────────────────────────────────────────────────────────────────────────────
create table reviews (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references products(id) on delete cascade,
  user_id      uuid not null references profiles(id) on delete cascade,
  sub_order_id uuid references sub_orders(id) on delete set null,  -- proof of purchase
  rating       int not null check (rating between 1 and 5),
  body         text,
  photo_path   text,
  created_at   timestamptz not null default now(),
  unique (product_id, user_id)
);
create index idx_reviews_product on reviews(product_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- payouts & ledger
-- ─────────────────────────────────────────────────────────────────────────────
create table payouts (
  id            uuid primary key default gen_random_uuid(),
  seller_id     uuid not null references seller_profiles(id) on delete restrict,
  amount_minor  bigint not null check (amount_minor > 0),
  status        payout_status not null default 'requested',
  review_note   text,
  requested_at  timestamptz not null default now(),
  paid_at       timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_payouts_updated before update on payouts for each row execute function set_updated_at();
create index idx_payouts_seller on payouts(seller_id, status);

create table ledger_entries (
  id            uuid primary key default gen_random_uuid(),
  seller_id     uuid not null references seller_profiles(id) on delete restrict,
  sub_order_id  uuid references sub_orders(id) on delete set null,
  payout_id     uuid references payouts(id) on delete set null,   -- set when settled
  type          ledger_type not null,
  amount_minor  bigint not null check (amount_minor > 0),
  memo          text,
  created_at    timestamptz not null default now()
);
create index idx_ledger_seller on ledger_entries(seller_id);
create index idx_ledger_unsettled on ledger_entries(seller_id) where payout_id is null;

-- ─────────────────────────────────────────────────────────────────────────────
-- notifications & audit_logs
-- ─────────────────────────────────────────────────────────────────────────────
create table notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  kind       text not null,
  title      text not null,
  body       text,
  data       jsonb,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index idx_notifications_user on notifications(user_id, created_at desc);

create table audit_logs (
  id         uuid primary key default gen_random_uuid(),
  actor_id   uuid references profiles(id) on delete set null,
  action     text not null,
  entity     text not null,
  entity_id  uuid,
  meta       jsonb,
  created_at timestamptz not null default now()
);
create index idx_audit_entity on audit_logs(entity, entity_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- Enable on all tables, then add policies. Server code uses the service-role key,
-- which bypasses RLS; the anon/auth client is always constrained by these policies.
-- ─────────────────────────────────────────────────────────────────────────────
alter table profiles          enable row level security;
alter table seller_profiles   enable row level security;
alter table addresses         enable row level security;
alter table categories        enable row level security;
alter table products          enable row level security;
alter table product_variants  enable row level security;
alter table product_images    enable row level security;
alter table cart_items        enable row level security;
alter table coupons           enable row level security;
alter table orders            enable row level security;
alter table sub_orders        enable row level security;
alter table order_items       enable row level security;
alter table payments          enable row level security;
alter table reviews           enable row level security;
alter table payouts           enable row level security;
alter table ledger_entries    enable row level security;
alter table notifications     enable row level security;
alter table audit_logs        enable row level security;

-- profiles: a user sees/edits only their own row; admins see all.
create policy profiles_self_read   on profiles for select using (id = auth.uid() or is_admin());
create policy profiles_self_update on profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- seller_profiles: public can read approved+active stores; owner reads/writes own; admin all.
create policy sellers_public_read on seller_profiles for select
  using (status = 'approved' and is_active or user_id = auth.uid() or is_admin());
create policy sellers_owner_write on seller_profiles for all
  using (user_id = auth.uid() or is_admin()) with check (user_id = auth.uid() or is_admin());

-- addresses: owner only.
create policy addresses_owner on addresses for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- categories: public read; admin write.
create policy categories_public_read on categories for select using (true);
create policy categories_admin_write on categories for all using (is_admin()) with check (is_admin());

-- products: public reads active ones; owning seller reads/writes own; admin all.
create policy products_public_read on products for select
  using (status = 'active'
         or is_admin()
         or exists (select 1 from seller_profiles s where s.id = products.seller_id and s.user_id = auth.uid()));
create policy products_seller_write on products for all
  using (exists (select 1 from seller_profiles s where s.id = products.seller_id and s.user_id = auth.uid()) or is_admin())
  with check (exists (select 1 from seller_profiles s where s.id = products.seller_id and s.user_id = auth.uid()) or is_admin());

-- variants & images follow their product.
create policy variants_read on product_variants for select
  using (exists (select 1 from products p where p.id = product_variants.product_id
                 and (p.status = 'active' or is_admin()
                      or exists (select 1 from seller_profiles s where s.id = p.seller_id and s.user_id = auth.uid()))));
create policy variants_write on product_variants for all
  using (exists (select 1 from products p join seller_profiles s on s.id = p.seller_id
                 where p.id = product_variants.product_id and (s.user_id = auth.uid() or is_admin())))
  with check (exists (select 1 from products p join seller_profiles s on s.id = p.seller_id
                 where p.id = product_variants.product_id and (s.user_id = auth.uid() or is_admin())));
create policy images_read on product_images for select
  using (exists (select 1 from products p where p.id = product_images.product_id
                 and (p.status = 'active' or is_admin()
                      or exists (select 1 from seller_profiles s where s.id = p.seller_id and s.user_id = auth.uid()))));
create policy images_write on product_images for all
  using (exists (select 1 from products p join seller_profiles s on s.id = p.seller_id
                 where p.id = product_images.product_id and (s.user_id = auth.uid() or is_admin())))
  with check (exists (select 1 from products p join seller_profiles s on s.id = p.seller_id
                 where p.id = product_images.product_id and (s.user_id = auth.uid() or is_admin())));

-- cart: owner only.
create policy cart_owner on cart_items for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- coupons: public can read active ones (to validate); admin/seller manage own; admin all.
create policy coupons_read on coupons for select using (is_active or is_admin());
create policy coupons_write on coupons for all
  using (is_admin() or exists (select 1 from seller_profiles s where s.id = coupons.seller_id and s.user_id = auth.uid()))
  with check (is_admin() or exists (select 1 from seller_profiles s where s.id = coupons.seller_id and s.user_id = auth.uid()));

-- orders: buyer reads own; admin all. (Writes go through server/service role.)
create policy orders_buyer_read on orders for select using (buyer_id = auth.uid() or is_admin());

-- sub_orders: buyer of the parent order, owning seller, or admin.
create policy suborders_read on sub_orders for select using (
  is_admin()
  or exists (select 1 from orders o where o.id = sub_orders.order_id and o.buyer_id = auth.uid())
  or exists (select 1 from seller_profiles s where s.id = sub_orders.seller_id and s.user_id = auth.uid())
);
-- sellers may update fulfillment fields on their own sub-orders.
create policy suborders_seller_update on sub_orders for update
  using (exists (select 1 from seller_profiles s where s.id = sub_orders.seller_id and s.user_id = auth.uid()) or is_admin())
  with check (exists (select 1 from seller_profiles s where s.id = sub_orders.seller_id and s.user_id = auth.uid()) or is_admin());

-- order_items: visible to whoever can see the parent sub_order.
create policy items_read on order_items for select using (
  exists (select 1 from sub_orders so where so.id = order_items.sub_order_id and (
    is_admin()
    or exists (select 1 from orders o where o.id = so.order_id and o.buyer_id = auth.uid())
    or exists (select 1 from seller_profiles s where s.id = so.seller_id and s.user_id = auth.uid())
  ))
);

-- payments: buyer of the order or admin (read). Writes via server.
create policy payments_read on payments for select using (
  is_admin() or exists (select 1 from orders o where o.id = payments.order_id and o.buyer_id = auth.uid())
);

-- reviews: public read; buyer writes own (purchase check also enforced server-side).
create policy reviews_public_read on reviews for select using (true);
create policy reviews_owner_write on reviews for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- payouts: owning seller reads/creates; admin manages.
create policy payouts_seller_read on payouts for select
  using (is_admin() or exists (select 1 from seller_profiles s where s.id = payouts.seller_id and s.user_id = auth.uid()));
create policy payouts_seller_insert on payouts for insert
  with check (exists (select 1 from seller_profiles s where s.id = payouts.seller_id and s.user_id = auth.uid()));
create policy payouts_admin_update on payouts for update using (is_admin()) with check (is_admin());

-- ledger: owning seller reads; admin all. Writes via server.
create policy ledger_read on ledger_entries for select
  using (is_admin() or exists (select 1 from seller_profiles s where s.id = ledger_entries.seller_id and s.user_id = auth.uid()));

-- notifications: owner reads/updates (mark read); writes via server.
create policy notifications_owner_read on notifications for select using (user_id = auth.uid());
create policy notifications_owner_update on notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- audit_logs: admin read only. Writes via server.
create policy audit_admin_read on audit_logs for select using (is_admin());
