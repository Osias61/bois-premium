-- Migration 009 : ajout de la Suisse en première position dans les zones de livraison gratuite
update public.contact_info_items
set
  value = 'Suisse, France, Belgique, Allemagne et Norvège'
where icon_type = 'delivery';

update public.products
set
  short_summary = replace(short_summary, 'France, Belgique, Allemagne et Norvège', 'Suisse, France, Belgique, Allemagne et Norvège'),
  description = replace(description, 'France, Belgique, Allemagne et Norvège', 'Suisse, France, Belgique, Allemagne et Norvège')
where short_summary like '%France, Belgique, Allemagne et Norvège%'
   or description like '%France, Belgique, Allemagne et Norvège%';

update public.compressed_wood_products
set
  short_summary = replace(short_summary, 'France, Belgique, Allemagne et Norvège', 'Suisse, France, Belgique, Allemagne et Norvège'),
  description = replace(description, 'France, Belgique, Allemagne et Norvège', 'Suisse, France, Belgique, Allemagne et Norvège')
where short_summary like '%France, Belgique, Allemagne et Norvège%'
   or description like '%France, Belgique, Allemagne et Norvège%';
