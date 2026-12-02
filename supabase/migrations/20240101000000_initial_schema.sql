-- PharmaStock Initial Supabase PostgreSQL Schema

create extension if not exists pgcrypto;

-- 1. Profiles (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Organizations
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Suppliers
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Medicines
create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  name text not null,
  generic_name text,
  category text,
  batch_number text not null,
  expiry_date timestamptz not null,
  quantity integer not null default 0 check (quantity >= 0),
  purchase_price numeric(12, 2) not null check (purchase_price >= 0),
  selling_price numeric(12, 2) not null check (selling_price >= 0),
  minimum_stock integer not null default 10 check (minimum_stock >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Sales
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  invoice_number text not null,
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  payment_method text not null,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Sale Items
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  medicine_id uuid not null references public.medicines(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  total_price numeric(12, 2) not null check (total_price >= 0),
  created_at timestamptz not null default now()
);

-- 7. Stock Movements
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  medicine_id uuid not null references public.medicines(id) on delete cascade,
  type text not null check (type in ('PURCHASE', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE', 'EXPIRY')),
  quantity integer not null,
  reference_id uuid,
  reason text,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_organizations_owner_id on public.organizations(owner_id);
create index if not exists idx_suppliers_org_id on public.suppliers(organization_id);
create index if not exists idx_medicines_org_id on public.medicines(organization_id);
create index if not exists idx_medicines_supplier_id on public.medicines(supplier_id);
create index if not exists idx_sales_org_created_at on public.sales(organization_id, created_at desc);
create index if not exists idx_sale_items_sale_id on public.sale_items(sale_id);
create index if not exists idx_stock_movements_medicine_created on public.stock_movements(medicine_id, created_at desc);

-- Updated-at helper trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_organizations_updated_at on public.organizations;
create trigger trg_organizations_updated_at before update on public.organizations
for each row execute function public.set_updated_at();

drop trigger if exists trg_suppliers_updated_at on public.suppliers;
create trigger trg_suppliers_updated_at before update on public.suppliers
for each row execute function public.set_updated_at();

drop trigger if exists trg_medicines_updated_at on public.medicines;
create trigger trg_medicines_updated_at before update on public.medicines
for each row execute function public.set_updated_at();

drop trigger if exists trg_sales_updated_at on public.sales;
create trigger trg_sales_updated_at before update on public.sales
for each row execute function public.set_updated_at();

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.suppliers enable row level security;
alter table public.medicines enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.stock_movements enable row level security;

-- RLS Policies
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "organizations_manage_own" on public.organizations;
create policy "organizations_manage_own" on public.organizations
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "suppliers_manage_own_org" on public.suppliers;
create policy "suppliers_manage_own_org" on public.suppliers
  for all
  using (organization_id in (select id from public.organizations where owner_id = auth.uid()))
  with check (organization_id in (select id from public.organizations where owner_id = auth.uid()));

drop policy if exists "medicines_manage_own_org" on public.medicines;
create policy "medicines_manage_own_org" on public.medicines
  for all
  using (organization_id in (select id from public.organizations where owner_id = auth.uid()))
  with check (organization_id in (select id from public.organizations where owner_id = auth.uid()));

drop policy if exists "sales_manage_own_org" on public.sales;
create policy "sales_manage_own_org" on public.sales
  for all
  using (organization_id in (select id from public.organizations where owner_id = auth.uid()))
  with check (
    organization_id in (select id from public.organizations where owner_id = auth.uid())
    and created_by = auth.uid()
  );

drop policy if exists "sale_items_manage_own_org" on public.sale_items;
create policy "sale_items_manage_own_org" on public.sale_items
  for all
  using (
    sale_id in (
      select s.id from public.sales s
      join public.organizations o on o.id = s.organization_id
      where o.owner_id = auth.uid()
    )
  )
  with check (
    sale_id in (
      select s.id from public.sales s
      join public.organizations o on o.id = s.organization_id
      where o.owner_id = auth.uid()
    )
  );

drop policy if exists "stock_movements_manage_own_org" on public.stock_movements;
create policy "stock_movements_manage_own_org" on public.stock_movements
  for all
  using (organization_id in (select id from public.organizations where owner_id = auth.uid()))
  with check (
    organization_id in (select id from public.organizations where owner_id = auth.uid())
    and created_by = auth.uid()
  );

-- Auto-create profile and organization on Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_clinic_name text;
begin
  v_full_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));
  v_clinic_name := nullif(trim(new.raw_user_meta_data ->> 'clinic_name'), '');

  insert into public.profiles (id, email, full_name)
  values (new.id, lower(new.email), v_full_name)
  on conflict (id) do nothing;

  if v_clinic_name is not null then
    insert into public.organizations (name, owner_id)
    values (v_clinic_name, new.id);
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Atomic POS sale transaction
create or replace function public.create_sale_tx(
  p_organization_id uuid,
  p_invoice_number text,
  p_payment_method text,
  p_total_amount numeric,
  p_items jsonb
)
returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_sale_id uuid;
  v_item jsonb;
  v_med_id uuid;
  v_qty integer;
  v_unit_price numeric;
  v_total_price numeric;
  v_med_name text;
  v_med_qty integer;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  if not exists (
    select 1 from public.organizations
    where id = p_organization_id and owner_id = v_user_id
  ) then
    raise exception 'Unauthorized organization access';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;

  insert into public.sales (organization_id, invoice_number, total_amount, payment_method, created_by)
  values (p_organization_id, p_invoice_number, p_total_amount, p_payment_method, v_user_id)
  returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_med_id := (v_item ->> 'medicineId')::uuid;
    v_qty := (v_item ->> 'quantity')::integer;
    v_unit_price := (v_item ->> 'unitPrice')::numeric;
    v_total_price := (v_item ->> 'totalPrice')::numeric;

    select name, quantity into v_med_name, v_med_qty
    from public.medicines
    where id = v_med_id and organization_id = p_organization_id
    for update;

    if not found then
      raise exception 'Medicine not found';
    end if;

    if v_med_qty < v_qty then
      raise exception 'Not enough stock for %. Only % available.', v_med_name, v_med_qty;
    end if;

    insert into public.sale_items (sale_id, medicine_id, quantity, unit_price, total_price)
    values (v_sale_id, v_med_id, v_qty, v_unit_price, v_total_price);

    update public.medicines
    set quantity = quantity - v_qty
    where id = v_med_id;

    insert into public.stock_movements (organization_id, medicine_id, type, quantity, reference_id, reason, created_by)
    values (p_organization_id, v_med_id, 'SALE', -v_qty, v_sale_id, 'Sale ' || p_invoice_number, v_user_id);
  end loop;

  return p_invoice_number;
end;
$$;
