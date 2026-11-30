-- =============================================================================
-- Akshat Fertilizers B2B — State-wise pricing + transport (additive to 002/003)
-- Hybrid model:
--   (1) per-state price OVERRIDES on top of each product's base dealer/farmer
--       price — a missing row or null column falls back to the base price;
--   (2) per-state TRANSPORT charges (separate dealer + farmer rates) added as
--       freight to the order total.
-- State key = the state NAME stored on profiles.state (matched case-insensitively,
-- the same INDIAN_STATES names used in the registration dropdown).
-- Idempotent & safe to run after 003. Backward compatible: with no rows
-- configured, prices and totals are unchanged (freight = 0).
-- =============================================================================

-- 1. per-state price overrides -----------------------------------------------
create table if not exists public.product_state_prices (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products(id) on delete cascade,
  state        text not null,
  dealer_price numeric(12,2) check (dealer_price is null or dealer_price > 0),
  farmer_price numeric(12,2) check (farmer_price is null or farmer_price > 0),
  created_at   timestamptz not null default now(),
  unique (product_id, state)
);
create index if not exists psp_product_idx on public.product_state_prices(product_id);
create index if not exists psp_state_idx    on public.product_state_prices(lower(btrim(state)));

-- 2. per-state transport charges (dealer + farmer rates) ----------------------
create table if not exists public.transport_charges (
  id            uuid primary key default gen_random_uuid(),
  state         text not null unique,
  dealer_amount numeric(12,2) not null default 0 check (dealer_amount >= 0),
  farmer_amount numeric(12,2) not null default 0 check (farmer_amount >= 0),
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);
create index if not exists tc_state_idx on public.transport_charges(lower(btrim(state)));

-- 3. orders: freight + the state it was computed for --------------------------
alter table public.orders add column if not exists freight         numeric(14,2) not null default 0;
alter table public.orders add column if not exists transport_state text;

-- 4. pricing helpers ----------------------------------------------------------
-- Effective unit price for a product given role + state: state override, else base.
create or replace function public.state_price(p_product uuid, p_role public.acct_role, p_state text)
returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(
    (select case when p_role = 'DEALER' then psp.dealer_price else psp.farmer_price end
       from public.product_state_prices psp
       where psp.product_id = p_product
         and lower(btrim(psp.state)) = lower(btrim(coalesce(p_state, '')))),
    (select case when p_role = 'DEALER' then pr.dealer_price else pr.farmer_price end
       from public.products pr where pr.id = p_product)
  ) $$;

-- Transport charge for a role + state (0 when none configured / inactive).
create or replace function public.transport_for(p_role public.acct_role, p_state text)
returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(
    (select case when p_role = 'DEALER' then dealer_amount else farmer_amount end
       from public.transport_charges
       where is_active and lower(btrim(state)) = lower(btrim(coalesce(p_state, '')))),
    0) $$;

-- Caller-facing transport charge (portal shows the line live before ordering).
create or replace function public.my_transport_charge()
returns numeric language sql stable security definer set search_path = public as $$
  select public.transport_for(role, state) from public.profiles where id = auth.uid() $$;

-- 5. role- AND state-priced catalogue (replaces the role-only version) --------
create or replace function public.my_catalog()
returns table (id uuid, name text, category text, description text, specifications text,
               unit text, image_url text, price numeric)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.category, p.description, p.specifications, p.unit, p.image_url,
    case when public.my_status() = 'APPROVED' and public.my_role() = 'DEALER'
           then public.state_price(p.id, 'DEALER', (select state from public.profiles where id = auth.uid()))
         when public.my_status() = 'APPROVED' and public.my_role() = 'FARMER'
           then public.state_price(p.id, 'FARMER', (select state from public.profiles where id = auth.uid()))
         else null end as price
  from public.products p where p.is_active = true order by p.category nulls last, p.name $$;

-- 6. order creation: per-state prices + freight ------------------------------
create or replace function public.create_order(p_items jsonb, p_below_min boolean default false)
returns public.orders language plpgsql security definer set search_path = public as $$
declare
  v_uid     uuid := auth.uid();
  me        public.profiles%rowtype;
  v_sub     numeric(14,2) := 0;
  v_disc    numeric(14,2) := 0;
  v_slab    numeric(5,2)  := 0;
  v_freight numeric(14,2) := 0;
  v_terms   public.pay_terms;
  v_due     date;
  v_below   boolean := false;
  v_order   public.orders%rowtype;
begin
  if v_uid is null then raise exception 'UNAUTHENTICATED'; end if;
  select * into me from public.profiles where id = v_uid for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  if me.role = 'ADMIN' then raise exception 'ADMINS_CANNOT_ORDER'; end if;
  if me.status <> 'APPROVED' then raise exception 'NOT_APPROVED: your account is %', me.status; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'INVALID_ITEMS'; end if;
  if exists (select 1 from jsonb_array_elements(p_items) e
             where (e->>'product_id') !~* '^[0-9a-f-]{36}$' or (e->>'quantity') !~ '^[0-9]+$' or (e->>'quantity')::int <= 0) then
    raise exception 'INVALID_ITEMS'; end if;
  if exists (select 1 from jsonb_array_elements(p_items) e
             left join public.products p on p.id = (e->>'product_id')::uuid and p.is_active
             where p.id is null) then raise exception 'PRODUCT_UNAVAILABLE'; end if;
  if exists (select 1 from jsonb_array_elements(p_items) e
             join public.products p on p.id = (e->>'product_id')::uuid
             where public.state_price(p.id, me.role, me.state) is null) then
    raise exception 'PRICE_NOT_SET'; end if;

  select coalesce(sum(round((e->>'quantity')::int * public.state_price(p.id, me.role, me.state), 2)), 0)
    into v_sub
  from jsonb_array_elements(p_items) e join public.products p on p.id = (e->>'product_id')::uuid;
  if v_sub <= 0 then raise exception 'INVALID_ITEMS'; end if;

  if me.role = 'DEALER' then
    v_terms := 'CREDIT_15D'; v_due := public.af_today() + 15;
    if v_sub < 50000 then
      if not p_below_min then
        raise exception 'MIN_ORDER_NOT_MET: subtotal % below 50000', v_sub
          using detail = jsonb_build_object('subtotal', v_sub, 'minimum', 50000)::text;
      end if;
      v_below := true;                          -- flagged for offline commercial review
    elsif me.custom_discount_pct is not null then
      v_slab := me.custom_discount_pct;
    else
      select coalesce(max(discount_pct), 0) into v_slab from public.discount_slabs
      where is_active and v_sub >= min_amount and (max_amount is null or v_sub <= max_amount);
    end if;
    v_disc := round(v_sub * v_slab / 100, 2);
  else                                          -- FARMER: advance payment, no slab/credit
    v_terms := 'ADVANCE'; v_due := null; v_disc := 0;
  end if;

  v_freight := public.transport_for(me.role, me.state);

  insert into public.orders (user_id, customer_type, subtotal, discount_amount, final_amount,
                             is_below_min_order, payment_terms, due_date, freight, transport_state)
  values (v_uid, me.role, v_sub, v_disc, v_sub - v_disc + v_freight, v_below, v_terms, v_due, v_freight, me.state)
  returning * into v_order;

  insert into public.order_items (order_id, product_id, product_name, quantity, unit_price, total_price)
  select v_order.id, p.id, p.name, (e->>'quantity')::int,
         public.state_price(p.id, me.role, me.state),
         round((e->>'quantity')::int * public.state_price(p.id, me.role, me.state), 2)
  from jsonb_array_elements(p_items) e join public.products p on p.id = (e->>'product_id')::uuid;

  return v_order;
end $$;

-- 7. RLS + privileges for the new tables -------------------------------------
alter table public.product_state_prices enable row level security;
alter table public.transport_charges    enable row level security;

drop policy if exists psp_admin on public.product_state_prices;
create policy psp_admin on public.product_state_prices for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists tc_admin on public.transport_charges;
create policy tc_admin on public.transport_charges for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Prices/charges are reachable by customers only through the SECURITY DEFINER
-- RPCs; direct table access is admin-only (gated by the policies above).
revoke all on public.product_state_prices, public.transport_charges from anon, authenticated;
grant  select, insert, update, delete on public.product_state_prices to authenticated;
grant  select, insert, update, delete on public.transport_charges    to authenticated;

-- state_price / transport_for stay internal (called within definer RPCs only).
revoke execute on function public.state_price(uuid, public.acct_role, text) from public, anon;
revoke execute on function public.transport_for(public.acct_role, text)     from public, anon;
grant  execute on function public.my_transport_charge()         to authenticated;
grant  execute on function public.my_catalog()                  to authenticated;
grant  execute on function public.create_order(jsonb, boolean)  to authenticated;
