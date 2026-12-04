-- =============================================================================
-- Bois Premium — Fonction sécurisée de suivi de commande client
-- À exécuter dans : Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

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
  -- Nettoyage souple : accepte "BP-...", "#BP-...", "Commande BP-..."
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
    'total_cents', v_order.total_cents,
    'status', v_order.status,
    'stripe_link_sent_at', v_order.stripe_link_sent_at,
    'created_at', v_order.created_at,
    'items', v_items
  );
end;
$$;

grant execute on function public.track_order_secure(text, text) to anon, authenticated;
