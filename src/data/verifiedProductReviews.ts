import type { SupportedLanguage } from "@/i18n/translations";

export interface VerifiedProductReview {
  id: string;
  initials: string;
  authorName: string;
  dateLabel: string;
  rating: number;
  title: string;
  comment: string;
  productLabel: string;
}

export const RATING_DISTRIBUTION = [
  { stars: 5, percent: 82 },
  { stars: 4, percent: 14 },
  { stars: 3, percent: 3 },
  { stars: 2, percent: 1 },
  { stars: 1, percent: 0 },
] as const;

const REVIEWS_FR: VerifiedProductReview[] = [
  {
    id: "vr-1",
    initials: "JR",
    authorName: "Julien R.",
    dateLabel: "19/12/2026",
    rating: 5,
    title: "Livraison nickel à Lausanne",
    comment:
      "Comparé aux vendeurs du canton, le rapport qualité-prix en CHF avec livraison offerte est imbattable. Bois bien sec dès l'ouverture.",
    productLabel: "Mélange de bois durs – 33 cm",
  },
  {
    id: "vr-2",
    initials: "NK",
    authorName: "Nadine K.",
    dateLabel: "17/12/2026",
    rating: 5,
    title: "Séchage impeccable",
    comment:
      "Testé à l'humidimètre à Genève : 16 % en cœur de bûche, en dessous des 18 % annoncés. Zéro fumée dans notre poêle.",
    productLabel: "100 % Hêtre – 30 cm",
  },
  {
    id: "vr-3",
    initials: "OM",
    authorName: "Olivier M.",
    dateLabel: "15/12/2026",
    rating: 5,
    title: "Rapide et sans frais cachés",
    comment:
      "Commandé lundi, livré jeudi matin à Fribourg sur palette filmée avec zéro frais de port. Chauffeur très professionnel.",
    productLabel: "Mélange de bois durs – 40 cm",
  },
  {
    id: "vr-4",
    initials: "SG",
    authorName: "Sophie G.",
    dateLabel: "12/12/2026",
    rating: 5,
    title: "Excellentes bûches de jour",
    comment:
      "Montée en température ultra rapide dans notre poêle et presque aucune cendre. Les cartons de 12 kg sont très propres à stocker.",
    productLabel: "Bûches de jour premium",
  },
  {
    id: "vr-5",
    initials: "CD",
    authorName: "Céline D.",
    dateLabel: "10/12/2026",
    rating: 5,
    title: "Braises qui tiennent longtemps",
    comment:
      "Tarif clair en CHF, bois dense qui tient toute la soirée à Neuchâtel. Je recommande Bois Premium sans hésiter.",
    productLabel: "Mélange de bois durs – 45 cm",
  },
  {
    id: "vr-6",
    initials: "CM",
    authorName: "Claire M.",
    dateLabel: "07/12/2026",
    rating: 5,
    title: "Parfait pour petit poêle",
    comment:
      "Enfin du vrai 25 cm bien fendu et sec ! La palette est arrivée sous 4 jours ouvrés devant mon garage.",
    productLabel: "Mélange de bois durs – 25 cm",
  },
  {
    id: "vr-7",
    initials: "JP",
    authorName: "Jean-Paul R.",
    dateLabel: "05/12/2026",
    rating: 5,
    title: "Braises jusqu'au matin",
    comment:
      "Les bûches de nuit tiennent facilement 7 heures dans notre insert. Plus besoin de rallumer le feu au réveil.",
    productLabel: "Bûches de nuit longue durée",
  },
  {
    id: "vr-8",
    initials: "AL",
    authorName: "Amélie L.",
    dateLabel: "03/12/2026",
    rating: 4,
    title: "Sérieux et ponctuel",
    comment:
      "Le transporteur a appelé la veille pour confirmer le créneau. Palette bien rangée et bois de belle qualité.",
    productLabel: "Mélange de bois durs – 30 cm",
  },
  {
    id: "vr-9",
    initials: "PV",
    authorName: "Patrick V.",
    dateLabel: "01/12/2026",
    rating: 5,
    title: "Livraison gratuite appréciée",
    comment:
      "En France voisine aussi la livraison est 100 % offerte et rapide. Prix très compétitifs face aux vendeurs locaux.",
    productLabel: "Mélange de bois durs – 50 cm",
  },
  {
    id: "vr-10",
    initials: "NF",
    authorName: "Nadine F.",
    dateLabel: "28/11/2026",
    rating: 5,
    title: "Vitre toujours propre",
    comment:
      "Avec le hêtre séché au four, aucune fumée au démarrage et la vitre de l'insert reste claire toute la semaine.",
    productLabel: "100 % Hêtre – 30 cm (3 stères)",
  },
  {
    id: "vr-11",
    initials: "DK",
    authorName: "David K.",
    dateLabel: "25/11/2026",
    rating: 5,
    title: "Briquettes chêne compactes",
    comment:
      "Très pratiques pour notre poêle compact. Chaleur régulière, zéro additif et livraison offerte en Belgique.",
    productLabel: "Briquette de bois compressé 100% Chêne",
  },
  {
    id: "vr-12",
    initials: "EM",
    authorName: "Élodie M.",
    dateLabel: "22/11/2026",
    rating: 5,
    title: "Service client réactif",
    comment:
      "Réponse rapide sur WhatsApp pour vérifier l'accès camion. Commande reçue en 4 jours, tout était parfait.",
    productLabel: "Mélange de bois durs – 33 cm",
  },
  {
    id: "vr-13",
    initials: "BG",
    authorName: "Bernard G.",
    dateLabel: "19/11/2026",
    rating: 5,
    title: "Bois dense et calibré",
    comment:
      "Chêne et charme majoritaires, bûches régulières sans pourriture ni mousse. Excellent rendement calorifique.",
    productLabel: "Mélange de bois durs – 40 cm",
  },
  {
    id: "vr-14",
    initials: "VS",
    authorName: "Valérie S.",
    dateLabel: "16/11/2026",
    rating: 5,
    title: "Économique et propre",
    comment:
      "La gamme Confort en bois compressé chauffe toute la maison à tarif imbattable. Zéro poussière dans le salon.",
    productLabel: "Bûches Confort pas cher",
  },
  {
    id: "vr-15",
    initials: "OL",
    authorName: "Olivier L.",
    dateLabel: "14/11/2026",
    rating: 4,
    title: "Très satisfait",
    comment:
      "Deuxième commande chez Bois Premium cette année. Qualité constante, livraison gratuite respectée sous 5 jours.",
    productLabel: "Mélange de bois durs – 1 m",
  },
  {
    id: "vr-16",
    initials: "CH",
    authorName: "Céline H.",
    dateLabel: "11/11/2026",
    rating: 5,
    title: "Top qualité en Suisse",
    comment:
      "Livré à Lausanne sans aucun supplément de port. Le taux d'humidité est irréprochable, je recommande.",
    productLabel: "100 % Hêtre – 30 cm",
  },
  {
    id: "vr-17",
    initials: "FR",
    authorName: "François R.",
    dateLabel: "08/11/2026",
    rating: 5,
    title: "Allumage instantané",
    comment:
      "Bois sec à cœur, une seule bûche d'allume-feu suffit. Le feu prend en moins de deux minutes.",
    productLabel: "Mélange de bois durs – 33 cm",
  },
  {
    id: "vr-18",
    initials: "ML",
    authorName: "Mélanie L.",
    dateLabel: "05/11/2026",
    rating: 5,
    title: "Commande simple et fiable",
    comment:
      "Validation claire, suivi de commande précis et livraison sur rendez-vous au pied de notre abri.",
    productLabel: "Bûches de jour premium (20 cartons)",
  },
  {
    id: "vr-19",
    initials: "GT",
    authorName: "Gérard T.",
    dateLabel: "02/11/2026",
    rating: 5,
    title: "Meilleur vendeur en ligne",
    comment:
      "J'ai essayé plusieurs fournisseurs, Bois Premium reste le plus sérieux sur le cubage et la sécheresse du bois.",
    productLabel: "Mélange de bois durs – 45 cm",
  },
  {
    id: "vr-20",
    initials: "AB",
    authorName: "Antoine B.",
    dateLabel: "29/10/2026",
    rating: 4,
    title: "Bon équilibre prix/qualité",
    comment:
      "Palette filmée solide, zéro perte à la livraison. Le prix en CHF est très avantageux.",
    productLabel: "Mélange de bois durs – 50 cm",
  },
  {
    id: "vr-21",
    initials: "KR",
    authorName: "Karine R.",
    dateLabel: "26/10/2026",
    rating: 5,
    title: "Gain de place énorme",
    comment:
      "Le bois compressé prend 4 fois moins de place dans notre garage tout en chauffant beaucoup plus fort.",
    productLabel: "Bûches de jour premium (80 cartons)",
  },
  {
    id: "vr-22",
    initials: "NP",
    authorName: "Nicolas P.",
    dateLabel: "23/10/2026",
    rating: 5,
    title: "Livraison rapide en 3 jours",
    comment:
      "Reçu en 3 jours ouvrés exactement comme annoncé, transpalette électrique jusque dans la cour.",
    productLabel: "100 % Hêtre – 30 cm",
  },
  {
    id: "vr-23",
    initials: "SD",
    authorName: "Sandrine D.",
    dateLabel: "20/10/2026",
    rating: 5,
    title: "Chaleur douce et longue",
    comment:
      "Mélange chêne et charme idéal pour chauffer notre pièce de vie toute la soirée sans recharger sans arrêt.",
    productLabel: "Mélange de bois durs – 33 cm",
  },
  {
    id: "vr-24",
    initials: "YJ",
    authorName: "Yannick J.",
    dateLabel: "17/10/2026",
    rating: 5,
    title: "Zéro surprise",
    comment:
      "Tout est conforme à la fiche technique : poids, dimensions des bûches et livraison offerte.",
    productLabel: "Briquette de bois compressé 100% Chêne",
  },
  {
    id: "vr-25",
    initials: "CC",
    authorName: "Chantal C.",
    dateLabel: "14/10/2026",
    rating: 5,
    title: "Très belle qualité de bois",
    comment:
      "Bûches propres et bien écorcées, aucun insecte ni humidité. Je commanderai encore avant février.",
    productLabel: "Mélange de bois durs – 25 cm",
  },
  {
    id: "vr-26",
    initials: "LM",
    authorName: "Laurent M.",
    dateLabel: "11/10/2026",
    rating: 4,
    title: "Livraison offerte tenue",
    comment:
      "Rien à redire, prix net affiché, pas de frais cachés et livreur arrangeant.",
    productLabel: "Mélange de bois durs – 40 cm",
  },
  {
    id: "vr-27",
    initials: "EF",
    authorName: "Estelle F.",
    dateLabel: "08/10/2026",
    rating: 5,
    title: "Idéal jour et nuit",
    comment:
      "Nous combinons bûches de jour premium et bûches de nuit : maison chaude 24h/24 avec peu de cendres.",
    productLabel: "Bûches de nuit longue durée",
  },
  {
    id: "vr-28",
    initials: "HM",
    authorName: "Henri M.",
    dateLabel: "05/10/2026",
    rating: 5,
    title: "Confiance totale",
    comment:
      "Troisième saison avec Bois Premium. Sérieux, bois vraiment sec et tarifs compétitifs.",
    productLabel: "Mélange de bois durs – 30 cm",
  },
  {
    id: "vr-29",
    initials: "PB",
    authorName: "Patricia B.",
    dateLabel: "02/10/2026",
    rating: 5,
    title: "Palette impeccable",
    comment:
      "Bien filmée contre la pluie, les 96 packs sont arrivés intacts en moins de 5 jours.",
    productLabel: "Bûches Confort pas cher",
  },
  {
    id: "vr-30",
    initials: "AG",
    authorName: "Alexandre G.",
    dateLabel: "29/09/2026",
    rating: 5,
    title: "Rapport qualité-prix imbattable",
    comment:
      "Difficile de trouver mieux en CHF avec livraison gratuite incluse. Très content de mon achat.",
    productLabel: "Mélange de bois durs – 33 cm",
  },
];

const REVIEWS_DE: VerifiedProductReview[] = REVIEWS_FR.map((rev, idx) => {
  const titlesDe = [
    "Faire Preise",
    "Perfekte Trocknung",
    "Schnelle & kostenlose Lieferung",
    "Erstklassige Tagesbriketts",
    "Sehr gutes Preis-Leistungs-Verhältnis",
    "Ideal für kleine Öfen",
    "Glut bis zum Morgen",
    "Zuverlässig und pünktlich",
    "Kostenloser Versand geschätzt",
    "Saubere Sichtscheibe",
    "Kompakte Eichenbriketts",
    "Schneller Kundenservice",
    "Dichtes, kalibriertes Hartholz",
    "Sparsam und sauber",
    "Sehr zufrieden",
    "Top-Qualität in der Schweiz",
    "Sofortiges Anzünden",
    "Einfache & sichere Bestellung",
    "Bester Online-Holzhändler",
    "Gutes Preis-Qualitäts-Verhältnis",
    "Enorme Platzersparnis",
    "Lieferung in 3 Tagen",
    "Angenehme, lange Wärme",
    "Keine Überraschungen",
    "Sehr schöne Holzqualität",
    "Kostenlose Lieferung eingehalten",
    "Ideal für Tag und Nacht",
    "Volles Vertrauen",
    "Makellose Palette",
    "Unschlagbares Preis-Leistungs-Verhältnis",
  ];
  const commentsDe = [
    "Im Vergleich zur Konkurrenz bietet Bois Premium das beste Preis-Leistungs-Verhältnis in CHF inklusive kostenloser Lieferung.",
    "Mit meinem Messgerät geprüft: 16 % Restfeuchte. Deutlich unter den angegebenen 20 %. Sofort ofenfertig.",
    "Montag bestellt, Donnerstagmorgen auf folierter Palette ohne Versandkosten geliefert. Sehr professioneller Fahrer.",
    "Extrem schnelle Wärmeentwicklung im Kaminofen und kaum Asche. Die 12-kg-Kartons sind sauber zu lagern.",
    "Transparente CHF-Preise, dichtes Hartholz mit langer Glutdauer. Ich empfehle Bois Premium gerne weiter.",
    "Endlich echtes 25-cm-Holz sauber gespalten und trocken! In 4 Werktagen direkt vor die Garage geliefert.",
    "Die Nachtbriketts halten problemlos 7 Stunden im Einsatz. Morgens noch heiße Glut zum Nachlegen.",
    "Die Spedition hat am Vortag angerufen. Palette sauber verpackt und hervorragende Holzqualität.",
    "Auch bei uns schnelle und 100 % kostenlose Palettenlieferung. Sehr faire Preise im Vergleich zu lokalen Händlern.",
    "Mit der kammergetrockneten Buche entsteht kein Rauch beim Anfeuern und die Scheibe bleibt die ganze Woche sauber.",
    "Sehr praktisch für unseren kompakten Kaminofen. Gleichmäßige Hitze ohne Zusatzstoffe.",
    "Schnelle Antwort per WhatsApp zur Zufahrt. Lieferung nach 4 Tagen – alles einwandfrei.",
    "Überwiegend Eiche und Hainbuche, gleichmäßige Scheite ohne Schimmel. Sehr hoher Heizwert.",
    "Die Confort-Reihe heizt das ganze Haus zuverlässig und günstig. Kein Schmutz im Wohnzimmer.",
    "Bereits die zweite Bestellung bei Bois Premium dieses Jahr. Konstante Qualität, Lieferung innerhalb von 5 Tagen.",
    "In Lausanne ohne Aufpreis geliefert. Restfeuchte absolut einwandfrei – klare Empfehlung.",
    "Kerngetrocknetes Holz, ein einziger Anzünder reicht. Brennt in weniger als zwei Minuten.",
    "Klare Bestellbestätigung, genaue Sendungsverfolgung und pünktliche Terminlieferung.",
    "Habe mehrere Anbieter getestet – Bois Premium überzeugt bei Menge und Trocknungsgrad am meisten.",
    "Stabile folierte Palette, null Verlust bei der Anlieferung. Der CHF-Preis ist sehr attraktiv.",
    "Pressholz braucht 4× weniger Lagerplatz in der Garage und liefert deutlich mehr Heizleistung.",
    "Genau wie angekündigt in 3 Werktagen erhalten, per Hubwagen bis in den Hof gestellt.",
    "Mischung aus Eiche und Hainbuche ideal für den ganzen Abend ohne ständiges Nachlegen.",
    "Alles entspricht den technischen Angaben: Gewicht, Scheitlänge und kostenlose Lieferung.",
    "Saubere, weitgehend entrindete Scheite. Ich bestelle vor dem Spätwinter sicher wieder.",
    "Nichts zu beanstanden: Endpreis ohne versteckte Kosten und freundlicher Fahrer.",
    "Wir kombinieren Tag- und Nachtbriketts: 24 Stunden angenehme Wärme mit minimaler Asche.",
    "Schon die dritte Saison mit Bois Premium. Seriös, wirklich trockenes Holz und faire Preise.",
    "Regensicher foliert, alle 96 Packs kamen innerhalb von 5 Tagen unversehrt an.",
    "Schwer etwas Besseres in CHF inklusive Gratis-Lieferung zu finden. Sehr zufrieden!",
  ];
  return {
    ...rev,
    title: titlesDe[idx] ?? rev.title,
    comment: commentsDe[idx] ?? rev.comment,
  };
});

const REVIEWS_NB: VerifiedProductReview[] = REVIEWS_FR.map((rev, idx) => {
  const titlesNb = [
    "Rettferdige priser",
    "Perfekt tørking",
    "Rask og gratis levering",
    "Utmerkede dagbriketter",
    "Svært god verdi for pengene",
    "Perfekt til liten vedovn",
    "Glør helt til morgenen",
    "Seriøs og punktlig",
    "Gratis frakt settes pris på",
    "Alltid rent ovnsglass",
    "Kompakte eikebriketter",
    "Rask kundeservice",
    "Tung og jevn løvved",
    "Økonomisk og rent",
    "Veldig fornøyd",
    "Topp kvalitet",
    "Tenner umiddelbart",
    "Enkel og trygg bestilling",
    "Beste vedforhandler på nett",
    "God balanse mellom pris og kvalitet",
    "Enorm plassbesparelse",
    "Levert på 3 dager",
    "Behagelig og lang varme",
    "Ingen overraskelser",
    "Veldig fin vedkvalitet",
    "Gratis levering som lovet",
    "Ideell dag og natt",
    "Full tillit",
    "Plettfri pall",
    "Uslåelig verdi for pengene",
  ];
  const commentsNb = [
    "Sammenlignet med konkurrentene gir Bois Premium best verdi for pengene i CHF med gratis levering inkludert.",
    "Målte fuktigheten med fuktmåler: 16 %. Godt under de lovede 20 %. Fyringsklar ved mottak.",
    "Bestilt mandag, levert torsdag morgen på pakket pall helt uten fraktkostnader. Svært profesjonell sjåfør.",
    "Rask varmeutvikling i ovnen og nesten ingen aske. Eskene på 12 kg er svært rene og lette å lagre.",
    "Oversiktlige priser i CHF og tett ved som gir langvarige glør. Anbefaler Bois Premium varmt.",
    "Endelig ekte 25 cm kløyvd og tørr ved! Pallen ble levert utenfor garasjen på 4 virkedager.",
    "Nattbrikettene holder lett i 7 timer i peisinnsatsen. Slipper å tenne på nytt om morgenen.",
    "Transportøren ringte dagen før for å avtale tid. Flott pakket pall og nydelig vedkvalitet.",
    "Også hos oss er leveringen 100 % gratis og rask. Svært konkurransedyktige priser.",
    "Med ovnstørket bøk blir det ingen røyk ved opptenning og glasset holder seg rent hele uken.",
    "Svært praktisk til vår kompakte ovn. Jevn varme uten noen tilsetningsstoffer.",
    "Raskt svar på WhatsApp om adkomst. Mottatt på 4 dager – alt fungerte perfekt.",
    "Mest eik og agnbøk, jevne vedkubber uten mugg. Høy brennverdi.",
    "Confort-serien varmer hele huset til en uslåelig pris. Ingen støv i stuen.",
    "Andre bestilling fra Bois Premium i år. Jevn kvalitet og gratis levering innen 5 dager.",
    "Levert uten noe frakttillegg. Fuktighetsnivået er helt upåklagelig, anbefales!",
    "Gjennomtørket ved – én opptenningsbrikett er nok til at det brenner på under to minutter.",
    "Tydelig bekreftelse, enkel ordresporing og punktlig levering etter avtale.",
    "Har prøvd flere leverandører, men Bois Premium er mest pålitelig på volum og tørrhet.",
    "Solid plastemballert pall uten svinn ved levering. Prisen i CHF er svært gunstig.",
    "Komprimert ved tar 4 ganger mindre plass i garasjen og gir mye høyere varmeeffekt.",
    "Mottatt på nøyaktig 3 virkedager som lovet, kjørt helt inn på gårdsplassen med jekketralle.",
    "Blanding av eik og agnbøk er ideell for å varme stuen hele kvelden uten stadig påfyll.",
    "Alt stemmer med spesifikasjonene: vekt, kubbelengde og gratis levering.",
    "Rene og godt avbarkede kubber uten fuktighet. Bestiller gjerne igjen før senvinteren.",
    "Ingenting å utsette: tydelig pris uten skjulte gebyrer og hyggelig sjåfør.",
    "Vi kombinerer dag- og nattbriketter: varmt hus døgnet rundt med lite aske.",
    "Tredje sesong med Bois Premium. Seriøs aktør med virkelig tørr ved og gode priser.",
    "Godt beskyttet mot regn, alle 96 pakker kom hele frem på under 5 dager.",
    "Vanskelig å finne noe bedre i CHF med gratis levering inkludert. Veldig fornøyd.",
  ];
  return {
    ...rev,
    title: titlesNb[idx] ?? rev.title,
    comment: commentsNb[idx] ?? rev.comment,
  };
});

const VERIFIED_REVIEWS_BY_LANG: Record<SupportedLanguage, VerifiedProductReview[]> = {
  fr: REVIEWS_FR,
  de: REVIEWS_DE,
  nb: REVIEWS_NB,
};

function hashSlug(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getVerifiedProductReviews(
  language: SupportedLanguage = "fr",
  productSlug?: string,
): VerifiedProductReview[] {
  const list = VERIFIED_REVIEWS_BY_LANG[language] ?? REVIEWS_FR;
  if (!productSlug || list.length === 0) return list;
  const offset = hashSlug(productSlug) % list.length;
  if (offset === 0) return list;
  return [...list.slice(offset), ...list.slice(0, offset)];
}
