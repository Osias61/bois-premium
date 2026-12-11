import type { SupportedLanguage } from "@/i18n/translations";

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

const REVIEWS_FR: CustomerReview[] = [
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
      "J'appréhendais la commande de bois en ligne, mais le fait de valider la commande d'abord et de recevoir les informations de paiement par mail après confirmation m'a rassurée. Bûches propres et bien calibrées.",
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
      "Très difficile de trouver du vrai 25 cm bien fendu pour mon petit poêle en fonte. La palette est arrivée filmée sous 3 à 5 jours, bien sèche et sans poussière excessive. Je recommande sans hésiter.",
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

const REVIEWS_DE: CustomerReview[] = [
  {
    id: "rev-1",
    authorName: "Marc Delacroix",
    initials: "MD",
    productLabel: "Palette 33 cm • 2,9 SRM",
    cityAndDevice: "Genf / Annecy • Kaminofen",
    dateLabel: "Dez 2026",
    rating: 5,
    comment:
      "Bei Lieferung sofort ofenfertig und trocken, kein Rauch beim Anfeuern und langanhaltende Glut den ganzen Abend. Der Fahrer hat die Palette sauber mit dem Hubwagen vor die Garage gestellt.",
  },
  {
    id: "rev-2",
    authorName: "Sophie Bernard",
    initials: "SB",
    productLabel: "100 % Buche 30 cm • 3 SRM",
    cityAndDevice: "Basel / Dijon • Kamineinsatz",
    dateLabel: "Nov 2026",
    rating: 5,
    comment:
      "Ich war anfangs unsicher wegen der Online-Holzbestellung, aber erst die Bestellung abzuschicken und danach die Zahlungsdaten per E-Mail zu erhalten hat mir viel Vertrauen gegeben. Saubere, gleichmäßige Scheite.",
  },
  {
    id: "rev-3",
    authorName: "Laurent Mercier",
    initials: "LM",
    productLabel: "Palette 45 cm • 2,6 SRM",
    cityAndDevice: "Lyon • Offener Kamin",
    dateLabel: "Nov 2026",
    rating: 5,
    comment:
      "Schon der zweite Winter mit Hartholz in 45 cm. Eiche und Hainbuche heizen stark, ohne die Sichtscheibe zu verrußen. Telefonische Terminvereinbarung schnell und pünktlich.",
  },
  {
    id: "rev-4",
    authorName: "Claire Moreau",
    initials: "CM",
    productLabel: "Palette 25 cm • 3,3 SRM",
    cityAndDevice: "Zürich • Gussofen",
    dateLabel: "Okt 2026",
    rating: 5,
    comment:
      "Es ist schwer, echtes 25-cm-Scheitholz sauber gespalten für meinen kleinen Gussofen zu finden. Die folierte Palette kam trocken und sauber innerhalb von 3–5 Tagen an. Klare Empfehlung!",
  },
  {
    id: "rev-5",
    authorName: "Philippe Girard",
    initials: "PG",
    productLabel: "Palette 50 cm • 2,5 SRM",
    cityAndDevice: "Freiburg • Holzheizkessel",
    dateLabel: "Okt 2026",
    rating: 4,
    comment:
      "Sehr gutes Preis-Leistungs-Verhältnis inklusive kostenloser Lieferung. Die 50-cm-Scheite sind dicht und gleichmäßig. Kurzer Anruf der Spedition am Vortag fürs Zeitfenster – top.",
  },
  {
    id: "rev-6",
    authorName: "Nathalie Petit",
    initials: "NP",
    productLabel: "100 % Buche 30 cm • 1,7 SRM",
    cityAndDevice: "Bern • Moderner Kaminofen",
    dateLabel: "Dez 2026",
    rating: 5,
    comment:
      "Die kammergetrocknete Buche brennt mit nur einem Naturanzünder sofort an. Die 1,7-SRM-Palette passt perfekt unter unseren Unterstand. Sendungsverfolgung auf der Website sehr übersichtlich.",
  },
];

const REVIEWS_NB: CustomerReview[] = [
  {
    id: "rev-1",
    authorName: "Marc Delacroix",
    initials: "MD",
    productLabel: "Pall 33 cm • 2,9 rommeter",
    cityAndDevice: "Annecy • Vedovn",
    dateLabel: "Des 2026",
    rating: 5,
    comment:
      "Veldig tørr ved ved levering, ingen røyk ved opptenning og glør som holder hele kvelden i ovnen vår. Sjåføren plasserte pallen pent foran garasjen med jekketralle.",
  },
  {
    id: "rev-2",
    authorName: "Sophie Bernard",
    initials: "SB",
    productLabel: "100 % Bøk 30 cm • 3 rommeter",
    cityAndDevice: "Dijon • Peisinnsats",
    dateLabel: "Nov 2026",
    rating: 5,
    comment:
      "Jeg var skeptisk til å bestille ved på nett, men å bekrefte bestillingen først og motta betalingsinfo på e-post etterpå ga god trygghet. Rene og jevne vedkubber.",
  },
  {
    id: "rev-3",
    authorName: "Laurent Mercier",
    initials: "LM",
    productLabel: "Pall 45 cm • 2,6 rommeter",
    cityAndDevice: "Lyon • Stor peis",
    dateLabel: "Nov 2026",
    rating: 5,
    comment:
      "Andre vinteren på rad jeg bestiller hard løvved i 45 cm. Eik og agnbøk gir høy varme uten å sote ned glasset i innsatsen. Rask og punktlig avtale på telefon.",
  },
  {
    id: "rev-4",
    authorName: "Claire Moreau",
    initials: "CM",
    productLabel: "Pall 25 cm • 3,3 rommeter",
    cityAndDevice: "Oslo • Støpejernsovn",
    dateLabel: "Okt 2026",
    rating: 5,
    comment:
      "Vanskelig å finne ordentlig 25 cm kløyvd ved til min lille støpejernsovn. Pallen kom godt pakket, tørr og uten støv. Anbefales på det varmeste.",
  },
  {
    id: "rev-5",
    authorName: "Philippe Girard",
    initials: "PG",
    productLabel: "Pall 50 cm • 2,5 rommeter",
    cityAndDevice: "Bergen • Vedkjele",
    dateLabel: "Okt 2026",
    rating: 4,
    comment:
      "Svært god verdi for pengene med gratis levering. Kjelkubbene på 50 cm er tette og jevne. Hyggelig oppringning fra sjåføren dagen før for å avtale tid.",
  },
  {
    id: "rev-6",
    authorName: "Nathalie Petit",
    initials: "NP",
    productLabel: "100 % Bøk 30 cm • 1,7 rommeter",
    cityAndDevice: "Trondheim • Moderne ovn",
    dateLabel: "Des 2026",
    rating: 5,
    comment:
      "Den ovnstørkede bøken tenner på to minutter med bare én naturlig opptenningsbrikett. Pallen på 1,7 rommeter passer perfekt i vedboden vår. Enkel ordresporing på siden.",
  },
];

const REVIEWS_BY_LANG: Record<SupportedLanguage, CustomerReview[]> = {
  fr: REVIEWS_FR,
  de: REVIEWS_DE,
  nb: REVIEWS_NB,
};

export function getCustomerReviews(language: SupportedLanguage = "fr"): CustomerReview[] {
  return REVIEWS_BY_LANG[language] ?? REVIEWS_FR;
}

export const CUSTOMER_REVIEWS: CustomerReview[] = REVIEWS_FR;
