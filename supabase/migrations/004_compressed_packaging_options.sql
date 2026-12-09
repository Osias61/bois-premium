-- =============================================================================
-- Bois Premium — Options de conditionnement & calcul au pack (Bois compressé)
-- =============================================================================

-- 1. Ajout de la colonne packaging_options (JSONB) sur compressed_wood_products
alter table public.compressed_wood_products
  add column if not exists packaging_options jsonb not null default '[]'::jsonb;

-- 2. Mise à jour des 4 gammes avec leurs tarifs réels et options de conditionnement
update public.compressed_wood_products
set
  price_cents = 53200,
  compare_at_price_cents = null,
  discount_percent = null,
  packaging_options = '[
    {
      "id": "10-cartons",
      "label": "Les 10 cartons",
      "packCount": 10,
      "unitLabel": "carton",
      "weightKg": 120,
      "priceCents": 11163,
      "compareAtPriceCents": null,
      "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"
    },
    {
      "id": "20-cartons",
      "label": "Le quart 20 cartons",
      "packCount": 20,
      "unitLabel": "carton",
      "weightKg": 240,
      "priceCents": 17425,
      "compareAtPriceCents": null,
      "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"
    },
    {
      "id": "80-cartons",
      "label": "La palette 80 cartons",
      "packCount": 80,
      "unitLabel": "carton",
      "weightKg": 960,
      "priceCents": 53200,
      "compareAtPriceCents": null,
      "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"
    }
  ]'::jsonb
where slug = 'buches-de-jour-premium';

update public.compressed_wood_products
set
  price_cents = 51200,
  compare_at_price_cents = null,
  discount_percent = null,
  packaging_options = '[
    {
      "id": "27-packs",
      "label": "Le quart 27 packs - 240 kg",
      "packCount": 27,
      "unitLabel": "pack",
      "weightKg": 240,
      "priceCents": 17700,
      "compareAtPriceCents": null,
      "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"
    },
    {
      "id": "108-packs",
      "label": "La palette 108 packs - 960 kg",
      "packCount": 108,
      "unitLabel": "pack",
      "weightKg": 960,
      "priceCents": 51200,
      "compareAtPriceCents": null,
      "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"
    }
  ]'::jsonb
where slug = 'briquette-de-bois-compresse-100-chene';

update public.compressed_wood_products
set
  price_cents = 46700,
  compare_at_price_cents = 48700,
  discount_percent = 4,
  packaging_options = '[
    {
      "id": "96-packs",
      "label": "Palette 96 packs - 960 kg",
      "packCount": 96,
      "unitLabel": "pack",
      "weightKg": 960,
      "priceCents": 46700,
      "compareAtPriceCents": 48700,
      "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"
    }
  ]'::jsonb
where slug = 'buches-confort-pas-cher';

update public.compressed_wood_products
set
  price_cents = 54800,
  compare_at_price_cents = null,
  discount_percent = null,
  packaging_options = '[
    {
      "id": "32-packs",
      "label": "Le quart 32 packs - 240 kg",
      "packCount": 32,
      "unitLabel": "pack",
      "weightKg": 240,
      "priceCents": 17275,
      "compareAtPriceCents": null,
      "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"
    },
    {
      "id": "128-packs",
      "label": "La palette 128 packs - 960 kg",
      "packCount": 128,
      "unitLabel": "pack",
      "weightKg": 960,
      "priceCents": 54800,
      "compareAtPriceCents": null,
      "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"
    }
  ]'::jsonb
where slug = 'buches-de-nuit-longue-duree';

-- 3. Fonction utilitaire serveur pour calculer le prix exact d'un conditionnement ou d'un nombre de packs
create or replace function public.resolve_compressed_item_pricing(
  p_product_name text,
  p_base_price_cents integer,
  p_packaging_options jsonb,
  p_conditioning_id text,
  p_custom_pack_count integer
)
returns table (
  unit_price_cents integer,
  line_label text
)
language plpgsql
immutable
as $$
declare
  v_opt jsonb;
  v_ref jsonb;
  v_next jsonb;
  v_exact jsonb;
  v_packs integer;
  v_tier_packs integer;
  v_tier_price integer;
  v_tier_weight numeric;
  v_unit_label text;
  v_computed integer;
  v_weight_kg integer;
begin
  -- Cas 1 : nombre de packs personnalisé (ex. 5, 20, 30, 50 packs)
  if p_custom_pack_count is not null and p_custom_pack_count > 0
     and p_packaging_options is not null
     and jsonb_typeof(p_packaging_options) = 'array'
     and jsonb_array_length(p_packaging_options) > 0 then

    -- Vérifie si le nombre exact correspond à un palier existant
    select elem
      into v_exact
      from jsonb_array_elements(p_packaging_options) as elem
      where (elem->>'packCount')::integer = p_custom_pack_count
      limit 1;

    if v_exact is not null then
      unit_price_cents := (v_exact->>'priceCents')::integer;
      line_label := p_product_name || ' — ' || (v_exact->>'label');
      return next;
      return;
    end if;

    -- Prend le plus grand palier <= p_custom_pack_count, sinon le plus petit palier disponible
    select elem
      into v_ref
      from jsonb_array_elements(p_packaging_options) as elem
      where (elem->>'packCount')::integer <= p_custom_pack_count
      order by (elem->>'packCount')::integer desc
      limit 1;

    if v_ref is null then
      select elem
        into v_ref
        from jsonb_array_elements(p_packaging_options) as elem
        order by (elem->>'packCount')::integer asc
        limit 1;
    end if;

    v_tier_packs := greatest(1, (v_ref->>'packCount')::integer);
    v_tier_price := (v_ref->>'priceCents')::integer;
    v_tier_weight := coalesce((v_ref->>'weightKg')::numeric, 0);
    v_unit_label := coalesce(v_ref->>'unitLabel', 'pack');

    v_computed := round((v_tier_price::numeric * p_custom_pack_count::numeric) / v_tier_packs::numeric)::integer;

    -- Plafonnement au palier supérieur si celui-ci est moins cher (évite qu'un sous-lot coûte plus cher qu'une palette)
    select elem
      into v_next
      from jsonb_array_elements(p_packaging_options) as elem
      where (elem->>'packCount')::integer > p_custom_pack_count
      order by (elem->>'packCount')::integer asc
      limit 1;

    if v_next is not null and (v_next->>'priceCents')::integer < v_computed then
      v_computed := (v_next->>'priceCents')::integer;
    end if;

    v_weight_kg := round((v_tier_weight * p_custom_pack_count::numeric) / v_tier_packs::numeric)::integer;

    unit_price_cents := greatest(0, v_computed);
    line_label := format(
      '%s — %s %s%s (~%s kg)',
      p_product_name,
      p_custom_pack_count,
      v_unit_label,
      case when p_custom_pack_count > 1 then 's' else '' end,
      v_weight_kg
    );
    return next;
    return;
  end if;

  -- Cas 2 : option de conditionnement prédéfinie sélectionnée
  if coalesce(trim(p_conditioning_id), '') <> ''
     and p_packaging_options is not null
     and jsonb_typeof(p_packaging_options) = 'array' then
    select elem
      into v_opt
      from jsonb_array_elements(p_packaging_options) as elem
      where elem->>'id' = trim(p_conditioning_id)
      limit 1;

    if v_opt is not null then
      unit_price_cents := (v_opt->>'priceCents')::integer;
      line_label := p_product_name || ' — ' || (v_opt->>'label');
      return next;
      return;
    end if;
  end if;

  -- Cas 3 : tarif de base du produit
  unit_price_cents := p_base_price_cents;
  line_label := p_product_name;
  return next;
end;
$$;

-- 4. Mise à jour de create_order_secure pour recalculer les tarifs conditionnement / packs côté serveur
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
  v_cond_id text;
  v_custom_packs integer;
  v_resolved record;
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
    v_cond_id := nullif(trim(coalesce(v_item->>'conditioning_id', '')), '');
    v_custom_packs := nullif(coalesce((v_item->>'custom_pack_count')::integer, 0), 0);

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
      select id, name, price_cents, packaging_options, stock, is_active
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

      select unit_price_cents, line_label
        into v_resolved
        from public.resolve_compressed_item_pricing(
          v_compressed.name,
          v_compressed.price_cents,
          v_compressed.packaging_options,
          v_cond_id,
          v_custom_packs
        );

      v_total_cents := v_total_cents + (v_resolved.unit_price_cents * v_qty);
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
    v_cond_id := nullif(trim(coalesce(v_item->>'conditioning_id', '')), '');
    v_custom_packs := nullif(coalesce((v_item->>'custom_pack_count')::integer, 0), 0);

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
      select id, name, price_cents, packaging_options
        into v_compressed
        from public.compressed_wood_products
        where id = v_item_uuid;

      select unit_price_cents, line_label
        into v_resolved
        from public.resolve_compressed_item_pricing(
          v_compressed.name,
          v_compressed.price_cents,
          v_compressed.packaging_options,
          v_cond_id,
          v_custom_packs
        );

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
        v_resolved.line_label,
        v_resolved.unit_price_cents,
        v_qty,
        v_resolved.unit_price_cents * v_qty
      );

      update public.compressed_wood_products
        set stock = stock - v_qty
        where id = v_compressed.id;

      v_lines_text := v_lines_text || format(
        '- %s x %s (%s €)%s',
        v_qty,
        v_resolved.line_label,
        to_char((v_resolved.unit_price_cents * v_qty) / 100.0, 'FM999990D00'),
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
