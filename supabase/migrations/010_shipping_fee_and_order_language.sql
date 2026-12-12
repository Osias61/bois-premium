-- Migration 010 : frais de livraison (20 € hors CH, FR, BE, DE, NO) + langue client de commande (fr, de, nb)

alter table public.orders
  add column if not exists shipping_cents integer not null default 0 check (shipping_cents >= 0),
  add column if not exists delivery_country_code text not null default 'CH',
  add column if not exists preferred_language text not null default 'fr';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'orders_preferred_language_check'
  ) then
    alter table public.orders
      add constraint orders_preferred_language_check
      check (preferred_language in ('fr', 'de', 'nb'));
  end if;
end $$;

drop function if exists public.create_order_secure(
  text, text, text, text, text, text, text, jsonb
);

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
  -- Toutes les autres destinations sont facturées 20,00 € (2000 centimes).
  if v_country_code in ('CH', 'FR', 'BE', 'DE', 'NO') then
    v_shipping_cents := 0;
  else
    v_shipping_cents := 2000;
  end if;

  v_order_number := 'BP-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  -- Première passe : verrouillage, contrôle disponibilité/stock et calcul du sous-total réel serveur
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

  v_shipping_label_fr := case
    when v_shipping_cents = 0 then 'Offerte (0,00 €)'
    else to_char(v_shipping_cents / 100.0, 'FM999990D00') || ' €'
  end;

  if v_lang = 'de' then
    v_shipping_label_customer := case
      when v_shipping_cents = 0 then 'Kostenlos (0,00 €)'
      else to_char(v_shipping_cents / 100.0, 'FM999990D00') || ' €'
    end;
    v_customer_subject := format('Bestellbestätigung %s — Bois Premium', v_order_number);
    v_customer_body := format(
      E'Hallo %s,\n\nvielen Dank für Ihre Bestellung bei Bois Premium!\n\nBestellnummer: %s\n\nBestellte Artikel:\n%s\nLieferung: %s\nGesamtbetrag inkl. MwSt.: %s €\n\nLieferadresse:\n%s\n%s %s\nTelefon: %s\n\nWie geht es weiter?\nUnser Team prüft Ihre Bestellung und sendet Ihnen in Kürze die Zahlungsinformationen per E-Mail.\nNach Zahlungseingang wird Ihre Palette verpackt und in 3–5 Werktagen geliefert.\n\nMit freundlichen Grüßen,\nIhr Bois Premium Team\ncontact@bois-premium.com',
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
      when v_shipping_cents = 0 then 'Gratis (0,00 €)'
      else to_char(v_shipping_cents / 100.0, 'FM999990D00') || ' €'
    end;
    v_customer_subject := format('Ordrebekreftelse %s — Bois Premium', v_order_number);
    v_customer_body := format(
      E'Hei %s,\n\ntakk for din bestilling hos Bois Premium!\n\nOrdrenummer: %s\n\nBestilte varer:\n%s\nLevering: %s\nTotalt inkl. mva: %s €\n\nLeveringsadresse:\n%s\n%s %s\nTelefon: %s\n\nHva skjer nå?\nVårt team kontrollerer bestillingen og sender deg betalingsinformasjon på e-post innen kort tid.\nSå snart betalingen er mottatt, pakkes pallen og leveres innen 3–5 virkedager.\n\nVennlig hilsen,\nBois Premium-teamet\ncontact@bois-premium.com',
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
      E'Bonjour %s,\n\nMerci pour votre commande chez Bois Premium !\n\nNuméro de commande : %s\n\nArticles commandés :\n%s\nLivraison : %s\nTotal à régler : %s €\n\nAdresse de livraison :\n%s\n%s %s\nTéléphone : %s\n\nEt maintenant ?\nNotre équipe vérifie votre commande et vous envoie très prochainement les informations de paiement par email.\nDès réception du règlement, votre palette est préparée et filmée (livraison sous 3 à 5 jours ouvrés).\n\nÀ très vite,\nL''équipe Bois Premium\ncontact@bois-premium.com',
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
    E'Nouvelle commande reçue sur Bois Premium !\n\nNuméro : %s\nLangue client : %s\nPays livraison : %s\nClient : %s\nEmail client : %s\nTéléphone : %s\nAdresse : %s, %s %s\nNotes livraison : %s\n\nArticles :\n%s\nLivraison : %s\nTotal : %s €\n\nAction requise : vérifier la commande et envoyer les informations de paiement au client (%s).',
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

grant execute on function public.create_order_secure(
  text, text, text, text, text, text, text, jsonb, text, text
) to anon, authenticated;

create or replace function public.track_order_secure(
  p_order_number text,
  p_email text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_number text;
  v_clean_email text;
  v_order record;
  v_items jsonb;
begin
  v_clean_number := upper(trim(coalesce(p_order_number, '')));
  v_clean_number := regexp_replace(v_clean_number, '^COMMANDE\s+', '', 'i');
  v_clean_number := regexp_replace(v_clean_number, '^#', '');
  v_clean_number := trim(v_clean_number);

  v_clean_email := lower(trim(coalesce(p_email, '')));

  if v_clean_number = '' or v_clean_email = '' then
    return null;
  end if;

  select
    id,
    order_number,
    customer_name,
    delivery_postal_code,
    delivery_city,
    shipping_cents,
    preferred_language,
    total_cents,
    status,
    stripe_link_sent_at,
    created_at
  into v_order
  from public.orders
  where upper(order_number) = v_clean_number
    and lower(customer_email) = v_clean_email
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'product_name', product_name,
        'quantity', quantity,
        'subtotal_cents', subtotal_cents
      )
    ),
    '[]'::jsonb
  )
  into v_items
  from public.order_items
  where order_id = v_order.id;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'customer_name', v_order.customer_name,
    'delivery_postal_code', v_order.delivery_postal_code,
    'delivery_city', v_order.delivery_city,
    'shipping_cents', coalesce(v_order.shipping_cents, 0),
    'preferred_language', coalesce(v_order.preferred_language, 'fr'),
    'total_cents', v_order.total_cents,
    'status', v_order.status,
    'stripe_link_sent_at', v_order.stripe_link_sent_at,
    'created_at', v_order.created_at,
    'items', v_items
  );
end;
$$;

grant execute on function public.track_order_secure(text, text) to anon, authenticated;
