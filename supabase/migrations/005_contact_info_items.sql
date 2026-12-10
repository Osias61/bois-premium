-- =============================================================================
-- Bois Premium — Coordonnées éditables depuis l'espace administrateur
-- =============================================================================

create table if not exists public.contact_info_items (
  id uuid primary key default gen_random_uuid(),
  icon_type text not null default 'other' check (
    icon_type in ('phone', 'email', 'address', 'delivery', 'hours', 'other')
  ),
  title text not null,
  value text not null,
  subtitle text,
  href text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_info_active_order
  on public.contact_info_items (sort_order asc, created_at asc)
  where is_active = true;

alter table public.contact_info_items enable row level security;

drop policy if exists "contact_info_public_read_active" on public.contact_info_items;
create policy "contact_info_public_read_active"
  on public.contact_info_items
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "contact_info_admin_insert" on public.contact_info_items;
create policy "contact_info_admin_insert"
  on public.contact_info_items
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "contact_info_admin_update" on public.contact_info_items;
create policy "contact_info_admin_update"
  on public.contact_info_items
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "contact_info_admin_delete" on public.contact_info_items;
create policy "contact_info_admin_delete"
  on public.contact_info_items
  for delete
  to authenticated
  using (public.is_admin());

drop trigger if exists trg_contact_info_updated_at on public.contact_info_items;
create trigger trg_contact_info_updated_at
  before update on public.contact_info_items
  for each row execute function public.set_updated_at();

-- Seed idempotent des coordonnées initiales
insert into public.contact_info_items (id, icon_type, title, value, subtitle, href, sort_order, is_active)
values
  (
    '33333333-3333-4333-8333-333333333301',
    'phone',
    'Téléphone',
    '+33 1 86 95 42 10',
    'Lun – Ven : 8h30 – 18h30 • Sam : 9h00 – 13h00',
    'tel:+33186954210',
    1,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'email',
    'Email commandes & SAV',
    'commandes@bois-premium.fr',
    'Réponse moyenne sous 24 h ouvrées',
    'mailto:commandes@bois-premium.fr',
    2,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'address',
    'Plateforme logistique',
    'Zone Logistique des Chênes, 14 Allée Forestière',
    '69100 Villeurbanne — France',
    null,
    3,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'delivery',
    'Zones desservies (Livraison offerte)',
    'France, Belgique, Allemagne et Norvège',
    'Expédition sous 48 h ouvrées sur rendez-vous (3 à 5 jours ouvrés).',
    null,
    4,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    'hours',
    'Préparation & expéditions',
    'Du lundi au samedi',
    'Palettes filmées et protégées contre l''humidité.',
    null,
    5,
    true
  )
on conflict (id) do nothing;
