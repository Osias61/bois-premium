-- Migration 006 : mise à jour de l'adresse boutique Zoho Mail (contact@bois-premium.com)
-- et des modèles d'emails générés automatiquement lors d'une commande.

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
  v_merchant_email text := 'contact@bois-premium.com';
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
    E'Bonjour %s,\n\nMerci pour votre commande chez Bois Premium !\n\nNuméro de commande : %s\n\nArticles commandés :\n%s\nLivraison : Offerte (0,00 €)\nTotal à régler : %s €\n\nAdresse de livraison :\n%s\n%s %s\nTéléphone : %s\n\nEt maintenant ?\nNotre équipe vérifie votre commande et vous envoie très prochainement les informations de paiement par email.\nDès réception du règlement, votre palette est préparée et filmée (livraison offerte sous 48 h ouvrées).\n\nÀ très vite,\nL''équipe Bois Premium\ncontact@bois-premium.com',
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
    E'Nouvelle commande reçue sur Bois Premium !\n\nNuméro : %s\nClient : %s\nEmail client : %s\nTéléphone : %s\nAdresse : %s, %s %s\nNotes livraison : %s\n\nArticles :\n%s\nTotal : %s €\n\nAction requise : vérifier la commande et envoyer les informations de paiement au client (%s).',
    v_order_number,
    trim(p_customer_name),
    trim(p_customer_email),
    trim(p_customer_phone),
    trim(p_delivery_address),
    trim(p_delivery_postal_code),
    trim(p_delivery_city),
    coalesce(nullif(trim(coalesce(p_delivery_notes, '')), ''), 'Aucune'),
    v_lines_text,
    to_char(v_total_cents / 100.0, 'FM999990D00'),
    trim(p_customer_email)
  );

  insert into public.email_logs (order_id, recipient_email, email_type, subject, body_text, status)
  values
    (
      v_order_id,
      v_merchant_email,
      'admin_notification',
      format('[Bois Premium] Nouvelle commande %s — %s', v_order_number, trim(p_customer_name)),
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
