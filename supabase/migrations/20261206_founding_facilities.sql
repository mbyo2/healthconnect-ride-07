-- Founding 10 (CEO 2026-12-02): public Founding Wall + counter, driven ONLY
-- by facilities a superadmin has marked as SIGNED, with the facility's
-- consent to be named recorded on the row. Interest/applications never
-- count. Public reads go through get_founding_wall() which exposes only
-- display name + sequence + month signed — no commercial details.
-- The programme cap is 10, enforced by mark_founding_facility(); the older
-- Founding Clinics cohort cap platform default (5) is a separate knob and
-- is NOT changed by this migration.

create table public.founding_facilities (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null unique
    references public.healthcare_institutions(id) on delete cascade,
  sequence int not null unique check (sequence between 1 and 10),
  display_name text not null check (char_length(trim(display_name)) > 0),
  public_consent boolean not null default false,
  signed_at timestamptz not null default now(),
  marked_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.founding_facilities enable row level security;
-- No anon/authenticated policies: all access is via the definer RPCs below.
revoke all on public.founding_facilities from public, anon, authenticated;
grant select, insert, update, delete on public.founding_facilities to service_role;

-- Claim-flow tag: where an institution application came from.
alter table public.institution_applications
  add column if not exists source text
  check (source is null or source in ('founding10'));

-- Public wall + counter. Signed count includes signed facilities that have
-- not consented to be named (they hold a place; they are just not listed).
create or replace function public.get_founding_wall()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'cap', 10,
    'claimed', (select count(*) from public.founding_facilities),
    'wall', coalesce((
      select jsonb_agg(jsonb_build_object(
               'sequence', f.sequence,
               'display_name', f.display_name,
               'signed_month', to_char(f.signed_at, 'FMMonth YYYY'))
             order by f.sequence)
      from public.founding_facilities f
      where f.public_consent = true
    ), '[]'::jsonb)
  );
$$;
revoke execute on function public.get_founding_wall() from public;
grant execute on function public.get_founding_wall() to anon, authenticated;

-- Superadmin: record a signing. Assigns the lowest free sequence, refuses
-- past the cap of 10, and sets the Commercial Terms founding-cohort flag in
-- the same transaction so the two never drift.
create or replace function public.mark_founding_facility(
  p_institution_id uuid, p_display_name text, p_public_consent boolean)
returns public.founding_facilities
language plpgsql security definer set search_path = public as $$
declare v_seq int; v_row public.founding_facilities;
begin
  if not public.has_role(auth.uid(), 'super_admin'::app_role) then
    raise exception 'Only a platform super admin can record a Founding Facility signing.';
  end if;
  if coalesce(trim(p_display_name), '') = '' then
    raise exception 'Enter the facility name exactly as it may appear in public.';
  end if;
  select min(s) into v_seq from generate_series(1, 10) as s
   where s not in (select sequence from public.founding_facilities);
  if v_seq is null then
    raise exception 'All 10 founding places are taken.';
  end if;
  insert into public.founding_facilities
    (institution_id, sequence, display_name, public_consent, marked_by)
  values (p_institution_id, v_seq, trim(p_display_name),
          coalesce(p_public_consent, false), auth.uid())
  on conflict (institution_id) do update
    set display_name = excluded.display_name,
        public_consent = excluded.public_consent,
        updated_at = now()
  returning * into v_row;
  insert into public.institution_commercial_terms (institution_id, is_founding_cohort, updated_by)
  values (p_institution_id, true, auth.uid())
  on conflict (institution_id) do update
    set is_founding_cohort = true, updated_by = auth.uid(), updated_at = now();
  return v_row;
end $$;
revoke execute on function public.mark_founding_facility(uuid, text, boolean) from public, anon;
grant execute on function public.mark_founding_facility(uuid, text, boolean) to authenticated;

create or replace function public.unmark_founding_facility(p_institution_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'super_admin'::app_role) then
    raise exception 'Only a platform super admin can remove a Founding Facility.';
  end if;
  delete from public.founding_facilities where institution_id = p_institution_id;
  update public.institution_commercial_terms
     set is_founding_cohort = false, updated_by = auth.uid(), updated_at = now()
   where institution_id = p_institution_id;
end $$;
revoke execute on function public.unmark_founding_facility(uuid) from public, anon;
grant execute on function public.unmark_founding_facility(uuid) to authenticated;

-- Superadmin list for the admin UI (includes non-consented rows).
create or replace function public.list_founding_facilities()
returns table (institution_id uuid, institution_name text, sequence int,
               display_name text, public_consent boolean, signed_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'super_admin'::app_role) then
    raise exception 'Only a platform super admin can view the founding list.';
  end if;
  return query
    select f.institution_id, h.name, f.sequence, f.display_name,
           f.public_consent, f.signed_at
      from public.founding_facilities f
      join public.healthcare_institutions h on h.id = f.institution_id
     order by f.sequence;
end $$;
revoke execute on function public.list_founding_facilities() from public, anon;
grant execute on function public.list_founding_facilities() to authenticated;

-- Institution-scoped read for the in-app "Founding Facility" badge: returns
-- the institution's own founding row only to its admin/staff or a super
-- admin. Returns no rows for anyone else (the table is never read directly
-- from the client).
create or replace function public.get_institution_founding(p_institution_id uuid)
returns table (sequence int, display_name text, signed_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not (
    public.has_role(auth.uid(), 'super_admin'::app_role)
    or public.is_institution_admin(p_institution_id)
    or public.is_institution_member(p_institution_id)
  ) then
    return;
  end if;
  return query
    select f.sequence, f.display_name, f.signed_at
      from public.founding_facilities f
     where f.institution_id = p_institution_id;
end $$;
revoke execute on function public.get_institution_founding(uuid) from public, anon;
grant execute on function public.get_institution_founding(uuid) to authenticated;
