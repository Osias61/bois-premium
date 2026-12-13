-- Migration 011 : mise à jour de l'adresse officielle de la boutique (Saint-Léger-sur-Roanne, France)
update public.contact_info_items
set
  value = '1 Allée des Acacias',
  subtitle = '42155 Saint-Léger-sur-Roanne, France'
where icon_type = 'address';
