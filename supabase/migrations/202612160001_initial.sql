create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'admin' check (role in ('admin','staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_settings (
  id smallint primary key default 1 check (id = 1),
  business_name text not null default 'ALAYO WOODCRAFT',
  tagline text not null default 'Quality Woodwork. Stronger Structures. Lasting Impressions.',
  phone text not null default '08141734044',
  whatsapp text not null default '2348141734044',
  email text,
  address text,
  location text,
  operating_hours text,
  about_description text,
  mission text,
  vision text,
  social_links jsonb not null default '{}'::jsonb,
  payment_details text,
  quotation_terms text,
  logo_url text,
  signature_url text,
  updated_at timestamptz not null default now()
);
insert into public.business_settings(id) values (1) on conflict (id) do nothing;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null,
  photograph_url text,
  specifications jsonb not null default '[]'::jsonb,
  active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  category text not null,
  description text,
  location text,
  completed_at date,
  published boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_published_idx on public.projects(published, featured);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists project_images_project_idx on public.project_images(project_id, sort_order);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_name text,
  phone text,
  email text,
  address text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists customers_search_idx on public.customers(name, phone);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text,
  project_type text,
  project_location text,
  budget_range text,
  preferred_contact text,
  message text not null,
  reference_urls text[] not null default '{}',
  status text not null default 'New' check (status in ('New','In Progress','Quoted','Closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiries_status_idx on public.enquiries(status, created_at desc);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  unit text not null,
  current_price numeric(14,2) not null check (current_price >= 0),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists materials_search_idx on public.materials(name);

create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  quotation_number text unique not null,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  company_name text,
  project_name text,
  project_location text,
  subtotal numeric(14,2) not null default 0,
  additional_charges numeric(14,2) not null default 0,
  discount numeric(14,2) not null default 0,
  grand_total numeric(14,2) not null default 0,
  status text not null default 'Draft' check (status in ('Draft','Sent','Accepted','Rejected','Expired')),
  validity text,
  payment_terms text,
  notes text,
  terms text,
  issue_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quotations_number_idx on public.quotations(quotation_number);

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  description text not null,
  unit text not null,
  quantity numeric(12,3) not null check (quantity >= 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  line_total numeric(14,2) not null check (line_total >= 0),
  sort_order integer not null default 0
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique not null,
  quotation_id uuid references public.quotations(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null default 'Customer',
  company_name text,
  subtotal numeric(14,2) not null default 0,
  additional_charges numeric(14,2) not null default 0,
  discount numeric(14,2) not null default 0,
  grand_total numeric(14,2) not null default 0,
  issue_date date not null default current_date,
  due_date date,
  payment_status text not null default 'Unpaid' check (payment_status in ('Unpaid','Partially Paid','Paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  unit text not null,
  quantity numeric(12,3) not null check (quantity >= 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  line_total numeric(14,2) not null check (line_total >= 0),
  sort_order integer not null default 0
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  review_text text not null,
  photograph_url text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.quotations
  add column if not exists labour_charges numeric(14,2) not null default 0,
  add column if not exists transportation_charges numeric(14,2) not null default 0,
  add column if not exists additional_expenses jsonb not null default '[]'::jsonb,
  add column if not exists validity_days integer not null default 14;

create table if not exists public.invoice_payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  payment_date date not null default current_date,
  payment_method text,
  reference text,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists invoice_payments_invoice_idx on public.invoice_payments(invoice_id, payment_date desc);

alter table public.profiles enable row level security;
alter table public.business_settings enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.customers enable row level security;
alter table public.enquiries enable row level security;
alter table public.materials enable row level security;
alter table public.quotations enable row level security;
alter table public.quotation_items enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.testimonials enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_staff_or_admin()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role in ('admin','staff'));
$$;

create policy "Public active services" on public.services for select using (active = true);
create policy "Public published projects" on public.projects for select using (published = true);
create policy "Public project images" on public.project_images for select using (exists(select 1 from public.projects p where p.id = project_id and p.published = true));
create policy "Public published testimonials" on public.testimonials for select using (published = true);

create policy "Admins manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy "Users read own profile role" on public.profiles for select using (id = auth.uid());
create policy "Staff manage settings" on public.business_settings for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage services" on public.services for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage projects" on public.projects for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage project images" on public.project_images for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage customers" on public.customers for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage enquiries" on public.enquiries for select using (public.is_staff_or_admin());
create policy "Staff update enquiries" on public.enquiries for update using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage materials" on public.materials for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage quotations" on public.quotations for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage quotation items" on public.quotation_items for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage invoices" on public.invoices for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage invoice items" on public.invoice_items for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Staff manage testimonials" on public.testimonials for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

alter table public.invoice_payments enable row level security;
create policy "Staff read invoice payments" on public.invoice_payments for select using (public.is_staff_or_admin());

insert into storage.buckets (id, name, public)
values
  ('alayo-brand', 'alayo-brand', true),
  ('alayo-projects', 'alayo-projects', true),
  ('alayo-services', 'alayo-services', true),
  ('alayo-settings', 'alayo-settings', false)
on conflict (id) do update set public = excluded.public;

update storage.buckets set
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp']
where id in ('alayo-projects','alayo-services');

update storage.buckets set
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp']
where id in ('alayo-brand','alayo-settings');

create policy "Public brand assets are readable"
on storage.objects for select
using (bucket_id = 'alayo-brand');

create policy "Public project uploads are readable"
on storage.objects for select
using (bucket_id = 'alayo-projects');

create policy "Public service uploads are readable"
on storage.objects for select
using (bucket_id = 'alayo-services');

create policy "Admins manage project uploads"
on storage.objects for all
using (bucket_id = 'alayo-projects' and public.is_staff_or_admin())
with check (bucket_id = 'alayo-projects' and public.is_staff_or_admin());

create policy "Admins manage service uploads"
on storage.objects for all
using (bucket_id = 'alayo-services' and public.is_staff_or_admin())
with check (bucket_id = 'alayo-services' and public.is_staff_or_admin());

create policy "Admins manage settings uploads"
on storage.objects for all
using (bucket_id = 'alayo-settings' and public.is_staff_or_admin())
with check (bucket_id = 'alayo-settings' and public.is_staff_or_admin());

create or replace view public.public_business_settings
with (security_invoker = false) as
select
  business_name,
  tagline,
  phone,
  whatsapp,
  email,
  address,
  location,
  operating_hours,
  about_description,
  mission,
  vision,
  logo_url
from public.business_settings
where id = 1;

grant select on public.public_business_settings to anon, authenticated;

create or replace function public.submit_public_enquiry(
  p_name text,
  p_phone text,
  p_email text,
  p_project_type text,
  p_location text,
  p_budget text,
  p_preferred_contact text,
  p_message text,
  p_honeypot text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_recent_count integer;
begin
  if nullif(btrim(p_honeypot), '') is not null then
    return null;
  end if;
  if length(btrim(coalesce(p_name, ''))) not between 2 and 100
    or length(btrim(coalesce(p_phone, ''))) not between 7 and 30
    or length(btrim(coalesce(p_message, ''))) not between 10 and 3000
    or length(coalesce(p_email, '')) > 150
    or length(coalesce(p_project_type, '')) > 100
    or length(coalesce(p_location, '')) > 200
    or length(coalesce(p_budget, '')) > 100
    or length(coalesce(p_preferred_contact, '')) > 30 then
    raise exception 'Please check your details' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('alayo-enquiry-' || btrim(p_phone))::bigint);
  select count(*) into v_recent_count
  from public.enquiries
  where phone = btrim(p_phone)
    and created_at > now() - interval '30 seconds';
  if v_recent_count > 0 then
    raise exception 'Please wait before submitting another enquiry' using errcode = 'P0001';
  end if;
  insert into public.enquiries (
    customer_name, phone, email, project_type, project_location, budget_range, preferred_contact, message
  ) values (
    btrim(p_name), btrim(p_phone), nullif(btrim(coalesce(p_email, '')), ''),
    nullif(btrim(coalesce(p_project_type, '')), ''), nullif(btrim(coalesce(p_location, '')), ''),
    nullif(btrim(coalesce(p_budget, '')), ''), nullif(btrim(coalesce(p_preferred_contact, '')), ''),
    btrim(p_message)
  ) returning id into v_id;
  return v_id;
end;
$$;

alter table public.quotations
  add constraint quotations_discount_nonnegative check (discount >= 0);

alter table public.invoices
  add column if not exists customer_name text not null default 'Customer',
  add column if not exists company_name text;

create unique index if not exists invoices_one_per_quotation_idx
  on public.invoices(quotation_id)
  where quotation_id is not null;

create or replace function public.save_quotation(
  p_quotation_id uuid,
  p_quotation jsonb,
  p_items jsonb,
  p_duplicate boolean default false
)
returns table(id uuid, quotation_number text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_number text;
  v_year text := to_char(current_date, 'YYYY');
  v_sequence integer;
  v_item jsonb;
  v_description text;
  v_unit text;
  v_quantity numeric;
  v_unit_price numeric;
  v_subtotal numeric := 0;
  v_additional numeric := 0;
  v_discount numeric := coalesce(nullif(p_quotation->>'discount', '')::numeric, 0);
  v_grand_total numeric;
  v_labour numeric := coalesce(nullif(p_quotation->>'labour_charges', '')::numeric, 0);
  v_transport numeric := coalesce(nullif(p_quotation->>'transportation_charges', '')::numeric, 0);
  v_expenses jsonb := coalesce(p_quotation->'additional_expenses', '[]'::jsonb);
begin
  if not public.is_staff_or_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'A quotation must contain at least one item' using errcode = '22023';
  end if;
  if jsonb_typeof(v_expenses) is distinct from 'array' or v_discount < 0 or v_labour < 0 or v_transport < 0
    or nullif(btrim(p_quotation->>'customer_name'), '') is null then
    raise exception 'Invalid quotation charges' using errcode = '22023';
  end if;

  for v_item in select value from jsonb_array_elements(v_expenses)
  loop
    if coalesce(nullif(v_item->>'amount', '')::numeric, 0) < 0 then
      raise exception 'Additional expenses cannot be negative' using errcode = '22023';
    end if;
  end loop;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_description := nullif(btrim(v_item->>'description'), '');
    v_unit := nullif(btrim(v_item->>'unit'), '');
    v_quantity := nullif(v_item->>'quantity', '')::numeric;
    v_unit_price := nullif(v_item->>'unit_price', '')::numeric;
    if v_description is null or v_unit is null or v_quantity is null or v_unit_price is null or v_quantity < 0 or v_unit_price < 0 then
      raise exception 'Invalid quotation item' using errcode = '22023';
    end if;
    v_subtotal := v_subtotal + round(v_quantity * v_unit_price, 2);
  end loop;

  select v_labour + v_transport + coalesce(sum(coalesce(nullif(value->>'amount', '')::numeric, 0)), 0)
    into v_additional
    from jsonb_array_elements(v_expenses);
  v_grand_total := greatest(0, v_subtotal + v_additional - v_discount);

  if p_quotation_id is not null and not p_duplicate then
    select q.quotation_number into v_number
      from public.quotations q where q.id = p_quotation_id for update;
    if v_number is null then
      raise exception 'Quotation not found' using errcode = 'P0002';
    end if;
    v_id := p_quotation_id;
    update public.quotations set
      customer_id = nullif(p_quotation->>'customer_id', '')::uuid,
      customer_name = btrim(p_quotation->>'customer_name'),
      company_name = nullif(btrim(p_quotation->>'company_name'), ''),
      project_name = nullif(btrim(p_quotation->>'project_name'), ''),
      project_location = nullif(btrim(p_quotation->>'project_location'), ''),
      subtotal = v_subtotal,
      additional_charges = v_additional,
      discount = v_discount,
      grand_total = v_grand_total,
      status = coalesce(nullif(p_quotation->>'status', ''), 'Draft'),
      validity = nullif(p_quotation->>'validity', ''),
      validity_days = coalesce(nullif(p_quotation->>'validity_days', '')::integer, 14),
      notes = nullif(p_quotation->>'notes', ''),
      terms = nullif(p_quotation->>'terms', ''),
      labour_charges = v_labour,
      transportation_charges = v_transport,
      additional_expenses = v_expenses,
      updated_at = now()
    where public.quotations.id = v_id;
    delete from public.quotation_items where quotation_id = v_id;
  else
    perform pg_advisory_xact_lock(hashtext('alayo-quotation-number-' || v_year)::bigint);
    select coalesce(max((substring(q.quotation_number from '^AWC/QT/[0-9]{4}/([0-9]+)$'))::integer), 0) + 1
      into v_sequence
      from public.quotations q
      where q.quotation_number like 'AWC/QT/' || v_year || '/%';
    v_number := 'AWC/QT/' || v_year || '/' || lpad(v_sequence::text, 4, '0');
    insert into public.quotations (
      quotation_number, customer_id, customer_name, company_name, project_name, project_location,
      subtotal, additional_charges, discount, grand_total, status, validity, validity_days, notes, terms,
      labour_charges, transportation_charges, additional_expenses
    ) values (
      v_number, nullif(p_quotation->>'customer_id', '')::uuid, btrim(p_quotation->>'customer_name'),
      nullif(btrim(p_quotation->>'company_name'), ''), nullif(btrim(p_quotation->>'project_name'), ''),
      nullif(btrim(p_quotation->>'project_location'), ''), v_subtotal, v_additional, v_discount, v_grand_total,
      coalesce(nullif(p_quotation->>'status', ''), 'Draft'), nullif(p_quotation->>'validity', ''),
      coalesce(nullif(p_quotation->>'validity_days', '')::integer, 14), nullif(p_quotation->>'notes', ''),
      nullif(p_quotation->>'terms', ''), v_labour, v_transport, v_expenses
    ) returning public.quotations.id into v_id;
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_description := btrim(v_item->>'description');
    v_unit := btrim(v_item->>'unit');
    v_quantity := (v_item->>'quantity')::numeric;
    v_unit_price := (v_item->>'unit_price')::numeric;
    insert into public.quotation_items (quotation_id, description, unit, quantity, unit_price, line_total, sort_order)
    values (v_id, v_description, v_unit, v_quantity, v_unit_price, round(v_quantity * v_unit_price, 2), coalesce(nullif(v_item->>'sort_order', '')::integer, 0));
  end loop;
  return query select v_id, v_number;
end;
$$;

create or replace function public.create_invoice_from_quotation(
  p_quotation_id uuid,
  p_due_date date default null
)
returns table(id uuid, invoice_number text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_quote public.quotations%rowtype;
  v_id uuid;
  v_number text;
  v_year text := to_char(current_date, 'YYYY');
  v_sequence integer;
begin
  if not public.is_staff_or_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  select * into v_quote from public.quotations where public.quotations.id = p_quotation_id for update;
  if not found then
    raise exception 'Quotation not found' using errcode = 'P0002';
  end if;
  if v_quote.status <> 'Accepted' then
    raise exception 'Only accepted quotations can be invoiced' using errcode = '22023';
  end if;
  if exists(select 1 from public.invoices where quotation_id = p_quotation_id) then
    raise exception 'An invoice already exists for this quotation' using errcode = '23505';
  end if;
  perform pg_advisory_xact_lock(hashtext('alayo-invoice-number-' || v_year)::bigint);
  select coalesce(max((substring(i.invoice_number from '^AWC/INV/[0-9]{4}/([0-9]+)$'))::integer), 0) + 1
    into v_sequence
    from public.invoices i
    where i.invoice_number like 'AWC/INV/' || v_year || '/%';
  v_number := 'AWC/INV/' || v_year || '/' || lpad(v_sequence::text, 4, '0');

  insert into public.invoices (
    invoice_number, quotation_id, customer_id, customer_name, company_name, subtotal, additional_charges,
    discount, grand_total, issue_date, due_date, payment_status
  ) values (
    v_number, v_quote.id, v_quote.customer_id, v_quote.customer_name, v_quote.company_name,
    v_quote.subtotal, v_quote.additional_charges, v_quote.discount, v_quote.grand_total,
    current_date, p_due_date, 'Unpaid'
  ) returning public.invoices.id into v_id;

  insert into public.invoice_items (invoice_id, description, unit, quantity, unit_price, line_total, sort_order)
  select v_id, qi.description, qi.unit, qi.quantity, qi.unit_price, qi.line_total, qi.sort_order
    from public.quotation_items qi where qi.quotation_id = v_quote.id;
  return query select v_id, v_number;
end;
$$;

create or replace function public.record_invoice_payment(
  p_invoice_id uuid,
  p_amount numeric,
  p_payment_date date default current_date,
  p_payment_method text default null,
  p_reference text default null
)
returns table(payment_status text, paid numeric, outstanding numeric)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_invoice public.invoices%rowtype;
  v_paid numeric;
  v_outstanding numeric;
  v_status text;
  v_amount numeric;
begin
  if not public.is_staff_or_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  v_amount := round(p_amount, 2);
  if v_amount is null or v_amount <= 0 then
    raise exception 'Payment amount must be greater than zero' using errcode = '22023';
  end if;
  select * into v_invoice from public.invoices where public.invoices.id = p_invoice_id for update;
  if not found then
    raise exception 'Invoice not found' using errcode = 'P0002';
  end if;
  select coalesce(sum(amount), 0) into v_paid from public.invoice_payments where invoice_id = p_invoice_id;
  v_outstanding := greatest(0, v_invoice.grand_total - v_paid);
  if v_amount > v_outstanding then
    raise exception 'Payment exceeds the outstanding balance' using errcode = '22023';
  end if;
  insert into public.invoice_payments(invoice_id, amount, payment_date, payment_method, reference)
  values (p_invoice_id, v_amount, p_payment_date, nullif(p_payment_method, ''), nullif(p_reference, ''));
  v_paid := v_paid + v_amount;
  v_outstanding := greatest(0, v_invoice.grand_total - v_paid);
  v_status := case when v_outstanding = 0 then 'Paid' when v_paid > 0 then 'Partially Paid' else 'Unpaid' end;
  update public.invoices set payment_status = v_status, updated_at = now() where public.invoices.id = p_invoice_id;
  return query select v_status, v_paid, v_outstanding;
end;
$$;

create or replace function public.swap_project_image_order(p_image_a uuid, p_image_b uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_project_a uuid;
  v_project_b uuid;
  v_order_a integer;
  v_order_b integer;
begin
  if not public.is_staff_or_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  select project_id, sort_order into v_project_a, v_order_a
    from public.project_images where id = p_image_a for update;
  select project_id, sort_order into v_project_b, v_order_b
    from public.project_images where id = p_image_b for update;
  if v_project_a is null or v_project_b is null or v_project_a <> v_project_b then
    raise exception 'Project images must belong to the same project' using errcode = '22023';
  end if;
  update public.project_images set sort_order = -2147483648 where id = p_image_a;
  update public.project_images set sort_order = v_order_a where id = p_image_b;
  update public.project_images set sort_order = v_order_b where id = p_image_a;
end;
$$;

revoke all on function public.save_quotation(uuid, jsonb, jsonb, boolean) from public, anon;
revoke all on function public.create_invoice_from_quotation(uuid, date) from public, anon;
revoke all on function public.record_invoice_payment(uuid, numeric, date, text, text) from public, anon;
revoke all on function public.swap_project_image_order(uuid, uuid) from public, anon;
revoke all on function public.submit_public_enquiry(text, text, text, text, text, text, text, text, text) from public;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_staff_or_admin() from public, anon;
grant execute on function public.save_quotation(uuid, jsonb, jsonb, boolean) to authenticated;
grant execute on function public.create_invoice_from_quotation(uuid, date) to authenticated;
grant execute on function public.record_invoice_payment(uuid, numeric, date, text, text) to authenticated;
grant execute on function public.swap_project_image_order(uuid, uuid) to authenticated;
grant execute on function public.submit_public_enquiry(text, text, text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff_or_admin() to authenticated;
