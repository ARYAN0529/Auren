
-- AUREN database schema (documentation: the live database already has this).
-- To rebuild from scratch, run the whole file in the Supabase SQL Editor.

-- ============ HELPERS ============
-- Auto-updates updated_at on every UPDATE
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ============ PROFILES ============
-- id = auth.users.id (one profile per Google login)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admin check used by RLS policies (security definer = bypasses RLS, avoids recursion)
create or replace function public.is_admin() returns boolean as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$ language sql security definer stable set search_path = '';

-- Auto-create a profile when someone signs in with Google
create or replace function public.handle_new_user() returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer set search_path = '';

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ CATEGORIES ============
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text
);

-- ============ PRODUCTS ============
-- Stock lives on variants (per size), not here
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  discount_price numeric(10,2) check (discount_price >= 0 and discount_price <= price),
  category_id uuid references categories(id) on delete set null,
  images text[] not null default '{}',   -- Cloudinary URLs
  video_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on products(category_id);
create index products_active_idx on products(is_active);

-- ============ PRODUCT VARIANTS (sizes) ============
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  size text not null,
  stock integer not null default 0 check (stock >= 0),
  unique (product_id, size)
);
create index variants_product_idx on product_variants(product_id);

-- ============ ADDRESSES ============
create table addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  full_name text not null,
  phone text not null,
  address_line text not null,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'), -- Indian 6-digit pincode
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index addresses_user_idx on addresses(user_id);
-- DB-level guarantee: only ONE default address per user
create unique index one_default_address_per_user
  on addresses(user_id) where is_default;

-- ============ CART ============
create table cart (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  variant_id uuid not null references product_variants(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, variant_id)  -- same item twice = increase quantity, not a new row
);
create index cart_user_idx on cart(user_id);

-- ============ ORDERS ============
create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete restrict,
  address_id uuid references addresses(id) on delete set null,
  shipping_address jsonb not null,  -- snapshot, so editing/deleting an address never changes old orders
  total_amount numeric(10,2) not null check (total_amount >= 0),
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','failed','cancelled')),
  order_status text not null default 'pending'
    check (order_status in ('pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,  -- unique = same payment can never be recorded twice
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_idx on orders(user_id, created_at desc);

-- ============ ORDER ITEMS (price snapshot) ============
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references product_variants(id) on delete set null,
  product_name text not null,   -- copied at order time
  size text,
  quantity integer not null check (quantity > 0),
  original_price numeric(10,2) not null,
  selling_price numeric(10,2) not null
);
create index order_items_order_idx on order_items(order_id);

-- ============ updated_at TRIGGERS ============
create trigger t_profiles_upd before update on profiles for each row execute function set_updated_at();
create trigger t_products_upd before update on products for each row execute function set_updated_at();
create trigger t_orders_upd   before update on orders   for each row execute function set_updated_at();

-- ============ ROW LEVEL SECURITY ============
alter table profiles         enable row level security;
alter table categories       enable row level security;
alter table products         enable row level security;
alter table product_variants enable row level security;
alter table addresses        enable row level security;
alter table cart             enable row level security;
alter table orders           enable row level security;
alter table order_items      enable row level security;

-- Profiles: own row only (role is NOT editable by users, see grant below)
create policy "own profile read"   on profiles for select using (id = auth.uid() or is_admin());
create policy "own profile update" on profiles for update using (id = auth.uid());
revoke update on profiles from authenticated;
grant update (full_name, phone, avatar_url) on profiles to authenticated;

-- Catalog: public read, admin write
create policy "public read categories" on categories for select using (true);
create policy "admin write categories" on categories for all using (is_admin()) with check (is_admin());
create policy "public read products" on products for select using (is_active or is_admin());
create policy "admin write products"  on products for all using (is_admin()) with check (is_admin());
create policy "public read variants"  on product_variants for select using (true);
create policy "admin write variants"  on product_variants for all using (is_admin()) with check (is_admin());

-- Addresses + cart: full control of own rows only
create policy "own addresses" on addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own cart"      on cart      for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Orders: users can only READ their own. All writes happen server-side
-- with the service role key (bypasses RLS), so the browser can never fake a "paid" order
create policy "own orders read" on orders for select using (user_id = auth.uid() or is_admin());
create policy "own order items read" on order_items for select using (
  exists (select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or is_admin()))
);
create policy "admin update orders" on orders for update using (is_admin());

-- ============ PAYMENT CONFIRMATION ============
-- Marks the order paid AND reduces stock in ONE transaction.
-- If any step fails, nothing is saved. Running it twice does nothing the second time.
create or replace function public.confirm_payment(p_order_id uuid, p_payment_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated uuid;
begin
  -- Only flips pending -> paid. Already paid = no row updated
  update public.orders
  set payment_status = 'paid',
      order_status = 'confirmed',
      razorpay_payment_id = p_payment_id
  where id = p_order_id and payment_status = 'pending'
  returning id into v_updated;

  if v_updated is null then
    return false; -- already processed, so stock is NOT reduced again
  end if;

  -- greatest(..., 0): stock never goes negative, so a paid order is never rolled back
  update public.product_variants v
  set stock = greatest(v.stock - oi.quantity, 0)
  from public.order_items oi
  where oi.order_id = p_order_id and oi.variant_id = v.id;

  return true;
end;
$$;

-- Only your server (service role) can call it, never the browser
revoke all on function public.confirm_payment(uuid, text) from public, anon, authenticated;
grant execute on function public.confirm_payment(uuid, text) to service_role;