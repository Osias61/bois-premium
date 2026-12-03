-- =============================================================================
-- Bois Premium — Schéma initial PostgreSQL & Politiques RLS Supabase
-- À exécuter dans : Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Table des rôles administrateurs (principe du moindre privilège)
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

-- Fonction utilitaire sécurisée pour vérifier si l'utilisateur courant est admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role = 'admin'
  );
$$;

drop policy if exists "user_roles_select_own" on public.user_roles;
create policy "user_roles_select_own"
  on public.user_roles
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 2. Table des produits (alignée avec bois_avenue_catalogue_propre.csv)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null default 'Bois de chauffage',
  price_cents integer not null check (price_cents >= 0),
  compare_at_price_cents integer check (compare_at_price_cents is null or compare_at_price_cents >= 0),
  discount_percent integer check (discount_percent is null or (discount_percent >= 0 and discount_percent <= 99)),
  rating numeric(3, 1),
  reviews_count integer not null default 0,
  availability text not null default 'En stock — expédition rapide',
  essence text not null default '100% feuillus durs',
  log_length text not null default '33 cm',
  volume text not null default '',
  weight_approx text,
  drying text,
  moisture_level text,
  pci text,
  ash_rate text,
  quality text,
  log_type text,
  origin text default '100% bois français',
  conditioning text,
  usage_timing text,
  ignition_behavior text,
  combustion_performance text,
  short_summary text not null default '',
  description text not null default '',
  image_url text not null default '/products/melange-de-bois-durs-33cm-palette-de-29-steres-1.avif',
  stock integer not null default 20 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_active on public.products (is_active);
create index if not exists idx_products_log_length on public.products (log_length);

alter table public.products enable row level security;

drop policy if exists "products_public_read_active" on public.products;
create policy "products_public_read_active"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
  on public.products
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
  on public.products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
  on public.products
  for delete
  to authenticated
  using (public.is_admin());

-- 3. Table des commandes
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_address text not null,
  delivery_postal_code text not null,
  delivery_city text not null,
  delivery_notes text,
  total_cents integer not null check (total_cents >= 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'preparing', 'delivered', 'cancelled')),
  stripe_link_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

alter table public.orders enable row level security;

-- Lecture et mise à jour des commandes réservées aux administrateurs
-- La création passe uniquement par la fonction RPC sécurisée `create_order_secure`
drop policy if exists "orders_admin_select" on public.orders;
create policy "orders_admin_select"
  on public.orders
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
  on public.orders
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Table des lignes de commande
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity > 0),
  subtotal_cents integer not null check (subtotal_cents >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

alter table public.order_items enable row level security;

drop policy if exists "order_items_admin_select" on public.order_items;
create policy "order_items_admin_select"
  on public.order_items
  for select
  to authenticated
  using (public.is_admin());

-- 5. Table de journalisation des emails (prête en dur avant branchement Resend)
create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  recipient_email text not null,
  email_type text not null check (email_type in ('admin_notification', 'customer_recap')),
  subject text not null,
  body_text text not null,
  status text not null default 'simulated' check (status in ('simulated', 'sent', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_email_logs_order_id on public.email_logs (order_id);

alter table public.email_logs enable row level security;

drop policy if exists "email_logs_admin_select" on public.email_logs;
create policy "email_logs_admin_select"
  on public.email_logs
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "email_logs_admin_update" on public.email_logs;
create policy "email_logs_admin_update"
  on public.email_logs
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Trigger updated_at automatique
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 7. Fonction serveur sécurisée de création de commande
-- Recalcule tous les prix depuis la table products (ne fait jamais confiance au client)
-- et génère les 2 notifications email (boutique en dur + récapitulatif client).
create or replace function public.create_order_secure(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_delivery_address text,
  p_delivery_postal_code text,
  p_delivery_city text,
  p_delivery_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_total_cents integer := 0;
  v_item jsonb;
  v_product record;
  v_qty integer;
  v_lines_text text := '';
  -- Adresse vendeur en dur en attendant la configuration finale Resend :
  v_merchant_email text := 'commandes@bois-premium.fr';
  v_customer_body text;
  v_admin_body text;
begin
  if coalesce(trim(p_customer_name), '') = ''
     or coalesce(trim(p_customer_email), '') = ''
     or coalesce(trim(p_customer_phone), '') = ''
     or coalesce(trim(p_delivery_address), '') = ''
     or coalesce(trim(p_delivery_postal_code), '') = ''
     or coalesce(trim(p_delivery_city), '') = '' then
    raise exception 'Veuillez renseigner toutes les coordonnées de livraison obligatoires.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Votre panier est vide.';
  end if;

  v_order_number := 'BP-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  -- Première passe : vérification des produits, stocks et calcul du total réel côté serveur
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item->>'quantity')::integer, 0);
    if v_qty <= 0 then
      raise exception 'Quantité invalide dans le panier.';
    end if;

    select id, name, price_cents, stock, is_active
      into v_product
      from public.products
      where id = (v_item->>'product_id')::uuid
      for update;

    if not found or not v_product.is_active then
      raise exception 'Un produit sélectionné n''est plus disponible.';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Stock insuffisant pour "%".', v_product.name;
    end if;

    v_total_cents := v_total_cents + (v_product.price_cents * v_qty);
  end loop;

  insert into public.orders (
    order_number,
    customer_name,
    customer_email,
    customer_phone,
    delivery_address,
    delivery_postal_code,
    delivery_city,
    delivery_notes,
    total_cents,
    status
  ) values (
    v_order_number,
    trim(p_customer_name),
    trim(p_customer_email),
    trim(p_customer_phone),
    trim(p_delivery_address),
    trim(p_delivery_postal_code),
    trim(p_delivery_city),
    nullif(trim(coalesce(p_delivery_notes, '')), ''),
    v_total_cents,
    'pending_payment'
  )
  returning id into v_order_id;

  -- Deuxième passe : insertion des lignes et décrémentation du stock
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;

    select id, name, price_cents
      into v_product
      from public.products
      where id = (v_item->>'product_id')::uuid;

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      unit_price_cents,
      quantity,
      subtotal_cents
    ) values (
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.price_cents,
      v_qty,
      v_product.price_cents * v_qty
    );

    update public.products
      set stock = stock - v_qty
      where id = v_product.id;

    v_lines_text := v_lines_text || format(
      '- %s x %s (%s €)%s',
      v_qty,
      v_product.name,
      to_char((v_product.price_cents * v_qty) / 100.0, 'FM999990D00'),
      E'\n'
    );
  end loop;

  v_customer_body := format(
    E'Bonjour %s,\n\nMerci pour votre commande chez Bois Premium !\n\nNuméro de commande : %s\n\nArticles commandés :\n%s\nLivraison : Offerte (0,00 €)\nTotal à régler : %s €\n\nAdresse de livraison :\n%s\n%s %s\nTéléphone : %s\n\nProchaine étape :\nNotre équipe va vérifier votre commande et vous envoyer très prochainement votre lien de paiement sécurisé Stripe par email.\n\nÀ très vite,\nL''équipe Bois Premium',
    trim(p_customer_name),
    v_order_number,
    v_lines_text,
    to_char(v_total_cents / 100.0, 'FM999990D00'),
    trim(p_delivery_address),
    trim(p_delivery_postal_code),
    trim(p_delivery_city),
    trim(p_customer_phone)
  );

  v_admin_body := format(
    E'Nouvelle commande reçue sur Bois Premium !\n\nNuméro : %s\nClient : %s (%s / %s)\nAdresse : %s, %s %s\nNotes livraison : %s\n\nArticles :\n%s\nTotal : %s €\n\nAction requise : envoyer le lien de paiement Stripe au client depuis l''espace admin.',
    v_order_number,
    trim(p_customer_name),
    trim(p_customer_email),
    trim(p_customer_phone),
    trim(p_delivery_address),
    trim(p_delivery_postal_code),
    trim(p_delivery_city),
    coalesce(nullif(trim(coalesce(p_delivery_notes, '')), ''), 'Aucune'),
    v_lines_text,
    to_char(v_total_cents / 100.0, 'FM999990D00')
  );

  insert into public.email_logs (order_id, recipient_email, email_type, subject, body_text, status)
  values
    (
      v_order_id,
      v_merchant_email,
      'admin_notification',
      format('[Bois Premium] Nouvelle commande %s', v_order_number),
      v_admin_body,
      'simulated'
    ),
    (
      v_order_id,
      trim(p_customer_email),
      'customer_recap',
      format('Confirmation de votre commande %s — Bois Premium', v_order_number),
      v_customer_body,
      'simulated'
    );

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_cents', v_total_cents,
    'status', 'pending_payment'
  );
end;
$$;

grant execute on function public.create_order_secure(
  text, text, text, text, text, text, text, jsonb
) to anon, authenticated;
