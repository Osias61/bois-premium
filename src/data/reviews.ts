export interface CustomerReview {
  id: string;
  authorName: string;
  initials: string;
  productLabel: string;
  cityAndDevice: string;
  dateLabel: string;
  rating: number;
  comment: string;
}

/**
 * Avis clients affichés dans le carrousel de la page d'accueil.
 * NOTE (standards-projet.md) : Exemples réalistes de démonstration à valider
 * ou remplacer par vos vrais retours clients avant l'ouverture définitive.
 */
export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: "rev-1",
    authorName: "Marc Delacroix",
    initials: "MD",
    productLabel: "Palette 33 cm • 2,9 stères",
    cityAndDevice: "Annecy (74) • Poêle à bois",
    dateLabel: "Déc 2026",
    rating: 5,
    comment:
      "Bois vraiment sec à la réception, aucune fumée au démarrage et une braise qui tient toute la soirée dans notre poêle. Le livreur a déposé la palette proprement devant le garage avec le transpalette.",
  },
  {
    id: "rev-2",
    authorName: "Sophie Bernard",
    initials: "SB",
    productLabel: "100 % Hêtre 30 cm • 3 stères",
    cityAndDevice: "Dijon (21) • Insert cheminée",
    dateLabel: "Nov 2026",
    rating: 5,
    comment:
      "J'appréhendais la commande de bois en ligne, mais le fait de valider la livraison d'abord et de recevoir le lien Stripe par mail après confirmation m'a rassurée. Bûches propres et bien calibrées.",
  },
  {
    id: "rev-3",
    authorName: "Laurent Mercier",
    initials: "LM",
    productLabel: "Palette 45 cm • 2,6 stères",
    cityAndDevice: "Lyon (69) • Grande cheminée",
    dateLabel: "Nov 2026",
    rating: 5,
    comment:
      "Deuxième hiver que je commande des feuillus durs en 45 cm. Le chêne et le charme chauffent fort sans encrasser la vitre de l'insert. Prise de rendez-vous téléphonique rapide et ponctuelle.",
  },
  {
    id: "rev-4",
    authorName: "Claire Moreau",
    initials: "CM",
    productLabel: "Palette 25 cm • 3,3 stères",
    cityAndDevice: "Clermont-Ferrand (63) • Poêle fonte",
    dateLabel: "Oct 2026",
    rating: 5,
    comment:
      "Très difficile de trouver du vrai 25 cm bien fendu pour mon petit poêle en fonte. La palette est arrivée filmée sous 48 h, bien sèche et sans poussière excessive. Je recommande sans hésiter.",
  },
  {
    id: "rev-5",
    authorName: "Philippe Girard",
    initials: "PG",
    productLabel: "Palette 50 cm • 2,5 stères",
    cityAndDevice: "Nancy (54) • Chaudière bois",
    dateLabel: "Oct 2026",
    rating: 4,
    comment:
      "Très bon rapport qualité-prix avec la livraison offerte. Les bûches de 50 cm sont denses et régulières. Petit appel du transporteur la veille pour caler le créneau du matin, parfait.",
  },
  {
    id: "rev-6",
    authorName: "Nathalie Petit",
    initials: "NP",
    productLabel: "100 % Hêtre 30 cm • 1,7 stère",
    cityAndDevice: "Rennes (35) • Poêle moderne",
    dateLabel: "Déc 2026",
    rating: 5,
    comment:
      "Le hêtre séché au four s'allume en deux minutes avec juste un allume-feu naturel. La palette de 1,7 stère est idéale pour notre abri de jardin. Suivi de commande simple sur le site.",
  },
];
