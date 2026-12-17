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
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role in ('admin','staff'));
$$;

create policy "Public active services" on public.services for select using (active = true);
create policy "Public published projects" on public.projects for select using (published = true);
create policy "Public project images" on public.project_images for select using (exists(select 1 from public.projects p where p.id = project_id and p.published = true));
create policy "Public published testimonials" on public.testimonials for select using (published = true);
create policy "Public business settings" on public.business_settings for select using (true);
create policy "Public can submit enquiries" on public.enquiries for insert with check (true);

create policy "Admins manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage settings" on public.business_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage services" on public.services for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage project images" on public.project_images for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage customers" on public.customers for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage enquiries" on public.enquiries for select using (public.is_admin());
create policy "Admins update enquiries" on public.enquiries for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage materials" on public.materials for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage quotations" on public.quotations for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage quotation items" on public.quotation_items for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage invoices" on public.invoices for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage invoice items" on public.invoice_items for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage testimonials" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());
