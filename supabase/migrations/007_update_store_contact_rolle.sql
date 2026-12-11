-- Migration 007 : mise à jour des coordonnées officielles de la boutique (Rolle, Suisse)
update public.contact_info_items
set
  value = '+4175731714',
  href = 'tel:+4175731714'
where icon_type = 'phone';

update public.contact_info_items
set
  value = 'contact@bois-premium.com',
  href = 'mailto:contact@bois-premium.com'
where icon_type = 'email';

update public.contact_info_items
set
  title = 'Adresse de la boutique',
  value = '9 route du Beauregard',
  subtitle = '1180 Rolle, Suisse'
where icon_type = 'address';
