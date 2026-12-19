-- Migration 012 : conversion de tous les prix catalogue et frais de livraison en CHF (taux 1 EUR = 0,93 CHF)

-- 1. Conversion des produits Bois de chauffage
update public.products
set
  price_cents = case slug
    when 'melange-de-bois-durs-45cm-palette-de-26-steres' then 8300
    when 'melange-de-bois-durs-50cm-palette-de-25-steres' then 9200
    when 'melange-de-bois-durs-40cm-palette-de-27-steres' then 9800
    when 'melange-de-bois-durs-1m-palette-de-2-steres' then 10100
    when 'melange-de-bois-durs-33cm-palette-de-29-steres' then 10700
    when 'melange-de-bois-durs-25cm-palette-de-33-steres' then 11200
    when 'melange-de-bois-durs-30cm-palette-de-3-steres' then 12000
    when 'bois-de-chauffage-30cm-palette-17-stere-100-hetre' then 13900
    when 'bois-de-chauffage-30cm-palette-3-steres-100-hetre' then 17600
    else round((price_cents * 0.93) / 100.0)::integer * 100
  end,
  compare_at_price_cents = case slug
    when 'melange-de-bois-durs-45cm-palette-de-26-steres' then 13900
    when 'melange-de-bois-durs-50cm-palette-de-25-steres' then 14800
    when 'melange-de-bois-durs-40cm-palette-de-27-steres' then 15300
    when 'melange-de-bois-durs-1m-palette-de-2-steres' then 13000
    when 'melange-de-bois-durs-33cm-palette-de-29-steres' then 14800
    when 'melange-de-bois-durs-25cm-palette-de-33-steres' then 17200
    when 'melange-de-bois-durs-30cm-palette-de-3-steres' then 15700
    when 'bois-de-chauffage-30cm-palette-17-stere-100-hetre' then 17600
    when 'bois-de-chauffage-30cm-palette-3-steres-100-hetre' then 23200
    else case
      when compare_at_price_cents is not null
        then round((compare_at_price_cents * 0.93) / 100.0)::integer * 100
      else null
    end
  end;

-- 2. Conversion des produits Bois compressé & options de conditionnement
update public.compressed_wood_products
set
  price_cents = 49500,
  packaging_options = '[
    {"id": "10-cartons", "label": "Les 10 cartons", "packCount": 10, "unitLabel": "carton", "weightKg": 120, "priceCents": 10380, "compareAtPriceCents": null, "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"},
    {"id": "20-cartons", "label": "Le quart 20 cartons", "packCount": 20, "unitLabel": "carton", "weightKg": 240, "priceCents": 16205, "compareAtPriceCents": null, "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"},
    {"id": "80-cartons", "label": "La palette 80 cartons", "packCount": 80, "unitLabel": "carton", "weightKg": 960, "priceCents": 49500, "compareAtPriceCents": null, "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"}
  ]'::jsonb
where slug = 'buches-de-jour-premium';

update public.compressed_wood_products
set
  price_cents = 43400,
  compare_at_price_cents = 45300,
  packaging_options = '[
    {"id": "96-packs", "label": "Palette 96 packs - 960 kg", "packCount": 96, "unitLabel": "pack", "weightKg": 960, "priceCents": 43400, "compareAtPriceCents": 45300, "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"}
  ]'::jsonb
where slug = 'buches-confort-pas-cher';

update public.compressed_wood_products
set
  price_cents = 47600,
  packaging_options = '[
    {"id": "27-packs", "label": "Le quart 27 packs - 240 kg", "packCount": 27, "unitLabel": "pack", "weightKg": 240, "priceCents": 16500, "compareAtPriceCents": null, "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"},
    {"id": "108-packs", "label": "La palette 108 packs - 960 kg", "packCount": 108, "unitLabel": "pack", "weightKg": 960, "priceCents": 47600, "compareAtPriceCents": null, "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"}
  ]'::jsonb
where slug = 'briquette-de-bois-compresse-100-chene';

update public.compressed_wood_products
set
  price_cents = 51000,
  packaging_options = '[
    {"id": "32-packs", "label": "Le quart 32 packs - 240 kg", "packCount": 32, "unitLabel": "pack", "weightKg": 240, "priceCents": 16065, "compareAtPriceCents": null, "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"},
    {"id": "128-packs", "label": "La palette 128 packs - 960 kg", "packCount": 128, "unitLabel": "pack", "weightKg": 960, "priceCents": 51000, "compareAtPriceCents": null, "deliveryNote": "Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés"}
  ]'::jsonb
where slug = 'buches-de-nuit-longue-duree';

-- 3. Mise à jour de create_order_secure : frais de livraison 19,00 CHF (1900 centimes) hors CH/FR/BE/DE/NO + libellés CHF
create or replace function public.create_order_secure(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_delivery_address text,
  p_delivery_postal_code text,
  p_delivery_city text,
  p_delivery_notes text,
  p_items jsonb,
  p_delivery_country_code text default 'CH',
  p_language text default 'fr'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_subtotal_cents integer := 0;
  v_shipping_cents integer := 0;
  v_total_cents integer := 0;
  v_country_code text;
  v_lang text;
  v_item jsonb;
  v_item_uuid uuid;
  v_product record;
  v_compressed record;
  v_qty integer;
  v_cond_id text;
  v_custom_packs integer;
  v_resolved record;
  v_lines_text text := '';
  v_merchant_email text := 'contact@bois-premium.com';
  v_customer_subject text;
  v_customer_body text;
  v_admin_body text;
  v_shipping_label_fr text;
  v_shipping_label_customer text;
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

  v_country_code := upper(coalesce(nullif(trim(p_delivery_country_code), ''), 'CH'));
  v_lang := case
    when lower(trim(coalesce(p_language, 'fr'))) in ('fr', 'de', 'nb')
      then lower(trim(p_language))
    else 'fr'
  end;

  -- Livraison offerte en Suisse (CH), France (FR), Belgique (BE), Allemagne (DE) et Norvège (NO).
  -- Toutes les autres destinations sont facturées 19,00 CHF (1900 centimes).
  if v_country_code in ('CH', 'FR', 'BE', 'DE', 'NO') then
    v_shipping_cents := 0;
  else
    v_shipping_cents := 1900;
  end if;

  v_order_number := 'BP-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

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
      v_subtotal_cents := v_subtotal_cents + (v_product.price_cents * v_qty);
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

      v_subtotal_cents := v_subtotal_cents + (v_resolved.unit_price_cents * v_qty);
    end if;
  end loop;

  v_total_cents := v_subtotal_cents + v_shipping_cents;

  insert into public.orders (
    order_number,
    customer_name,
    customer_email,
    customer_phone,
    delivery_address,
    delivery_postal_code,
    delivery_city,
    delivery_notes,
    shipping_cents,
    delivery_country_code,
    preferred_language,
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
    v_shipping_cents,
    v_country_code,
    v_lang,
    v_total_cents,
    'pending_payment'
  )
  returning id into v_order_id;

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
        '- %s x %s (%s CHF)%s',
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
        '- %s x %s (%s CHF)%s',
        v_qty,
        v_resolved.line_label,
        to_char((v_resolved.unit_price_cents * v_qty) / 100.0, 'FM999990D00'),
        E'\n'
      );
    end if;
  end loop;

  v_shipping_label_fr := case
    when v_shipping_cents = 0 then 'Offerte (0,00 CHF)'
    else to_char(v_shipping_cents / 100.0, 'FM999990D00') || ' CHF'
  end;

  if v_lang = 'de' then
    v_shipping_label_customer := case
      when v_shipping_cents = 0 then 'Kostenlos (0,00 CHF)'
      else to_char(v_shipping_cents / 100.0, 'FM999990D00') || ' CHF'
    end;
    v_customer_subject := format('Bestellbestätigung %s — Bois Premium', v_order_number);
    v_customer_body := format(
      E'Hallo %s,\n\nvielen Dank für Ihre Bestellung bei Bois Premium!\n\nBestellnummer: %s\n\nBestellte Artikel:\n%s\nLieferung: %s\nGesamtbetrag inkl. MwSt.: %s CHF\n\nLieferadresse:\n%s\n%s %s\nTelefon: %s\n\nWie geht es weiter?\nUnser Team prüft Ihre Bestellung und sendet Ihnen in Kürze die Zahlungsinformationen per E-Mail.\nNach Zahlungseingang wird Ihre Palette verpackt und in 3–5 Werktagen geliefert.\n\nMit freundlichen Grüßen,\nIhr Bois Premium Team\ncontact@bois-premium.com',
      trim(p_customer_name),
      v_order_number,
      v_lines_text,
      v_shipping_label_customer,
      to_char(v_total_cents / 100.0, 'FM999990D00'),
      trim(p_delivery_address),
      trim(p_delivery_postal_code),
      trim(p_delivery_city),
      trim(p_customer_phone)
    );
  elsif v_lang = 'nb' then
    v_shipping_label_customer := case
      when v_shipping_cents = 0 then 'Gratis (0,00 CHF)'
      else to_char(v_shipping_cents / 100.0, 'FM999990D00') || ' CHF'
    end;
    v_customer_subject := format('Ordrebekreftelse %s — Bois Premium', v_order_number);
    v_customer_body := format(
      E'Hei %s,\n\ntakk for din bestilling hos Bois Premium!\n\nOrdrenummer: %s\n\nBestilte varer:\n%s\nLevering: %s\nTotalt inkl. mva: %s CHF\n\nLeveringsadresse:\n%s\n%s %s\nTelefon: %s\n\nHva skjer nå?\nVårt team kontrollerer bestillingen og sender deg betalingsinformasjon på e-post innen kort tid.\nSå snart betalingen er mottatt, pakkes pallen og leveres innen 3–5 virkedager.\n\nVennlig hilsen,\nBois Premium-teamet\ncontact@bois-premium.com',
      trim(p_customer_name),
      v_order_number,
      v_lines_text,
      v_shipping_label_customer,
      to_char(v_total_cents / 100.0, 'FM999990D00'),
      trim(p_delivery_address),
      trim(p_delivery_postal_code),
      trim(p_delivery_city),
      trim(p_customer_phone)
    );
  else
    v_shipping_label_customer := v_shipping_label_fr;
    v_customer_subject := format('Confirmation de votre commande %s — Bois Premium', v_order_number);
    v_customer_body := format(
      E'Bonjour %s,\n\nMerci pour votre commande chez Bois Premium !\n\nNuméro de commande : %s\n\nArticles commandés :\n%s\nLivraison : %s\nTotal à régler : %s CHF\n\nAdresse de livraison :\n%s\n%s %s\nTéléphone : %s\n\nEt maintenant ?\nNotre équipe vérifie votre commande et vous envoie très prochainement les informations de paiement par email.\nDès réception du règlement, votre palette est préparée et filmée (livraison sous 3 à 5 jours ouvrés).\n\nÀ très vite,\nL''équipe Bois Premium\ncontact@bois-premium.com',
      trim(p_customer_name),
      v_order_number,
      v_lines_text,
      v_shipping_label_customer,
      to_char(v_total_cents / 100.0, 'FM999990D00'),
      trim(p_delivery_address),
      trim(p_delivery_postal_code),
      trim(p_delivery_city),
      trim(p_customer_phone)
    );
  end if;

  v_admin_body := format(
    E'Nouvelle commande reçue sur Bois Premium !\n\nNuméro : %s\nLangue client : %s\nPays livraison : %s\nClient : %s\nEmail client : %s\nTéléphone : %s\nAdresse : %s, %s %s\nNotes livraison : %s\n\nArticles :\n%s\nLivraison : %s\nTotal : %s CHF\n\nAction requise : vérifier la commande et envoyer les informations de paiement au client (%s).',
    v_order_number,
    upper(v_lang),
    v_country_code,
    trim(p_customer_name),
    trim(p_customer_email),
    trim(p_customer_phone),
    trim(p_delivery_address),
    trim(p_delivery_postal_code),
    trim(p_delivery_city),
    coalesce(nullif(trim(coalesce(p_delivery_notes, '')), ''), 'Aucune'),
    v_lines_text,
    v_shipping_label_fr,
    to_char(v_total_cents / 100.0, 'FM999990D00'),
    trim(p_customer_email)
  );

  insert into public.email_logs (order_id, recipient_email, email_type, subject, body_text, status)
  values
    (
      v_order_id,
      v_merchant_email,
      'admin_notification',
      format('[Bois Premium] Nouvelle commande %s — %s (%s)', v_order_number, trim(p_customer_name), upper(v_lang)),
      v_admin_body,
      'simulated'
    ),
    (
      v_order_id,
      trim(p_customer_email),
      'customer_recap',
      v_customer_subject,
      v_customer_body,
      'simulated'
    );

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_cents', v_subtotal_cents,
    'shipping_cents', v_shipping_cents,
    'total_cents', v_total_cents,
    'preferred_language', v_lang,
    'status', 'pending_payment'
  );
end;
$$;
