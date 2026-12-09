-- =============================================================================
-- Bois Premium — Catégorie Bois compressé : table dédiée, RLS & RPC commande
-- À exécuter dans : Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. Table dédiée aux produits de bois compressé / densifié
create table if not exists public.compressed_wood_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null default 'Bois compressé',
  range_type text not null check (
    range_type in ('day_premium', 'day_comfort', 'oak_briquette', 'night_long_burn')
  ),
  price_cents integer not null check (price_cents >= 0),
  compare_at_price_cents integer check (
    compare_at_price_cents is null or compare_at_price_cents >= 0
  ),
  discount_percent integer check (
    discount_percent is null or (discount_percent >= 0 and discount_percent <= 99)
  ),
  rating numeric(3, 2),
  reviews_count integer not null default 0 check (reviews_count >= 0),
  availability text not null default 'En stock — expédition rapide',
  essence text not null default '100 % feuillus (chêne & hêtre)',
  log_length text not null,
  section_dimension text not null,
  moisture_level text not null,
  storage_advice text,
  composition text not null,
  additives text not null default 'Zéro additif, 100 % naturel',
  ash_rate text not null,
  burn_duration text not null,
  pci text not null,
  pallet_dimensions text not null,
  pallet_capacity text not null,
  package_weight text,
  package_dimensions text,
  package_capacity text,
  package_wrapping text,
  conditioning text not null default 'Palette filmée',
  origin text not null default 'France, forêts gérées durablement',
  short_summary text not null default '',
  description text not null default '',
  image_url text not null,
  gallery_images jsonb not null default '[]'::jsonb,
  stock integer not null default 20 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_compressed_wood_active_price
  on public.compressed_wood_products (price_cents)
  where is_active = true;

create index if not exists idx_compressed_wood_range
  on public.compressed_wood_products (range_type);

alter table public.compressed_wood_products enable row level security;

drop policy if exists "compressed_wood_public_read_active" on public.compressed_wood_products;
create policy "compressed_wood_public_read_active"
  on public.compressed_wood_products
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "compressed_wood_admin_insert" on public.compressed_wood_products;
create policy "compressed_wood_admin_insert"
  on public.compressed_wood_products
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "compressed_wood_admin_update" on public.compressed_wood_products;
create policy "compressed_wood_admin_update"
  on public.compressed_wood_products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "compressed_wood_admin_delete" on public.compressed_wood_products;
create policy "compressed_wood_admin_delete"
  on public.compressed_wood_products
  for delete
  to authenticated
  using (public.is_admin());

drop trigger if exists trg_compressed_wood_updated_at on public.compressed_wood_products;
create trigger trg_compressed_wood_updated_at
  before update on public.compressed_wood_products
  for each row execute function public.set_updated_at();

-- 2. Extension propre de order_items pour référencer la nouvelle table
alter table public.order_items
  add column if not exists compressed_product_id uuid
  references public.compressed_wood_products(id) on delete set null;

create index if not exists idx_order_items_compressed_product_id
  on public.order_items (compressed_product_id);

-- 3. Mise à jour sécurisée de create_order_secure (supporte Bois de chauffage + Bois compressé)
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
  v_item_uuid uuid;
  v_product record;
  v_compressed record;
  v_qty integer;
  v_lines_text text := '';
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

  -- Première passe : verrouillage, contrôle disponibilité/stock et calcul du total réel serveur
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item->>'quantity')::integer, 0);
    if v_qty <= 0 then
      raise exception 'Quantité invalide dans le panier.';
    end if;

    v_item_uuid := (v_item->>'product_id')::uuid;

    select id, name, price_cents, stock, is_active
      into v_product
      from public.products
      where id = v_item_uuid
      for update;

    if found then
      if not v_product.is_active then
        raise exception 'Un produit sélectionné n''est plus disponible.';
      end if;
      if v_product.stock < v_qty then
        raise exception 'Stock insuffisant pour "%".', v_product.name;
      end if;
      v_total_cents := v_total_cents + (v_product.price_cents * v_qty);
    else
      select id, name, price_cents, stock, is_active
        into v_compressed
        from public.compressed_wood_products
        where id = v_item_uuid
        for update;

      if not found or not v_compressed.is_active then
        raise exception 'Un produit sélectionné n''est plus disponible.';
      end if;
      if v_compressed.stock < v_qty then
        raise exception 'Stock insuffisant pour "%".', v_compressed.name;
      end if;
      v_total_cents := v_total_cents + (v_compressed.price_cents * v_qty);
    end if;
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

  -- Deuxième passe : insertion des lignes et décrémentation sur la table concernée
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    v_item_uuid := (v_item->>'product_id')::uuid;

    select id, name, price_cents
      into v_product
      from public.products
      where id = v_item_uuid;

    if found then
      insert into public.order_items (
        order_id,
        product_id,
        compressed_product_id,
        product_name,
        unit_price_cents,
        quantity,
        subtotal_cents
      ) values (
        v_order_id,
        v_product.id,
        null,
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
    else
      select id, name, price_cents
        into v_compressed
        from public.compressed_wood_products
        where id = v_item_uuid;

      insert into public.order_items (
        order_id,
        product_id,
        compressed_product_id,
        product_name,
        unit_price_cents,
        quantity,
        subtotal_cents
      ) values (
        v_order_id,
        null,
        v_compressed.id,
        v_compressed.name,
        v_compressed.price_cents,
        v_qty,
        v_compressed.price_cents * v_qty
      );

      update public.compressed_wood_products
        set stock = stock - v_qty
        where id = v_compressed.id;

      v_lines_text := v_lines_text || format(
        '- %s x %s (%s €)%s',
        v_qty,
        v_compressed.name,
        to_char((v_compressed.price_cents * v_qty) / 100.0, 'FM999990D00'),
        E'\n'
      );
    end if;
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

-- 4. Seed idempotent des 4 gammes de bois compressé (images dédupliquées sans marque tierce)
insert into public.compressed_wood_products (
  id, name, slug, category, range_type,
  price_cents, compare_at_price_cents, discount_percent,
  rating, reviews_count, availability, essence,
  log_length, section_dimension, moisture_level, storage_advice,
  composition, additives, ash_rate, burn_duration, pci,
  pallet_dimensions, pallet_capacity,
  package_weight, package_dimensions, package_capacity, package_wrapping,
  conditioning, origin, short_summary, description,
  image_url, gallery_images, stock, is_active
)
values
  (
    '22222222-2222-4222-8222-222222222201',
    'Bûches de jour premium',
    'buches-de-jour-premium',
    'Bois compressé',
    'day_premium',
    44000, 52000, 15,
    4.58, 132,
    'En stock — expédition rapide',
    '100 % feuillus (chêne et hêtre)',
    '28 cm (±3 cm)',
    'Diamètre 8,5 cm',
    '< 8 %',
    'Au sec, dans un local fermé (garage ou abri ventilé)',
    'Sciure et copeaux non traités issus du recyclage de bois sec (90 % chêne, 10 % hêtre)',
    'Zéro additif, 100 % naturel (sans colle ni liant)',
    '< 1 %',
    '1h30 à 2h30 selon l''appareil',
    'PCI > 4,9 kWh/kg',
    '80 cm x 120 cm x 160 cm',
    '80 colis (équivalent ~5 stères)',
    '12 kg ± 8 %',
    '30 x 27 x 17 cm',
    '6 bûches par carton',
    'Carton 100 % recyclé et recyclable',
    'Palette de 80 cartons filmée',
    'France, forêts gérées durablement',
    'Bûches densifiées haute qualité (humidité < 8 %, PCI > 4,9 kWh/kg) en cartons recyclables. Livraison offerte en France, Belgique, Allemagne et Norvège.',
    E'Grâce à ses sciures de chêne et de hêtre non traitées, nos bûches de jour premium affichent un taux d''humidité inférieur à 8 %, soit plus de deux fois moins qu''un bois traditionnel.\n\nPoints forts :\n• Pouvoir calorifique supérieur à 4,9 kWh/kg et montée en température rapide.\n• Combustion quasi totale (< 1 % de cendres) limitant l''encrassement de la vitre et des conduits.\n• Tenue au feu de 1h30 à 2h30 (jusqu''à 3 h sur poêle récent) sur tous types de foyers : poêles, inserts, cheminées, chaudières.\n• Conditionnement propre en 80 cartons de 6 bûches (12 kg) sur palette filmée (4 fois moins d''encombrement).\n\nLivraison offerte en palette filmée en France, Belgique, Allemagne et Norvège.',
    '/products/compressed/buches-de-jour-premium-1.jpg?v=2',
    '["/products/compressed/buches-de-jour-premium-1.jpg?v=2", "/products/compressed/buches-de-jour-premium-2.jpg?v=2", "/products/compressed/buches-de-jour-premium-3.jpg?v=2"]'::jsonb,
    24,
    true
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'Bûches Confort pas cher',
    'buches-confort-pas-cher',
    'Bois compressé',
    'day_comfort',
    39000, 46000, 15,
    4.20, 5,
    'En stock — expédition rapide',
    '100 % feuillus naturels',
    '30 cm (±3 cm)',
    'Diamètre 8,5 cm',
    '< 10 %',
    'Au sec, dans un local fermé (garage par exemple)',
    'Sciure et copeaux non traités issus de la récupération de chutes de bois sec',
    'Zéro additif, 100 % naturel',
    '< 1,5 %',
    '1h30 en moyenne',
    'PCI > 4,6 kWh/kg',
    '80 cm x 120 cm x 160 cm',
    '96 colis (packs de 5 bûches)',
    '~9,65 kg par pack',
    '43 x 27 x 8,5 cm',
    '5 bûches par pack',
    'Polyéthylène 50 % recyclé et 100 % recyclable',
    'Palette de 96 packs filmée',
    'France, forêts gérées durablement',
    'La solution bois compressé économique pour chauffer toute la saison : humidité < 10 %, PCI > 4,6 kWh/kg. Palette de 96 packs livrée gratuitement.',
    E'Les bûches Confort offrent l''essentiel de la performance du bois densifié à tarif maîtrisé pour chauffer efficacement au quotidien.\n\nCaractéristiques clés :\n• 100 % feuillus non traités, compression à chaud sans colle ni liant.\n• Humidité inférieure à 10 % et pouvoir calorifique > 4,6 kWh/kg pour un allumage facile.\n• Palette compacte de 96 packs de 5 bûches faciles à manipuler et stocker au garage.\n• Moins de 1,5 % de cendres après combustion.\n\nLivraison offerte en France, Belgique, Allemagne et Norvège.',
    '/products/compressed/buches-confort-pas-cher-1.jpg?v=2',
    '["/products/compressed/buches-confort-pas-cher-1.jpg?v=2", "/products/compressed/buches-confort-pas-cher-2.jpg?v=2", "/products/compressed/buches-confort-pas-cher-3.jpg?v=2"]'::jsonb,
    30,
    true
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    'Briquette de bois compressé 100% Chêne',
    'briquette-de-bois-compresse-100-chene',
    'Bois compressé',
    'oak_briquette',
    47800, 55000, 13,
    3.50, 6,
    'En stock — expédition rapide',
    '100 % Chêne',
    '16 cm',
    'Section rectangulaire 7 x 10 cm',
    '< 8 %',
    'À stocker dans un endroit ventilé ou dans un abri fermé',
    'Sciure et copeaux de chêne non traités + fibres de Miscanthus',
    'Zéro additif, 100 % naturel',
    '< 1,5 %',
    '1h30 en moyenne',
    'Supérieur à 4,8 kWh/kg',
    '80 cm x 120 cm x 160 cm',
    '108 packs (864 briquettes)',
    '8,9 kg par pack',
    '32 x 14 x 20 cm',
    '8 briquettes par pack',
    'Film compact recyclable',
    'Palette de 108 packs filmée',
    'France, forêts gérées durablement',
    'Format pavé compact 16 cm (100 % chêne, humidité < 8 %, PCI > 4,8 kWh/kg) idéal pour petits foyers, inserts et poêles compacts.',
    E'Nos briquettes rectangulaires 100 % Chêne sont spécialement calibrées pour les petits foyers, inserts compacts et poêles à bois exigeant une manipulation facile.\n\nAtouts majeurs :\n• Format compact 16 x 7 x 10 cm empilable sans perdre de place.\n• Humidité < 8 % et pouvoir calorifique supérieur à 4,8 kWh/kg.\n• Combustion propre à haut rendement sans additif chimique.\n• Palette complète de 108 packs de 8 briquettes (8,9 kg par pack).\n\nLivraison offerte en France, Belgique, Allemagne et Norvège.',
    '/products/compressed/briquette-bois-compresse-100-chene-1.jpg?v=2',
    '["/products/compressed/briquette-bois-compresse-100-chene-1.jpg?v=2", "/products/compressed/briquette-bois-compresse-100-chene-2.jpg?v=2"]'::jsonb,
    18,
    true
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    'Bûches de nuit longue durée',
    'buches-de-nuit-longue-duree',
    'Bois compressé',
    'night_long_burn',
    54800, 63000, 13,
    4.50, 8,
    'En stock — expédition rapide',
    'Écorces & feuillus durs compressés',
    '28 cm (±3 cm)',
    'Diamètre 7,5 cm',
    '< 8 %',
    'Au sec, dans un local fermé (garage par exemple)',
    'Écorces, sciure et copeaux non traités issus de la récupération',
    'Zéro additif, 100 % naturel',
    '< 4 %',
    'De 6 h à 8 h selon l''appareil',
    'Supérieur à 4,8 kWh/kg',
    '80 cm x 120 cm x 160 cm',
    '128 packs (640 bûches)',
    '7,5 kg ± 5 %',
    '38 x 29 x 7,5 cm',
    '5 bûches par pack',
    'Polyéthylène 50 % recyclé et 100 % recyclable',
    'Palette de 128 packs filmée',
    'France, forêts gérées durablement',
    'Combustion lente 6 à 8 heures pour maintenir vos braises toute la nuit sans recharger. Humidité < 8 %, PCI > 4,8 kWh/kg.',
    E'Spécialement conçues pour prendre le relais en fin de soirée, les bûches de nuit longue durée maintiennent une combustion lente et des braises chaudes pendant 6 à 8 heures.\n\nPourquoi les associer à vos bûches de jour :\n• Jusqu''à 6 à 8 h de tenue au feu selon votre poêle ou insert : retrouvez des braises le matin pour rallumer facilement.\n• Riches en écorces naturelles compressées, sans liant ni additif.\n• Humidité < 8 % et pouvoir calorifique supérieur à 4,8 kWh/kg.\n• Palette de 128 packs de 5 bûches (7,5 kg par pack).\n\nLivraison offerte en France, Belgique, Allemagne et Norvège.',
    '/products/compressed/buches-de-nuit-longue-duree-1.jpg?v=2',
    '["/products/compressed/buches-de-nuit-longue-duree-1.jpg?v=2", "/products/compressed/buches-de-nuit-longue-duree-2.jpg?v=2"]'::jsonb,
    16,
    true
  )
on conflict (slug) do update set
  name = excluded.name,
  range_type = excluded.range_type,
  price_cents = excluded.price_cents,
  compare_at_price_cents = excluded.compare_at_price_cents,
  discount_percent = excluded.discount_percent,
  rating = excluded.rating,
  reviews_count = excluded.reviews_count,
  essence = excluded.essence,
  log_length = excluded.log_length,
  section_dimension = excluded.section_dimension,
  moisture_level = excluded.moisture_level,
  storage_advice = excluded.storage_advice,
  composition = excluded.composition,
  additives = excluded.additives,
  ash_rate = excluded.ash_rate,
  burn_duration = excluded.burn_duration,
  pci = excluded.pci,
  pallet_dimensions = excluded.pallet_dimensions,
  pallet_capacity = excluded.pallet_capacity,
  package_weight = excluded.package_weight,
  package_dimensions = excluded.package_dimensions,
  package_capacity = excluded.package_capacity,
  package_wrapping = excluded.package_wrapping,
  conditioning = excluded.conditioning,
  origin = excluded.origin,
  short_summary = excluded.short_summary,
  description = excluded.description,
  image_url = excluded.image_url,
  gallery_images = excluded.gallery_images,
  stock = excluded.stock,
  is_active = excluded.is_active;
