alter table public.business_settings
  add column if not exists validity_days integer not null default 14
    check (validity_days >= 1);

alter table public.quotations
  add column if not exists customer_phone text,
  add column if not exists project_duration text,
  add column if not exists scope_inclusions text,
  add column if not exists scope_exclusions text,
  add column if not exists warranty text;

alter table public.invoices
  add column if not exists labour_charges numeric(14,2) not null default 0,
  add column if not exists transportation_charges numeric(14,2) not null default 0,
  add column if not exists additional_expenses jsonb not null default '[]'::jsonb;

create or replace function public.save_quotation_with_details(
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
  v_saved record;
begin
  if not public.is_staff_or_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if length(coalesce(p_quotation->>'customer_phone', '')) > 50
    or length(coalesce(p_quotation->>'project_duration', '')) > 100
    or length(coalesce(p_quotation->>'scope_inclusions', '')) > 5000
    or length(coalesce(p_quotation->>'scope_exclusions', '')) > 5000
    or length(coalesce(p_quotation->>'warranty', '')) > 2000 then
    raise exception 'Quotation details exceed the allowed length' using errcode = '22023';
  end if;

  select saved.id, saved.quotation_number into v_saved
  from public.save_quotation(p_quotation_id, p_quotation, p_items, p_duplicate) as saved;

  update public.quotations set
    customer_phone = nullif(btrim(p_quotation->>'customer_phone'), ''),
    project_duration = nullif(btrim(p_quotation->>'project_duration'), ''),
    scope_inclusions = nullif(btrim(p_quotation->>'scope_inclusions'), ''),
    scope_exclusions = nullif(btrim(p_quotation->>'scope_exclusions'), ''),
    warranty = nullif(btrim(p_quotation->>'warranty'), '')
  where public.quotations.id = v_saved.id;

  return query select v_saved.id, v_saved.quotation_number;
end;
$$;

create or replace function public.create_invoice_from_quotation_with_details(
  p_quotation_id uuid,
  p_due_date date default null
)
returns table(id uuid, invoice_number text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_created record;
begin
  if not public.is_staff_or_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  select created.id, created.invoice_number into v_created
  from public.create_invoice_from_quotation(p_quotation_id, p_due_date) as created;

  update public.invoices as invoice set
    labour_charges = quotation.labour_charges,
    transportation_charges = quotation.transportation_charges,
    additional_expenses = quotation.additional_expenses
  from public.quotations as quotation
  where invoice.id = v_created.id
    and quotation.id = p_quotation_id;

  return query select v_created.id, v_created.invoice_number;
end;
$$;

revoke all on function public.save_quotation_with_details(uuid, jsonb, jsonb, boolean) from public, anon;
revoke all on function public.create_invoice_from_quotation_with_details(uuid, date) from public, anon;
grant execute on function public.save_quotation_with_details(uuid, jsonb, jsonb, boolean) to authenticated;
grant execute on function public.create_invoice_from_quotation_with_details(uuid, date) to authenticated;
