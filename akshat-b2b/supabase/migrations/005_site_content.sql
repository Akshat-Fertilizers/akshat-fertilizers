-- =============================================================================
-- Akshat Fertilizers B2B — Admin-editable site content (additive to 002/003/004)
-- A simple key→JSON content store that drives the public pages (About, Vision,
-- Mission, Leadership, Agri facts, Crop knowledge). Admins edit it from the
-- admin "Content" tab; everyone can read it. Images are stored in the public
-- Supabase Storage bucket `content` (or a pasted URL).
-- Idempotent & safe to run after 004.
-- =============================================================================

create table if not exists public.site_content (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id)
);

alter table public.site_content enable row level security;
drop policy if exists site_content_read  on public.site_content;
create policy site_content_read  on public.site_content for select using (true);
drop policy if exists site_content_admin on public.site_content;
create policy site_content_admin on public.site_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.site_content from anon, authenticated;
grant  select on public.site_content to anon, authenticated;
grant  insert, update, delete on public.site_content to authenticated;

-- Admin upsert that stamps updated_by/at.
create or replace function public.set_site_content(p_key text, p_value jsonb)
returns public.site_content language plpgsql security definer set search_path = public as $$
declare r public.site_content%rowtype;
begin
  if not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  if p_key is null or btrim(p_key) = '' then raise exception 'INVALID_KEY'; end if;
  insert into public.site_content (key, value, updated_by, updated_at)
  values (btrim(p_key), coalesce(p_value, '{}'::jsonb), auth.uid(), now())
  on conflict (key) do update set value = excluded.value, updated_by = auth.uid(), updated_at = now()
  returning * into r;
  return r;
end $$;
revoke execute on function public.set_site_content(text, jsonb) from public, anon;
grant  execute on function public.set_site_content(text, jsonb) to authenticated;

-- Seed placeholder content (kept only if the key does not exist yet, so admin edits survive re-runs).
insert into public.site_content (key, value) values
('about', '{"heading":"About Akshat Fertilizers","body":"Akshat Fertilizers and Chemicals Industries Ltd. manufactures water-soluble fertilizers, micronutrients and bio-stimulants for Indian agriculture, supplying dealers and farmers with dependable, high-quality crop nutrition.","vision":"To make high-quality, affordable crop nutrition accessible to every farmer.","mission":"Deliver scientifically formulated fertilizers and dependable dealer partnerships that improve soil health and farm yields.","image_url":null}'),
('leadership', '{"heading":"Our Leadership","subheading":"The directors driving Akshat Fertilizers commitment to quality crop nutrition and dependable dealer partnerships.","members":[{"name":"Managing Director","title":"Managing Director","bio":"Steering the vision of accessible, high-quality crop nutrition for every farmer.","photo_url":null},{"name":"Director — Operations","title":"Director — Operations","bio":"Oversees manufacturing, quality control and nationwide dealer distribution.","photo_url":null},{"name":"Director — Sales and Agronomy","title":"Director — Sales and Agronomy","bio":"Leads field support, dealer partnerships and on-ground agronomy guidance.","photo_url":null}]}'),
('agri_facts', '{"heading":"Indian agriculture at a glance","subheading":"Why balanced crop nutrition matters.","facts":[{"stat":"54%","label":"of the Indian workforce depends on agriculture","source":""},{"stat":"Over 50%","label":"of fertilizer used is urea; balanced nutrition improves yields","source":""},{"stat":"4:2:1","label":"the N:P:K balance recommended for many Indian soils","source":""}]}'),
('knowledge', '{"heading":"Crop nutrition knowledge","intro":"Practical, crop-wise fertilizer guidance for dealers and farmers.","crops":[{"crop":"Wheat","season":"Rabi","fertilizers":"NPK 12:32:16 at sowing; urea top-dressing at tillering and jointing.","notes":"Balanced phosphorus at sowing supports strong root development.","image_url":null},{"crop":"Cotton","season":"Kharif","fertilizers":"Water-soluble NPK with micronutrients (zinc, boron) through flowering.","notes":"Foliar micronutrients during squaring reduce flower drop.","image_url":null},{"crop":"Soybean","season":"Kharif","fertilizers":"Phosphorus-rich base dose; sulphur and micronutrients for oil content.","notes":"Seed treatment with bio-stimulants improves early vigour.","image_url":null}]}')
on conflict (key) do nothing;
