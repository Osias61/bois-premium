-- Migration 008 : remplacement du numéro par le numéro WhatsApp / Appel +33 6 77 71 00 25
update public.contact_info_items
set
  title = 'Téléphone / WhatsApp',
  value = '+33 6 77 71 00 25',
  href = 'https://wa.me/33677710025'
where icon_type = 'phone';
