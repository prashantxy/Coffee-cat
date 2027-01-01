-- Daily Nourish store schema. Run in the Supabase SQL editor. Safe to re-run.
-- All money is in whole INR rupees.

-- ---------------------------------------------------------------- tables

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  -- Only changeable by the service role or the dashboard: see the column grants below.
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  short_description text,
  price integer not null check (price > 0),
  mrp integer check (mrp >= 0),
  size text,
  supply_duration text,
  tag text,
  image_url text,
  images text[] not null default '{}',
  benefits text[] not null default '{}',
  certifications text[] not null default '{}',
  ingredients text,
  allergens text,
  nutrition jsonb,
  storage_instructions text,
  manufacturer text,
  usage_instructions text,
  in_stock boolean not null default true,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  items jsonb not null,
  subtotal integer not null check (subtotal >= 0),
  discount integer not null default 0 check (discount >= 0),
  shipping integer not null default 0 check (shipping >= 0),
  total integer not null check (total > 0),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_id text,
  razorpay_order_id text unique,
  shipping_address jsonb not null,
  coupon_code text,
  tracking_number text,
  tracking_url text,
  courier text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_id_idx on public.orders (user_id, created_at desc);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(trim(code))),
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  min_order_value integer not null default 0,
  max_discount integer,
  usage_limit integer,               -- null = unlimited
  used_count integer not null default 0,
  per_user_limit integer,            -- null = unlimited
  applies_to_product_ids uuid[],     -- null = all products
  first_order_only boolean not null default false,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  check (discount_type <> 'percentage' or discount_value <= 100)
);

-- One row per paid order that used a coupon. Backs per_user_limit.
create table if not exists public.coupon_redemptions (
  order_id uuid primary key references public.orders (id) on delete cascade,
  coupon_id uuid not null references public.coupons (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists coupon_redemptions_user_idx
  on public.coupon_redemptions (coupon_id, user_id);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  pincode text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_user_id_idx on public.addresses (user_id);

create table if not exists public.rate_limits (
  key text primary key,
  hits integer not null,
  resets_at timestamptz not null
);
create index if not exists rate_limits_resets_at_idx on public.rate_limits (resets_at);

-- Upgrade a database that already ran the first Srivats schema. Does nothing on a new one.
alter table public.profiles
  add column if not exists role text not null default 'customer' check (role in ('customer', 'admin'));
alter table public.products
  add column if not exists allergens text,
  add column if not exists nutrition jsonb,
  add column if not exists storage_instructions text,
  add column if not exists manufacturer text,
  add column if not exists stock_quantity integer not null default 0 check (stock_quantity >= 0),
  add column if not exists is_active boolean not null default true,
  alter column mrp drop not null;
alter table public.orders
  add column if not exists tracking_number text,
  add column if not exists tracking_url text,
  add column if not exists courier text,
  add column if not exists notes text;
create unique index if not exists orders_razorpay_order_id_key on public.orders (razorpay_order_id);
alter table public.coupons
  add column if not exists per_user_limit integer,
  add column if not exists applies_to_product_ids uuid[],
  add column if not exists first_order_only boolean not null default false,
  alter column usage_limit drop default,
  alter column expires_at drop not null;
-- Its policies let customers create orders and anyone update them or list coupons.
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Anyone can view products" on public.products;
drop policy if exists "Users can view own orders" on public.orders;
drop policy if exists "Authenticated users can insert orders" on public.orders;
drop policy if exists "Service role can update orders" on public.orders;
drop policy if exists "Anyone can read active coupons" on public.coupons;
drop policy if exists "Users can manage own addresses" on public.addresses;

-- Users write these two tables directly, so the database enforces the limits.
alter table public.profiles drop constraint if exists profiles_lengths;
alter table public.profiles add constraint profiles_lengths check (
  length(full_name) <= 100 and length(phone) <= 20 and length(avatar_url) <= 500);
alter table public.addresses drop constraint if exists addresses_format;
alter table public.addresses add constraint addresses_format check (
  length(full_name) between 1 and 100 and phone ~ '^[6-9][0-9]{9}$'
  and length(address_line1) between 1 and 200 and length(address_line2) <= 200
  and length(city) between 1 and 100 and length(state) between 1 and 100
  and pincode ~ '^[0-9]{6}$');

-- ---------------------------------------------------------------- triggers

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();
drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, left(new.raw_user_meta_data ->> 'full_name', 100), left(new.raw_user_meta_data ->> 'phone', 20))
  on conflict (id) do nothing;
  return new;
end $$;

create or replace function public.limit_addresses()
returns trigger language plpgsql set search_path = public as $$
begin
  if (select count(*) from public.addresses where user_id = new.user_id) >= 20 then
    raise exception 'You can save up to 20 addresses.' using errcode = 'check_violation';
  end if;
  return new;
end $$;

drop trigger if exists addresses_limit on public.addresses;
create trigger addresses_limit before insert on public.addresses
  for each row execute function public.limit_addresses();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- functions (service role only)

-- Marks an order paid and applies its side effects in one transaction. The row
-- lock makes the verify route and the webhook safe to run at the same time:
-- exactly one caller gets newly_paid = true, and that caller sends the emails.
create or replace function public.complete_order_payment(
  p_razorpay_order_id text,
  p_payment_id text
) returns jsonb language plpgsql set search_path = public as $$
declare
  v_order public.orders;
  v_item record;
  v_stock integer;
  v_coupon public.coupons;
  v_note text := '';
begin
  select * into v_order from public.orders
    where razorpay_order_id = p_razorpay_order_id for update;
  if not found then
    return null;
  end if;
  if v_order.payment_status in ('paid', 'refunded') then
    return jsonb_build_object('newly_paid', false, 'order', to_jsonb(v_order));
  end if;

  if v_order.status = 'cancelled' then
    v_note := v_note || 'Payment arrived after cancellation. ';
  end if;

  -- Razorpay orders do not expire, so an old one can be paid at an old price.
  if v_order.created_at < now() - interval '24 hours' then
    v_note := v_note || 'Paid over 24 hours after checkout, check the price. ';
  end if;

  -- Fixed lock order, so two orders with the same products cannot deadlock.
  for v_item in
    select (i ->> 'product_id')::uuid as product_id, (i ->> 'quantity')::integer as quantity
    from jsonb_array_elements(v_order.items) i order by 1
  loop
    select stock_quantity into v_stock from public.products
      where id = v_item.product_id for update;
    if found then
      -- The customer has already paid, so record a shortage instead of failing.
      if v_stock < v_item.quantity then
        v_note := v_note || format('OVERSOLD product %s: ordered %s, had %s. ',
          v_item.product_id, v_item.quantity, v_stock);
      end if;
      update public.products
        set stock_quantity = greatest(v_stock - v_item.quantity, 0)
        where id = v_item.product_id;
    end if;
  end loop;

  if v_order.coupon_code is not null then
    update public.coupons set used_count = used_count + 1
      where code = v_order.coupon_code returning * into v_coupon;
    if found then
      -- Someone can open several unpaid orders with a one-time coupon and then
      -- pay them all. The money has arrived, so flag it for the admin. The
      -- update above locks the coupon, so simultaneous payments are counted.
      if v_coupon.used_count > v_coupon.usage_limit
        or (v_coupon.per_user_limit is not null and v_coupon.per_user_limit <= (
          select count(*) from public.coupon_redemptions
          where coupon_id = v_coupon.id and user_id = v_order.user_id))
        or (v_coupon.first_order_only and exists (
          select 1 from public.orders
          where user_id = v_order.user_id and payment_status in ('paid', 'refunded')))
      then
        v_note := v_note || format('COUPON %s used beyond its limit. ', v_coupon.code);
      end if;
      insert into public.coupon_redemptions (order_id, coupon_id, user_id)
      values (v_order.id, v_coupon.id, v_order.user_id);
    end if;
  end if;

  update public.orders set
    payment_status = 'paid',
    status = 'confirmed',
    payment_id = p_payment_id,
    notes = nullif(trim(coalesce(notes, '') || ' ' || v_note), '')
  where id = v_order.id returning * into v_order;

  return jsonb_build_object('newly_paid', true, 'order', to_jsonb(v_order));
end $$;

-- Fixed-window limiter, shared by all serverless instances. True = allowed.
create or replace function public.check_rate_limit(
  p_key text, p_limit integer, p_window_seconds integer
) returns boolean language plpgsql set search_path = public as $$
declare
  v_hits integer;
begin
  -- Occasional small cleanup. Skipping locked rows avoids stalls and deadlocks.
  if random() < 0.02 then
    delete from public.rate_limits where key in (
      select key from public.rate_limits where resets_at < now()
      order by resets_at limit 1000 for update skip locked);
  end if;
  insert into public.rate_limits as r (key, hits, resets_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update set
    hits = case when r.resets_at <= now() then 1 else r.hits + 1 end,
    resets_at = case when r.resets_at <= now() then excluded.resets_at else r.resets_at end
  returning hits into v_hits;
  return v_hits <= p_limit;
end $$;

-- ---------------------------------------------------------------- access control

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.addresses enable row level security;
alter table public.rate_limits enable row level security;

-- Start from nothing, then grant only what the browser needs.
revoke all on public.profiles, public.products, public.orders, public.coupons,
  public.coupon_redemptions, public.addresses, public.rate_limits
  from anon, authenticated;
grant all on public.profiles, public.products, public.orders, public.coupons,
  public.coupon_redemptions, public.addresses, public.rate_limits
  to service_role;

grant select on public.products to anon, authenticated;
grant select on public.profiles to authenticated;
-- Every column except notes, which holds internal remarks. Because of this,
-- browser queries must name their columns instead of using select('*').
grant select (id, order_number, user_id, items, subtotal, discount, shipping, total, status,
  payment_status, payment_id, razorpay_order_id, shipping_address, coupon_code,
  tracking_number, tracking_url, courier, created_at, updated_at)
  on public.orders to authenticated;
-- Column grant: a user must not be able to set their own role to admin.
grant update (full_name, phone, avatar_url) on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;

revoke execute on function public.complete_order_payment(text, text) from public, anon, authenticated;
revoke execute on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.complete_order_payment(text, text) to service_role;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

drop policy if exists "read active products" on public.products;
create policy "read active products" on public.products
  for select to anon, authenticated using (is_active);

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Orders are read-only for customers. There is deliberately no insert policy:
-- one would let a user insert a row that already says payment_status = 'paid'.
drop policy if exists "read own orders" on public.orders;
create policy "read own orders" on public.orders
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "manage own addresses" on public.addresses;
create policy "manage own addresses" on public.addresses
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- coupons, coupon_redemptions and rate_limits have no policies: server only.

-- ---------------------------------------------------------------- seed

-- Both sizes start with no stock, so they show as sold out until you enter
-- the number of jars in /admin/products. An mrp of 0 means "not set".
insert into public.products (
  name, slug, description, short_description, price, mrp, size, supply_duration, image_url, images,
  benefits, ingredients, allergens, nutrition, storage_instructions, manufacturer, usage_instructions
)
select
  'Daily Nourish: Nuts, Seeds & Cereal Powder Mix, ' || v.size,
  'daily-nourish-' || v.size,
  'Our Dadi made this blend long before "superfoods" were a thing. A mix of nuts, seeds and cereals was always part of busy days. We brought her recipe back, made for the pace of life today.',
  'A Wholesome Blend with No Preservatives',
  v.price,
  0,
  v.size,
  v.serves || ' serves (25 g each)',
  v.image,
  array[v.image],
  array['Trans Fat Free', 'High Protein', 'High Fibre', 'No Preservatives'],
  'Roasted bengal gram (22%), oats (9%), almonds, pumpkin seeds, cashew nuts, watermelon seeds, sunflower seeds, sucrose, white sesame seeds, pistachios, cardamom, cinnamon, dry ginger, nutmeg.',
  'Contains oats, almonds, cashew nuts, pistachios and sesame seeds.',
  jsonb_build_object('serving_size', '25g', 'servings', v.serves, 'per_100g',
    '{"energy_kcal": 456.9, "protein_g": 18.94, "carbohydrates_g": 48.8, "total_sugar_g": 12.37, "added_sugar_g": 10.21, "dietary_fibre_g": 10.8, "total_fat_g": 22.91, "saturated_fat_g": 3.1, "trans_fat_g": 0, "sodium_mg": 11.1, "calcium_mg": 116, "vitamin_e_mg": 4.62}'::jsonb),
  'Store cool & dry. Close tightly.',
  'Vatsalya Super Foods Private Limited, Flat No. 104, 1st Floor, Shivam Elegant Apartment, Avas Vikas Colony, Sadar, Agra 282007, Uttar Pradesh, India',
  'With milk: add to milk and stir well. With breakfast: add to oats, porridge or yogurt. In smoothies: blend into smoothies or shakes. Delicious sweets: prepare mouth-watering sweets at home.'
from (values
  ('250g', 349, 10, '/assets/jar-250.webp'),
  ('500g', 559, 20, '/assets/jar-500.webp')
) as v (size, price, serves, image)
on conflict (slug) do update set
  name = excluded.name, description = excluded.description, short_description = excluded.short_description,
  price = excluded.price, mrp = excluded.mrp, supply_duration = excluded.supply_duration,
  image_url = excluded.image_url, images = excluded.images, benefits = excluded.benefits,
  ingredients = excluded.ingredients, allergens = excluded.allergens, nutrition = excluded.nutrition,
  storage_instructions = excluded.storage_instructions, manufacturer = excluded.manufacturer,
  usage_instructions = excluded.usage_instructions, is_active = true
-- Only rows that still hold old seed data, so a re-run keeps what you changed since.
where products.price = 1 or products.image_url like '/images/%';
