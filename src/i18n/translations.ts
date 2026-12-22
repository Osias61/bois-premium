export type SupportedLanguage = "fr" | "de" | "nb";
// Futur : ajouter "en" | "es" ici et le dictionnaire associé ci-dessous.

export interface LanguageOption {
  code: SupportedLanguage;
  shortLabel: string;
  name: string;
  htmlLang: string;
  ogLocale: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: "fr",
    shortLabel: "FR",
    name: "Français",
    htmlLang: "fr",
    ogLocale: "fr_FR",
  },
  {
    code: "de",
    shortLabel: "DE",
    name: "Deutsch",
    htmlLang: "de",
    ogLocale: "de_DE",
  },
  {
    code: "nb",
    shortLabel: "NO",
    name: "Norsk",
    htmlLang: "nb",
    ogLocale: "nb_NO",
  },
];

export const FREE_DELIVERY_COUNTRIES_LIST = {
  fr: "Suisse, France, Belgique, Allemagne et Norvège",
  de: "Schweiz, Frankreich, Belgien, Deutschland und Norwegen",
  nb: "Sveits, Frankrike, Belgia, Tyskland og Norge",
} as const;

export interface TranslationDictionary {
  seo: {
    homeTitle: string;
    homeDescription: string;
    keywords: string;
  };
  nav: {
    catalog: string;
    firewood: string;
    firewoodSubtitle: string;
    compressedWood: string;
    compressedSubtitle: string;
    trackOrder: string;
    faq: string;
    gallery: string;
    about: string;
    contact: string;
    account: string;
    cart: string;
    orderNow: string;
    tagline: string;
    adminLink: string;
  };
  hero: {
    promoPill: string;
    promoCorner: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    trustFreeDelivery: string;
    trustDispatch: string;
    trustStock: string;
    trustShortDelivery: string;
    trustShortDispatch: string;
    trustShortStock: string;
    featuredTitle: string;
    featuredSubtitle: string;
    humidityBadge: string;
    mostPopularBadge: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    allCategories: string;
    firewoodCategory: string;
    compressedCategory: string;
    compressedTitle: string;
    compressedSubtitle: string;
    firewoodTitle: string;
    firewoodSubtitle: string;
    rangeAll: string;
    rangeDayPremium: string;
    rangeDayComfort: string;
    rangeOakBriquette: string;
    rangeNight: string;
    allFormats: string;
    hardwoodMix: string;
    pureBeech: string;
    searchPlaceholder: string;
    allLengths: string;
    logsPrefix: string;
    reset: string;
    emptyTitle: string;
    emptyDesc: string;
    showAll: string;
  };
  product: {
    freeDelivery: string;
    outOfStock: string;
    humidity: string;
    priceTtc: string;
    addToCart: string;
    added: string;
    addedRedirecting: string;
    details: string;
    stockLimited: string;
    stockAvailable: string;
    palettesUnit: string;
    backToCatalog: string;
    notFoundTitle: string;
    notFoundDesc: string;
    promoWinterBadge: string;
    promoDecemberTitle: string;
    saveLabel: string;
    limitedSeasonalStock: string;
    dispatch48h: string;
    customizerTitle: string;
    customizerHint: string;
    customizerEssence: string;
    customizerLength: string;
    customizerVolume: string;
    customizerValidate: string;
    customizerCancel: string;
    deliveryLine: string;
    stripeLine: string;
    stockCountLine: string;
    specsTitle: string;
    descriptionTitle: string;
    specEssence: string;
    specLength: string;
    specSection: string;
    specVolume: string;
    specWeight: string;
    specHumidity: string;
    specDrying: string;
    specPci: string;
    specAsh: string;
    specBurnDuration: string;
    specComposition: string;
    specAdditives: string;
    specStorage: string;
    specPalletDimensions: string;
    specPalletCapacity: string;
    specPackageWeight: string;
    specPackageDimensions: string;
    specPackageCapacity: string;
    specPackageWrapping: string;
    specQuality: string;
    specOrigin: string;
    specConditioning: string;
    specUsage: string;
    conditioningLegend: string;
    customPackTitle: string;
    customPackSubtitle: string;
    customPackCountLabel: string;
    customPackBaseLabel: string;
    customPackUnitRate: string;
    customPackCappedNote: string;
    startingFrom: string;
    similarProductsTitle: string;
    similarProductsSubtitle: string;
    ttcLabel: string;
  };
  qualitySection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: {
      name: string;
      badge: string;
      desc: string;
      footer: string;
    }[];
  };
  stepsSection: {
    eyebrow: string;
    title: string;
    items: {
      num: string;
      title: string;
      desc: string;
    }[];
  };
  reviewsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    prevLabel: string;
    nextLabel: string;
  };
  assuranceSection: {
    badge: string;
    title: string;
    subtitle: string;
    pillars: {
      title: string;
      desc: string;
    }[];
  };
  cart: {
    continueShopping: string;
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    discoverCatalog: string;
    selectedItems: string;
    perUnit: string;
    perOptionUnit: string;
    subtotal: string;
    deliveryLabel: string;
    freeValue: string;
    totalTtc: string;
    shippingTitle: string;
    shippingSubtitle: string;
    noImmediatePaymentTitle: string;
    noImmediatePaymentDesc: string;
    fullName: string;
    email: string;
    emailHint: string;
    phone: string;
    phoneHint: string;
    country: string;
    address: string;
    postalCode: string;
    city: string;
    notes: string;
    notesHint: string;
    submitOrder: string;
    confirmedTitle: string;
    orderNumberLabel: string;
    confirmedSubtitle: string;
    checkEmailPayment: string;
    checkEmailPaymentHint: string;
    totalConfirmedLabel: string;
    shippingAddressLabel: string;
    nextStepsTitle: string;
    nextStep1: string;
    nextStep2: string;
    nextStep3: string;
    trackMyOrder: string;
    saveAccount: string;
    backHome: string;
  };
  track: {
    headerTitle: string;
    title: string;
    subtitle: string;
    orderNumberLabel: string;
    emailLabel: string;
    helperText: string;
    attachedOrdersLabel: string;
    submitButton: string;
    notFoundTitle: string;
    notFoundDesc: string;
    attachButton: string;
    helpText: string;
  };
  faq: {
    badge: string;
    title: string;
    subtitle: string;
    ctaTitle: string;
    ctaSubtitle: string;
    items: {
      category: string;
      question: string;
      answer: string;
    }[];
  };
  gallery: {
    badge: string;
    title: string;
    subtitle: string;
    orderCta: string;
  };
  cookies: {
    title: string;
    desc: string;
    learnMore: string;
    customize: string;
    essentialOnly: string;
    acceptAll: string;
    modalTitle: string;
    necessaryTitle: string;
    alwaysActive: string;
    necessaryDesc: string;
    prefsTitle: string;
    prefsDesc: string;
    analyticsTitle: string;
    analyticsDesc: string;
    marketingTitle: string;
    marketingDesc: string;
    refuseOptional: string;
    saveChoices: string;
  };
  footer: {
    description: string;
    navTitle: string;
    legalTitle: string;
    contactTitle: string;
    manageCookies: string;
    copyright: string;
    deliveryFooterNote: string;
  };
  contact: {
    seoTitle: string;
    seoDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    infoTitle: string;
    infoSubtitle: string;
    phoneLabel: string;
    phoneHours: string;
    emailLabel: string;
    emailDelay: string;
    addressLabel: string;
    deliveryZoneLabel: string;
    deliveryZoneValue: string;
    scheduleLabel: string;
    scheduleValue: string;
    quickLinksTitle: string;
    quickTrack: string;
    quickFaq: string;
    formTitle: string;
    formSubtitle: string;
    fieldName: string;
    placeholderName: string;
    fieldEmail: string;
    fieldPhone: string;
    fieldOrderNumber: string;
    fieldSubject: string;
    subjectAdvice: string;
    subjectOrder: string;
    subjectQuote: string;
    subjectDelivery: string;
    subjectOther: string;
    fieldMessage: string;
    placeholderMessage: string;
    submitBtn: string;
    errName: string;
    errEmail: string;
    errMessage: string;
    sentTitle: string;
    sentDesc: string;
    sendAnother: string;
    toastSuccess: string;
  };
  about: {
    seoTitle: string;
    seoDescription: string;
    heroImageAlt: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaFirewood: string;
    ctaCompressed: string;
    stat1Label: string;
    stat2Label: string;
    stat3Label: string;
    stat4Label: string;
    storyEyebrow: string;
    storyTitle: string;
    storyParagraph1: string;
    storyParagraph2: string;
    commitment1: string;
    commitment2: string;
    commitment3: string;
    storyImageAlt: string;
    pillarsEyebrow: string;
    pillarsTitle: string;
    pillar1Title: string;
    pillar1Desc: string;
    pillar2Title: string;
    pillar2Desc: string;
    pillar3Title: string;
    pillar3Desc: string;
    pillar4Title: string;
    pillar4Desc: string;
    ctaGallery: string;
    ctaContact: string;
  };
}

const fr: TranslationDictionary = {
  seo: {
    homeTitle: "Bois Premium — Bois de chauffage sec & Bois compressé | Livraison gratuite",
    homeDescription:
      "Bois Premium : achat en ligne de bois de chauffage sec (chêne, hêtre, charme, frêne) et bois compressé haute densité (bûches de jour, bûches de nuit, briquettes). Livraison gratuite CH, FR, BE, DE, NO.",
    keywords:
      "bois premium, bois de chauffage, bois compressé, bûches compressées, briquettes bois compressé, bûches de jour, bûches de nuit, palette bois de chauffage, bois sec prêt à brûler, chêne hêtre charme frêne, livraison gratuite France Belgique Allemagne Norvège",
  },
  nav: {
    catalog: "Catalogue",
    firewood: "Bois de chauffage",
    firewoodSubtitle: "Bûches fendues 25 cm à 1 m • Chêne, hêtre, charme",
    compressedWood: "Bois compressé",
    compressedSubtitle: "Bûches de jour, confort, chêne & nuit longue durée",
    trackOrder: "Suivi de commande",
    faq: "FAQ",
    gallery: "Galerie",
    about: "À propos",
    contact: "Contact",
    account: "Compte",
    cart: "Panier",
    orderNow: "Commander",
    tagline: "Bois sec • Livraison offerte",
    adminLink: "Espace vendeur (Admin)",
  },
  hero: {
    promoPill:
      "Offre Spéciale Décembre • Jusqu'à -40 % & Livraison offerte (CH, FR, BE, DE, NO) • Stocks limités",
    promoCorner: "Offre Décembre · -40 %",
    title: "La chaleur d'un vrai feu de chêne, livrée prête à brûler.",
    subtitle:
      "Préparez l'hiver dès maintenant : des bûches de chêne, charme, frêne et hêtre séchées à cœur (≤ 18–20 % d'humidité) pour un allumage immédiat et une braise durable. Livraison gratuite en Suisse, France, Belgique, Allemagne et Norvège sous 3 à 5 jours ouvrés.",
    ctaPrimary: "Profiter des offres d'hiver",
    ctaSecondary: "Découvrir nos palettes phares",
    trustFreeDelivery: "Livraison gratuite : Suisse, France, Belgique, Allemagne, Norvège",
    trustDispatch: "Livraison sous 3 à 5 jours ouvrés",
    trustStock: "Stocks de décembre disponibles",
    trustShortDelivery: "Livraison gratuite",
    trustShortDispatch: "Livraison 3–5 jours",
    trustShortStock: "En stock",
    featuredTitle: "Nos palettes de bois prêtes à brûler",
    featuredSubtitle:
      "Palettes filmées, propres et livrées gratuitement en Suisse, France, Belgique, Allemagne et Norvège.",
    humidityBadge: "Humidité contrôlée < 18–20 %",
    mostPopularBadge: "La plus demandée",
  },
  catalog: {
    title: "Formats et essences pour chaque foyer",
    subtitle:
      "Sélectionnez votre catégorie : bûches de bois de chauffage traditionnelles (25 cm à 1 m) ou bûches & briquettes de bois compressé haute performance.",
    allCategories: "Toutes les catégories",
    firewoodCategory: "Bois de chauffage",
    compressedCategory: "Bois compressé",
    compressedTitle: "Bois compressé & densifié haute performance",
    compressedSubtitle:
      "Taux d'humidité < 8–10 %, zéro additif et haut pouvoir calorifique : bûches de jour premium, confort, briquettes 100 % chêne et bûches de nuit longue durée.",
    firewoodTitle: "Bois de chauffage sec prêt à brûler",
    firewoodSubtitle:
      "Palettes de feuillus durs (chêne, charme, hêtre, frêne) ou 100 % hêtre séché au four, livrées gratuitement dans 4 pays.",
    rangeAll: "Toutes les gammes",
    rangeDayPremium: "Bûches de jour premium",
    rangeDayComfort: "Bûches Confort",
    rangeOakBriquette: "Briquette 100 % Chêne",
    rangeNight: "Bûches de nuit",
    allFormats: "Tous les formats",
    hardwoodMix: "Mélange feuillus durs",
    pureBeech: "100 % Hêtre séché",
    searchPlaceholder: "Rechercher une longueur, une essence (33cm, hêtre, compressé...)",
    allLengths: "Toutes les longueurs de bûches",
    logsPrefix: "Bûches",
    reset: "Réinitialiser",
    emptyTitle: "Aucun produit ne correspond à votre recherche",
    emptyDesc:
      "Modifiez vos filtres ou réinitialisez la recherche pour afficher toutes nos palettes disponibles.",
    showAll: "Afficher tout le catalogue",
  },
  product: {
    freeDelivery: "Livraison offerte",
    outOfStock: "Rupture temporaire",
    humidity: "Humidité",
    priceTtc: "Prix TTC",
    addToCart: "Ajouter au panier",
    added: "Ajouté !",
    addedRedirecting: "Ajouté ! Redirection...",
    details: "Détails",
    stockLimited: "Stock d'hiver limité",
    stockAvailable: "Disponible immédiatement",
    palettesUnit: "palettes",
    backToCatalog: "Retour au catalogue",
    notFoundTitle: "Produit introuvable",
    notFoundDesc: "Ce produit n'existe pas ou n'est plus proposé à la vente.",
    promoWinterBadge: "Offre Hiver",
    promoDecemberTitle: "Promotion Spéciale Décembre",
    saveLabel: "Économisez",
    limitedSeasonalStock: "Stock disponible — quantités limitées",
    dispatch48h: "Livraison 3–5 jours",
    customizerTitle: "Personnalisez votre palette",
    customizerHint: "Prix actualisé automatiquement selon les formats disponibles",
    customizerEssence: "Essence",
    customizerLength: "Longueur de bûche",
    customizerVolume: "Volume",
    customizerValidate: "Valider",
    customizerCancel: "Annuler",
    deliveryLine:
      "Livraison offerte en palette filmée (Suisse, France, Belgique, Allemagne, Norvège) sous 3 à 5 jours ouvrés",
    stripeLine: "Paiement 100 % sécurisé après validation de commande",
    stockCountLine: "Stock disponible",
    specsTitle: "Caractéristiques techniques",
    descriptionTitle: "Description complète",
    specEssence: "Essence",
    specLength: "Longueur",
    specSection: "Section / Diamètre",
    specVolume: "Volume / Contenance",
    specWeight: "Poids approximatif",
    specHumidity: "Taux d'humidité",
    specDrying: "Séchage / Procédé",
    specPci: "Pouvoir calorifique (PCI)",
    specAsh: "Taux de cendres",
    specBurnDuration: "Temps de combustion",
    specComposition: "Composition",
    specAdditives: "Additifs",
    specStorage: "Stockage conseillé",
    specPalletDimensions: "Dimensions de la palette",
    specPalletCapacity: "Contenance de la palette",
    specPackageWeight: "Poids par colis",
    specPackageDimensions: "Dimensions du colis",
    specPackageCapacity: "Contenance du colis",
    specPackageWrapping: "Emballage du colis",
    specQuality: "Qualité / Gamme",
    specOrigin: "Origine",
    specConditioning: "Conditionnement",
    specUsage: "Utilisation",
    conditioningLegend: "Conditionnement",
    customPackTitle: "Quantité personnalisée",
    customPackSubtitle: "Choisissez librement votre nombre exact avec calcul automatique",
    customPackCountLabel: "Nombre souhaité",
    customPackBaseLabel: "Tarif de référence",
    customPackUnitRate: "Soit environ",
    customPackCappedNote: "Tarif plafonné à l'offre supérieure plus avantageuse",
    startingFrom: "À partir de",
    similarProductsTitle: "Produits similaires",
    similarProductsSubtitle: "Découvrez d'autres références de la même gamme",
    ttcLabel: "TTC",
  },
  qualitySection: {
    eyebrow: "La qualité avant tout",
    title: "Des feuillus durs, rien d'autre",
    subtitle:
      "Chêne, hêtre, charme : les seules essences qui garantissent un feu long, une belle braise et une chaleur constante tout au long de l'hiver.",
    items: [
      {
        name: "Chêne",
        badge: "Essence noble",
        desc: "Le bois de référence. Combustion longue et régulière, belle braise, chaleur constante.",
        footer: "Flambée longue · Forte densité",
      },
      {
        name: "Hêtre",
        badge: "Chaleur immédiate",
        desc: "Allumage facile et flamme vive. Parfait pour monter vite en température.",
        footer: "Allumage rapide · Flamme claire",
      },
      {
        name: "Charme",
        badge: "Densité maximale",
        desc: "Le plus dense de nos feuillus. Il tient les braises des heures durant.",
        footer: "Braise durable · Haut pouvoir calorifique",
      },
    ],
  },
  stepsSection: {
    eyebrow: "Simple & sans effort",
    title: "Commandez. On s'occupe du reste.",
    items: [
      {
        num: "01",
        title: "Vous commandez",
        desc: "En quelques clics, paiement 100 % sécurisé.",
      },
      {
        num: "02",
        title: "On prépare",
        desc: "Votre bois sec est emballé avec soin et expédié pour une livraison sous 3 à 5 jours ouvrés.",
      },
      {
        num: "03",
        title: "On expédie",
        desc: "Livraison gratuite en Suisse, France, Belgique, Allemagne et Norvège, suivi en temps réel.",
      },
      {
        num: "04",
        title: "Vous profitez",
        desc: "Un bois prêt à brûler, une belle flambée immédiate.",
      },
    ],
  },
  reviewsSection: {
    eyebrow: "Retours de nos clients",
    title: "Ils chauffent leur foyer avec Bois Premium",
    subtitle:
      "Découvrez les retours sur le séchage de nos essences, la tenue des braises et la livraison offerte en palette.",
    prevLabel: "Avis précédent",
    nextLabel: "Avis suivant",
  },
  assuranceSection: {
    badge: "100 % Forêts françaises gérées durablement",
    title: "L'exigence d'un bois noble, du séchoir jusqu'à votre âtre.",
    subtitle:
      "Chaque bûche est issue de forêts gérées durablement, fendue avec précision et contrôlée avant mise sur palette filmée.",
    pillars: [
      {
        title: "Séchage maîtrisé (≤ 18–20 %)",
        desc: "Séchage contrôlé et étuvage garantissant une flamme vive, zéro goudronnage et des vitres de poêle propres.",
      },
      {
        title: "Haut rendement calorifique",
        desc: "Essences dures (chêne, hêtre, charme, frêne) offrant ≥ 3,9 kWh.kg-1 et une braise généreuse toute la soirée.",
      },
      {
        title: "Préparation soignée",
        desc: "Bois calibré, fendu et conditionné en palettes filmées propres, livrées gratuitement dans 4 pays.",
      },
      {
        title: "Support réactif 6j/7",
        desc: "Un interlocuteur dédié pour adapter le créneau de livraison et vous conseiller sur la longueur adaptée.",
      },
    ],
  },
  cart: {
    continueShopping: "Continuer mes achats",
    title: "Votre panier & coordonnées de livraison",
    emptyTitle: "Votre panier est vide",
    emptyDesc:
      "Ajoutez une palette de bois de chauffage depuis notre catalogue pour passer commande.",
    discoverCatalog: "Découvrir le catalogue",
    selectedItems: "Articles sélectionnés",
    perUnit: "/ unité",
    perOptionUnit: "/ lot",
    subtotal: "Sous-total produits",
    deliveryLabel: "Livraison",
    freeValue: "Offerte (0,00 CHF)",
    totalTtc: "Total TTC",
    shippingTitle: "Coordonnées de livraison",
    shippingSubtitle:
      "Renseignez vos informations pour finaliser la demande de commande.",
    noImmediatePaymentTitle: "Pas de paiement immédiat en ligne :",
    noImmediatePaymentDesc:
      "après validation, vous recevez le récapitulatif par email, puis notre équipe vous envoie votre lien de paiement sécurisé Stripe.",
    fullName: "Nom et prénom",
    email: "Adresse email",
    emailHint: "Pour le récapitulatif et le lien Stripe",
    phone: "Téléphone",
    phoneHint: "Pour convenir du créneau de livraison",
    country: "Pays de livraison (offerte : CH, FR, BE, DE, NO • autres : 19 CHF)",
    address: "Adresse de livraison",
    postalCode: "Code postal",
    city: "Ville",
    notes: "Instructions d'accès pour le livreur (facultatif)",
    notesHint: "Ex. largeur du portail, chemin en gravier, code d'entrée...",
    submitOrder: "Valider ma commande",
    confirmedTitle: "Merci pour votre commande",
    orderNumberLabel: "Numéro de commande :",
    confirmedSubtitle: "Votre commande a bien été transmise à notre équipe Bois Premium.",
    checkEmailPayment: "Vérifiez votre boîte mail pour le paiement",
    checkEmailPaymentHint:
      "Votre lien de paiement arrive par e-mail (pensez aussi à vérifier vos spams).",
    totalConfirmedLabel: "Montant total TTC",
    shippingAddressLabel: "Adresse de livraison",
    nextStepsTitle: "Et maintenant ?",
    nextStep1:
      "Notre équipe vérifie votre commande et vous envoie les informations de paiement par mail.",
    nextStep2: "Dès réception du règlement, votre palette est préparée et filmée.",
    nextStep3: "Livraison offerte sous 3 à 5 jours ouvrés.",
    trackMyOrder: "Suivre ma commande",
    saveAccount: "Mon compte / Sauvegarder",
    backHome: "Retourner à la boutique",
  },
  track: {
    headerTitle: "Suivre ma commande",
    title: "Suivez votre commande",
    subtitle:
      "Saisissez votre numéro de commande et l'adresse e-mail utilisée lors de l'achat.",
    orderNumberLabel: "Numéro de commande",
    emailLabel: "Adresse e-mail",
    helperText:
      "Il figure dans l'e-mail de confirmation reçu juste après votre achat (il commence par « BP »). Vous pouvez coller « Commande BP... » ou « #BP... », nous reconnaissons le format.",
    attachedOrdersLabel: "Commandes rattachées à votre compte :",
    submitButton: "Suivre ma commande",
    notFoundTitle: "Aucune commande trouvée avec ces informations.",
    notFoundDesc:
      "Vérifiez que le numéro de commande et l'adresse e-mail correspondent exactement à ceux saisis lors de votre validation de panier.",
    attachButton: "Rattacher au compte",
    helpText:
      "Une question sur votre livraison ? Répondez directement à votre e-mail de confirmation.",
  },
  faq: {
    badge: "Questions fréquentes",
    title: "Foire aux questions — Bois Premium",
    subtitle:
      "Toutes les réponses sur notre bois sec, la livraison gratuite (Suisse, France, Belgique, Allemagne, Norvège) et le paiement par lien Stripe.",
    ctaTitle: "Prêt à commander ou à vérifier votre colis ?",
    ctaSubtitle: "Accédez directement au catalogue ou au suivi de votre commande.",
    items: [
      {
        category: "Commande & Paiement",
        question: "Pourquoi ne paie-t-on pas directement au moment de valider le panier ?",
        answer:
          "Chez Bois Premium, vous validez d'abord vos articles et vos coordonnées de livraison sans avance de frais. Vous recevez aussitôt votre récapitulatif par e-mail, puis notre équipe vérifie les accès avant de vous envoyer manuellement votre lien de paiement sécurisé Stripe.",
      },
      {
        category: "Commande & Paiement",
        question: "Comment suivre l'avancement de ma commande ?",
        answer:
          "Cliquez sur « Suivi de commande » dans le menu, puis renseignez votre numéro de commande (commençant par BP) et l'adresse e-mail utilisée lors de l'achat.",
      },
      {
        category: "Livraison",
        question: "Dans quels pays la livraison est-elle gratuite ?",
        answer:
          "La livraison sur palette filmée est 100 % offerte (0,00 CHF) en Suisse, France, Belgique, Allemagne et Norvège. Nos livraisons s'effectuent sous 3 à 5 jours ouvrés sur rendez-vous.",
      },
      {
        category: "Livraison",
        question: "Comment la palette est-elle déposée chez moi ?",
        answer:
          "La palette est livrée avec hayon et transpalette pour être déposée au plus près de votre domicile ou garage sur sol plat et dur.",
      },
      {
        category: "Qualité du bois",
        question: "Le bois est-il sec et prêt à brûler immédiatement ?",
        answer:
          "Oui. Nos feuillus durs ont un taux d'humidité contrôlé ≤ 20 %, et nos palettes 100 % hêtre séchées au four descendent ≤ 18 %. Allumage rapide sans fumée excessive.",
      },
      {
        category: "Qualité du bois",
        question: "Quelle longueur de bûches choisir pour mon appareil ?",
        answer:
          "25–30 cm pour poêles compacts, 33–40 cm pour la majorité des poêles et inserts, 45–50 cm pour grands foyers, et 1 m pour chaudières ou recoupe.",
      },
    ],
  },
  gallery: {
    badge: "55 photos authentiques",
    title: "Galerie Bois Premium",
    subtitle:
      "Découvrez nos coupes en forêt, nos palettes préparées avec soin et nos livraisons gratuites en Suisse, France, Belgique, Allemagne et Norvège.",
    orderCta: "Commander une palette",
  },
  cookies: {
    title: "Respect de votre vie privée & Cookies",
    desc: "Nous utilisons des cookies essentiels (panier, suivi) et le Pixel Meta pour mesurer nos publicités et vous proposer des annonces adaptées. Des données de navigation sont transmises à Meta, y compris à l'étranger. Vous pouvez refuser à tout moment.",
    learnMore: "En savoir plus",
    customize: "Personnaliser",
    essentialOnly: "Essentiels uniquement",
    acceptAll: "Tout accepter",
    modalTitle: "Préférences des cookies",
    necessaryTitle: "Cookies strictement nécessaires",
    alwaysActive: "Toujours actifs",
    necessaryDesc:
      "Indispensables au fonctionnement du panier, à la mémorisation de votre consentement et au compte client cookie facultatif.",
    prefsTitle: "Cookies de confort & préférences",
    prefsDesc: "Mémorisent votre langue (FR/DE/NO), filtres et pré-remplissages.",
    analyticsTitle: "Mesure d'audience anonyme",
    analyticsDesc: "Nous aide à améliorer la navigation et la rapidité sur mobile.",
    marketingTitle: "Publicité (Pixel Meta)",
    marketingDesc:
      "Mesure nos publicités et vous propose des annonces adaptées. Des données de navigation sont transmises à Meta, y compris à l'étranger.",
    refuseOptional: "Refuser les optionnels",
    saveChoices: "Enregistrer mes choix",
  },
  footer: {
    description:
      "Bois de chauffe séché à cœur, conditionné en palettes filmées et livré gratuitement en Suisse, France, Belgique, Allemagne et Norvège.",
    navTitle: "Navigation",
    legalTitle: "Informations légales",
    contactTitle: "Contact & Commandes",
    manageCookies: "Gérer mes cookies",
    copyright: "Bois Premium — Tous droits réservés.",
    deliveryFooterNote: "Livraison offerte en Suisse, France, Belgique, Allemagne et Norvège.",
  },
  contact: {
    seoTitle: "Contact & Devis bois de chauffage",
    seoDescription:
      "Contactez l'équipe Bois Premium pour vos questions sur nos palettes de bois de chauffage, bois compressé, livraisons gratuites et suivi de commande.",
    eyebrow: "Service client & conseils bois",
    title: "Contactez Bois Premium",
    subtitle:
      "Une question sur nos essences, le choix entre bûches fendues et bois compressé, ou le suivi de votre livraison gratuite ? Notre équipe vous répond rapidement.",
    infoTitle: "Nos coordonnées",
    infoSubtitle: "Conseillers spécialisés en bois de chauffage et bois densifié",
    phoneLabel: "Téléphone",
    phoneHours: "Lun – Ven : 8h30 – 18h30 • Sam : 9h00 – 13h00",
    emailLabel: "Email commandes & SAV",
    emailDelay: "Réponse moyenne sous 24 h ouvrées",
    addressLabel: "Plateforme logistique",
    deliveryZoneLabel: "Zones desservies (Livraison offerte)",
    deliveryZoneValue:
      "Suisse, France, Belgique, Allemagne et Norvège — livraison gratuite sur rendez-vous sous 3 à 5 jours ouvrés.",
    scheduleLabel: "Préparation & expéditions",
    scheduleValue: "Du lundi au samedi, palettes filmées et protégées contre l'humidité.",
    quickLinksTitle: "Accès rapides",
    quickTrack: "Suivre ma commande en ligne",
    quickFaq: "Consulter la FAQ",
    formTitle: "Envoyer un message",
    formSubtitle: "Précisez votre besoin ou votre numéro de commande pour un traitement prioritaire.",
    fieldName: "Nom complet",
    placeholderName: "Jean Dupont",
    fieldEmail: "Adresse email",
    fieldPhone: "Téléphone (optionnel)",
    fieldOrderNumber: "N° de commande (optionnel)",
    fieldSubject: "Sujet de votre demande",
    subjectAdvice: "Conseil choix bois de chauffage / bois compressé",
    subjectOrder: "Suivi ou modification de commande",
    subjectQuote: "Demande de devis multi-palettes",
    subjectDelivery: "Rendez-vous & accès livraison",
    subjectOther: "Autre demande",
    fieldMessage: "Votre message",
    placeholderMessage: "Indiquez la longueur souhaitée, votre code postal ou votre question...",
    submitBtn: "Envoyer le message",
    errName: "Veuillez saisir votre nom complet.",
    errEmail: "Veuillez saisir une adresse email valide.",
    errMessage: "Veuillez détailler votre message (10 caractères minimum).",
    sentTitle: "Message envoyé avec succès",
    sentDesc:
      "Merci pour votre message. Un conseiller Bois Premium vous répondra par email dans les plus brefs délais.",
    sendAnother: "Envoyer un autre message",
    toastSuccess: "Votre message a bien été envoyé !",
  },
  about: {
    seoTitle: "À propos — Bois Premium",
    seoDescription: "Découvrez Bois Premium : spécialiste du bois de chauffage séché au four et du bois compressé haute densité livré sur palette en Europe.",
    heroImageAlt: "Bûches de bois dur soigneusement empilées et séchées",
    eyebrow: "À propos de Bois Premium",
    title: "Un bois de chauffage exigeant, pensé pour la chaleur durable",
    subtitle: "Nous sélectionnons des feuillus durs français et des briquettes compressées haute performance pour offrir un allumage propre, une combustion régulière et un rendement calorifique optimal.",
    ctaFirewood: "Découvrir le bois de chauffage",
    ctaCompressed: "Voir le bois compressé",
    stat1Label: "Humidité bois bûches",
    stat2Label: "Humidité bois compressé",
    stat3Label: "Zones livrées en Europe",
    stat4Label: "Expédition des palettes",
    storyEyebrow: "Notre démarche",
    storyTitle: "De la coupe maîtrisée jusqu'à votre foyer",
    storyParagraph1: "Chez Bois Premium, chaque palette répond à un cahier des charges simple : proposer un combustible sec, dense et prêt à l'emploi dès la réception, sans mauvaise surprise sur le volume ou le taux d'humidité.",
    storyParagraph2: "Nos bûches de chêne, charme, hêtre et frêne sont séchées en séchoir technique sous les 20 % d'humidité, tandis que nos bûches et briquettes compressées valorisent des sciures 100 % naturelles sans colle ni additif.",
    commitment1: "Contrôle d'humidité et sélection de feuillus durs de catégorie G1",
    commitment2: "Palettes filmées, rangées avec soin et prêtes pour le déchargement",
    commitment3: "Suivi de commande transparent et livraison sur rendez-vous en France, Belgique, Allemagne et Suisse",
    storyImageAlt: "Préparation et alignement des palettes de bois de chauffage",
    pillarsEyebrow: "Nos engagements",
    pillarsTitle: "Pourquoi choisir Bois Premium ?",
    pillar1Title: "Séchage maîtrisé",
    pillar1Desc: "Des bûches séchées en étuve à moins de 20 % d'humidité pour un allumage rapide et moins d'encrassement.",
    pillar2Title: "Rendement élevé",
    pillar2Desc: "Essences denses et bois compressé à haut pouvoir calorifique pour prolonger la tenue des braises.",
    pillar3Title: "Logistique soignée",
    pillar3Desc: "Conditionnements adaptés (palettes, quarts de palette ou packs sur mesure) livrés avec prise de rendez-vous.",
    pillar4Title: "Accompagnement direct",
    pillar4Desc: "Une équipe joignable pour vous orienter selon votre poêle, insert, chaudière ou besoin saisonnier.",
    ctaGallery: "Voir la galerie",
    ctaContact: "Nous contacter",
  },
};

const de: TranslationDictionary = {
  seo: {
    homeTitle: "Bois Premium — Trockenes Brennholz & Holzbriketts | Gratis-Lieferung",
    homeDescription:
      "Bois Premium: kammergetrocknetes Brennholz (Eiche, Buche, Hainbuche) und hochverdichtete Holzbriketts & Pressholzbriketts. Kostenlose Palettenlieferung nach CH, DE, FR, BE, NO.",
    keywords:
      "Bois Premium, Brennholz, Holzbriketts, Pressholz, Kaminholz, trockenes Hartholz, Buche, Eiche, kostenlose Lieferung Deutschland Frankreich Belgien Norwegen",
  },
  nav: {
    catalog: "Katalog",
    firewood: "Brennholz",
    firewoodSubtitle: "Scheitholz 25 cm bis 1 m • Eiche, Buche, Hainbuche",
    compressedWood: "Holzbriketts",
    compressedSubtitle: "Tagbriketts, Komfort, 100 % Eiche & Nachtbriketts",
    trackOrder: "Sendungsverfolgung",
    faq: "FAQ",
    gallery: "Galerie",
    about: "Über uns",
    contact: "Kontakt",
    account: "Konto",
    cart: "Warenkorb",
    orderNow: "Bestellen",
    tagline: "Trockenes Holz • Gratis Versand",
    adminLink: "Händlerbereich (Admin)",
  },
  hero: {
    promoPill:
      "Dezember-Angebot • Bis zu -40 % & Gratis-Lieferung (CH, DE, FR, BE, NO) • Begrenzter Bestand",
    promoCorner: "Dezember · bis -40 %",
    title: "Die Wärme eines echten Eichenfeuers – ofenfertig geliefert.",
    subtitle:
      "Bereiten Sie den Winter rechtzeitig vor: kammergetrocknete Eiche, Buche, Hainbuche und Esche (≤ 18–20 % Restfeuchte) für sofortiges Anzünden und langanhaltende Glut. Kostenlose Lieferung nach Schweiz, Frankreich, Belgien, Deutschland und Norwegen in 3–5 Werktagen.",
    ctaPrimary: "Winterangebote sichern",
    ctaSecondary: "Top-Paletten entdecken",
    trustFreeDelivery: "Gratis-Lieferung: Schweiz, Deutschland, Frankreich, Belgien, Norwegen",
    trustDispatch: "Lieferung in 3–5 Werktagen",
    trustStock: "Dezember-Lagerbestand verfügbar",
    trustShortDelivery: "Gratis-Lieferung",
    trustShortDispatch: "Lieferung 3–5 Tage",
    trustShortStock: "Auf Lager",
    featuredTitle: "Unsere ofenfertigen Holzpaletten",
    featuredSubtitle:
      "Sauber eingewickelte Paletten mit kostenloser Lieferung nach Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
    humidityBadge: "Kontrollierte Feuchte < 18–20 %",
    mostPopularBadge: "Am beliebtesten",
  },
  catalog: {
    title: "Formate und Holzarten für jeden Ofen",
    subtitle:
      "Wählen Sie Ihre Kategorie: klassisches kammergetrocknetes Scheitholz (25 cm bis 1 m) oder hochverdichtete Holzbriketts.",
    allCategories: "Alle Kategorien",
    firewoodCategory: "Brennholz",
    compressedCategory: "Holzbriketts",
    compressedTitle: "Hochverdichtete Holzbriketts & Pressholz",
    compressedSubtitle:
      "Restfeuchte < 8–10 %, 100 % ohne Zusatzstoffe und hoher Heizwert: Premium-Tagbriketts, Komfort, 100 % Eichen-Briketts und Nachtbriketts.",
    firewoodTitle: "Ofenfertiges trockenes Brennholz",
    firewoodSubtitle:
      "Paletten aus Hartholz-Mischung (Eiche, Buche, Hainbuche, Esche) oder 100 % Buche, kostenlos geliefert in 4 Länder.",
    rangeAll: "Alle Sorten",
    rangeDayPremium: "Premium-Tagbriketts",
    rangeDayComfort: "Komfort-Briketts",
    rangeOakBriquette: "100 % Eichen-Briketts",
    rangeNight: "Nachtbriketts",
    allFormats: "Alle Formate",
    hardwoodMix: "Hartholz-Mischung",
    pureBeech: "100 % Buche getrocknet",
    searchPlaceholder: "Länge oder Sorte suchen (33cm, Buche, Briketts...)",
    allLengths: "Alle Scheitlängen",
    logsPrefix: "Scheite",
    reset: "Zurücksetzen",
    emptyTitle: "Keine passenden Produkte gefunden",
    emptyDesc:
      "Passen Sie Ihre Filter an oder setzen Sie die Suche zurück, um alle verfügbaren Paletten anzuzeigen.",
    showAll: "Gesamten Katalog anzeigen",
  },
  product: {
    freeDelivery: "Kostenlose Lieferung",
    outOfStock: "Derzeit vergriffen",
    humidity: "Restfeuchte",
    priceTtc: "Preis inkl. MwSt.",
    addToCart: "In den Warenkorb",
    added: "Hinzugefügt!",
    addedRedirecting: "Hinzugefügt! Weiterleitung...",
    details: "Details",
    stockLimited: "Begrenzter Winterbestand",
    stockAvailable: "Sofort versandfertig",
    palettesUnit: "Paletten",
    backToCatalog: "Zurück zum Katalog",
    notFoundTitle: "Produkt nicht gefunden",
    notFoundDesc: "Dieses Produkt existiert nicht oder ist nicht mehr verfügbar.",
    promoWinterBadge: "Winter-Angebot",
    promoDecemberTitle: "Dezember-Sonderaktion",
    saveLabel: "Sie sparen",
    limitedSeasonalStock: "Auf Lager — begrenzter Saisonbestand",
    dispatch48h: "Lieferung 3–5 Tage",
    customizerTitle: "Palette konfigurieren",
    customizerHint: "Preis wird automatisch nach verfügbaren Formaten aktualisiert",
    customizerEssence: "Holzart",
    customizerLength: "Scheitlänge",
    customizerVolume: "Volumen",
    customizerValidate: "Bestätigen",
    customizerCancel: "Abbrechen",
    deliveryLine:
      "Kostenlose Palettenlieferung (Schweiz, Frankreich, Belgien, Deutschland, Norwegen) in 3–5 Werktagen",
    stripeLine: "100 % sichere Zahlung nach Bestellprüfung",
    stockCountLine: "Verfügbarer Bestand",
    specsTitle: "Technische Daten",
    descriptionTitle: "Ausführliche Beschreibung",
    specEssence: "Holzart",
    specLength: "Länge",
    specSection: "Querschnitt / Durchmesser",
    specVolume: "Volumen / Inhalt",
    specWeight: "Ungefähres Gewicht",
    specHumidity: "Restfeuchte",
    specDrying: "Trocknung / Verfahren",
    specPci: "Heizwert (PCI)",
    specAsh: "Aschegehalt",
    specBurnDuration: "Brenndauer",
    specComposition: "Zusammensetzung",
    specAdditives: "Zusatzstoffe",
    specStorage: "Lagerungsempfehlung",
    specPalletDimensions: "Palettenmaße",
    specPalletCapacity: "Paletteninhalt",
    specPackageWeight: "Paketgewicht",
    specPackageDimensions: "Paketmaße",
    specPackageCapacity: "Paketinhalt",
    specPackageWrapping: "Verpackung",
    specQuality: "Qualität",
    specOrigin: "Herkunft",
    specConditioning: "Verpackung",
    specUsage: "Verwendung",
    conditioningLegend: "Verpackungseinheit",
    customPackTitle: "Individuelle Menge",
    customPackSubtitle: "Wählen Sie Ihre genaue Paketanzahl mit automatischer Preisberechnung",
    customPackCountLabel: "Gewünschte Anzahl",
    customPackBaseLabel: "Referenztarif",
    customPackUnitRate: "Entspricht ca.",
    customPackCappedNote: "Preis auf das günstigere höhere Paket begrenzt",
    startingFrom: "Ab",
    similarProductsTitle: "Ähnliche Produkte",
    similarProductsSubtitle: "Entdecken Sie weitere Produkte aus derselben Kategorie",
    ttcLabel: "inkl. MwSt.",
  },
  qualitySection: {
    eyebrow: "Qualität an erster Stelle",
    title: "Nur reines Hartholz, sonst nichts",
    subtitle:
      "Eiche, Buche, Hainbuche: die einzigen Holzarten, die langes Feuer, starke Glut und gleichmäßige Wärme garantieren.",
    items: [
      {
        name: "Eiche",
        badge: "Edles Referenzholz",
        desc: "Das Referenz-Brennholz. Langes, gleichmäßiges Brennen, schöne Glut und konstante Wärme.",
        footer: "Langes Feuer · Hohe Dichte",
      },
      {
        name: "Buche",
        badge: "Schnelle Wärme",
        desc: "Leicht zu entzünden mit lebendiger Flamme. Ideal zum schnellen Aufheizen.",
        footer: "Schnelles Anzünden · Klare Flamme",
      },
      {
        name: "Hainbuche",
        badge: "Maximale Dichte",
        desc: "Das dichteste unserer Harthölzer. Hält die Glut über viele Stunden.",
        footer: "Langanhaltende Glut · Hoher Heizwert",
      },
    ],
  },
  stepsSection: {
    eyebrow: "Einfach & mühelos",
    title: "Sie bestellen. Wir kümmern uns um den Rest.",
    items: [
      {
        num: "01",
        title: "Sie bestellen",
        desc: "In wenigen Klicks, 100 % sichere Zahlung.",
      },
      {
        num: "02",
        title: "Wir verpacken",
        desc: "Ihr trockenes Holz wird sorgfältig verpackt und in 3–5 Werktagen geliefert.",
      },
      {
        num: "03",
        title: "Wir versenden",
        desc: "Kostenlose Lieferung in Schweiz, Frankreich, Belgien, Deutschland und Norwegen mit Live-Tracking.",
      },
      {
        num: "04",
        title: "Sie genießen",
        desc: "Ofenfertiges Holz für ein sofortiges, wohliges Kaminfeuer.",
      },
    ],
  },
  reviewsSection: {
    eyebrow: "Kundenstimmen",
    title: "Sie heizen ihr Zuhause mit Bois Premium",
    subtitle:
      "Erfahrungen zu Trockengrad, Glutdauer und unserer kostenlosen Palettenlieferung.",
    prevLabel: "Vorherige Bewertung",
    nextLabel: "Nächste Bewertung",
  },
  assuranceSection: {
    badge: "100 % nachhaltig bewirtschaftete Wälder",
    title: "Edles Brennholz – vom Trockenofen bis in Ihren Kamin.",
    subtitle:
      "Jedes Holzscheit stammt aus nachhaltiger Forstwirtschaft, wird präzise gespalten und vor dem Palettenversand geprüft.",
    pillars: [
      {
        title: "Kontrollierte Trocknung (≤ 18–20 %)",
        desc: "Gezielte Kammertrocknung für lebhafte Flammen, saubere Ofenscheiben und minimale Rückstände.",
      },
      {
        title: "Hoher Heizwert",
        desc: "Dichte Harthölzer (Eiche, Buche, Hainbuche, Esche) mit ≥ 3,9 kWh/kg für langanhaltende Abendwärme.",
      },
      {
        title: "Sorgfältige Aufbereitung",
        desc: "Sauber gespalten und auf folierten Paletten kostenlos in 4 Länder geliefert.",
      },
      {
        title: "Persönlicher Support 6 Tage/Woche",
        desc: "Direkte Abstimmung des Liefertermins und Beratung zur optimalen Scheitlänge.",
      },
    ],
  },
  cart: {
    continueShopping: "Weiter einkaufen",
    title: "Ihr Warenkorb & Lieferadresse",
    emptyTitle: "Ihr Warenkorb ist leer",
    emptyDesc: "Fügen Sie eine Brennholz-Palette aus dem Katalog hinzu, um zu bestellen.",
    discoverCatalog: "Katalog entdecken",
    selectedItems: "Ausgewählte Artikel",
    perUnit: "/ Palette",
    perOptionUnit: "/ Einheit",
    subtotal: "Zwischensumme",
    deliveryLabel: "Lieferung",
    freeValue: "Kostenlos (0,00 CHF)",
    totalTtc: "Gesamtbetrag inkl. MwSt.",
    shippingTitle: "Lieferadresse",
    shippingSubtitle: "Geben Sie Ihre Daten ein, um die Bestellung abzuschließen.",
    noImmediatePaymentTitle: "Keine sofortige Online-Abbuchung:",
    noImmediatePaymentDesc:
      "Nach Bestätigung erhalten Sie eine Bestellübersicht per E-Mail und anschließend Ihren persönlichen Stripe-Zahlungslink.",
    fullName: "Vor- und Nachname",
    email: "E-Mail-Adresse",
    emailHint: "Für die Bestätigung und den Stripe-Link",
    phone: "Telefonnummer",
    phoneHint: "Zur Abstimmung des Liefertermins",
    country: "Lieferland (gratis: CH, FR, BE, DE, NO • andere: 19 CHF)",
    address: "Straße und Hausnummer",
    postalCode: "Postleitzahl",
    city: "Stadt",
    notes: "Lieferhinweise für den Fahrer (optional)",
    notesHint: "Z. B. Zufahrtsbreite, Tor, Wunschzeit...",
    submitOrder: "Bestellung absenden",
    confirmedTitle: "Vielen Dank für Ihre Bestellung",
    orderNumberLabel: "Bestellnummer:",
    confirmedSubtitle: "Ihre Bestellung wurde erfolgreich an unser Bois Premium Team übermittelt.",
    checkEmailPayment: "Prüfen Sie Ihr E-Mail-Postfach für die Zahlung",
    checkEmailPaymentHint:
      "Ihr Zahlungslink trifft per E-Mail ein (bitte auch den Spam-Ordner prüfen).",
    totalConfirmedLabel: "Gesamtbetrag inkl. MwSt.",
    shippingAddressLabel: "Lieferadresse",
    nextStepsTitle: "Wie geht es weiter?",
    nextStep1:
      "Unser Team prüft Ihre Bestellung und sendet Ihnen die Zahlungsinformationen per E-Mail.",
    nextStep2: "Nach Zahlungseingang wird Ihre Palette versandfertig gemacht.",
    nextStep3: "Kostenlose Lieferung in 3–5 Werktagen.",
    trackMyOrder: "Bestellung verfolgen",
    saveAccount: "Konto / Speichern",
    backHome: "Zurück zum Shop",
  },
  track: {
    headerTitle: "Sendungsverfolgung",
    title: "Bestellung verfolgen",
    subtitle:
      "Geben Sie Ihre Bestellnummer und die beim Kauf verwendete E-Mail-Adresse ein.",
    orderNumberLabel: "Bestellnummer",
    emailLabel: "E-Mail-Adresse",
    helperText:
      "Sie finden die Nummer in Ihrer Bestätigungs-E-Mail (beginnt mit « BP »). Formate wie « #BP... » werden automatisch erkannt.",
    attachedOrdersLabel: "Mit Ihrem Konto verknüpfte Bestellungen:",
    submitButton: "Bestellung verfolgen",
    notFoundTitle: "Keine Bestellung mit diesen Angaben gefunden.",
    notFoundDesc:
      "Bitte prüfen Sie, ob Bestellnummer und E-Mail-Adresse exakt übereinstimmen.",
    attachButton: "Mit Konto verknüpfen",
    helpText: "Fragen zur Lieferung? Antworten Sie einfach auf Ihre Bestätigungs-E-Mail.",
  },
  faq: {
    badge: "Häufige Fragen",
    title: "FAQ — Bois Premium",
    subtitle:
      "Antworten zu Holzqualität, kostenloser Lieferung (Frankreich, Belgien, Deutschland, Norwegen) und Zahlung per Stripe-Link.",
    ctaTitle: "Bereit zum Bestellen oder Sendung prüfen?",
    ctaSubtitle: "Direkt zum Brennholz-Katalog oder zur Sendungsverfolgung.",
    items: [
      {
        category: "Bestellung & Zahlung",
        question: "Warum erfolgt die Zahlung nicht sofort im Warenkorb?",
        answer:
          "Sie übermitteln zuerst Ihre Lieferdaten ohne Vorauszahlung. Unser Team prüft die Zufahrt und Verfügbarkeit und sendet Ihnen anschließend Ihren sicheren Stripe-Zahlungslink per E-Mail.",
      },
      {
        category: "Bestellung & Zahlung",
        question: "Wie kann ich meine Bestellung verfolgen?",
        answer:
          "Klicken Sie oben im Menü auf « Sendungsverfolgung » und geben Sie Ihre BP-Bestellnummer sowie Ihre E-Mail-Adresse ein.",
      },
      {
        category: "Lieferung",
        question: "In welche Länder liefern Sie kostenlos?",
        answer:
          "Die Lieferung per Palette ist zu 100 % kostenlos (0,00 CHF) in Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
      },
      {
        category: "Lieferung",
        question: "Wie wird die Palette abgeladen?",
        answer:
          "Die Lieferung erfolgt mit Ladebordwand und Hubwagen bis möglichst nah an Ihre Garage oder Einfahrt auf festem, ebenem Untergrund.",
      },
      {
        category: "Holzqualität",
        question: "Ist das Holz sofort brennfertig?",
        answer:
          "Ja, alle Hartholz-Paletten haben ≤ 20 % Feuchtigkeit (kammergetrocknete Buche ≤ 18 %).",
      },
      {
        category: "Holzqualität",
        question: "Welche Scheitlänge passt zu meinem Ofen?",
        answer:
          "25–30 cm für kompakte Öfen, 33–40 cm für Standardöfen und Kamineinsätze, 45–50 cm für große Kamine und 1 m für Holzvergaser.",
      },
    ],
  },
  gallery: {
    badge: "55 echte Fotos",
    title: "Bois Premium Galerie",
    subtitle:
      "Einblicke in unsere Forstarbeit, Palettenvorbereitung und kostenlose Lieferungen in Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
    orderCta: "Palette bestellen",
  },
  cookies: {
    title: "Datenschutz & Cookies",
    desc: "Wir verwenden notwendige Cookies (Warenkorb, Sendungsverfolgung) sowie das Meta-Pixel zur Messung unserer Werbung und für passende Anzeigen. Dabei werden Nutzungsdaten an Meta, auch ins Ausland, übermittelt. Sie können dies jederzeit ablehnen.",
    learnMore: "Mehr erfahren",
    customize: "Anpassen",
    essentialOnly: "Nur notwendige",
    acceptAll: "Alle akzeptieren",
    modalTitle: "Cookie-Einstellungen",
    necessaryTitle: "Technisch notwendige Cookies",
    alwaysActive: "Immer aktiv",
    necessaryDesc: "Erforderlich für Warenkorb, Einwilligung und optionales Kundenkonto.",
    prefsTitle: "Komfort- & Sprachcookies",
    prefsDesc: "Speichern Ihre gewählte Sprache (FR/DE/NO) und Suchfilter.",
    analyticsTitle: "Anonyme Reichweitenmessung",
    analyticsDesc: "Hilft uns, die mobile Geschwindigkeit weiter zu verbessern.",
    marketingTitle: "Werbung (Meta-Pixel)",
    marketingDesc:
      "Misst unsere Werbung und zeigt Ihnen passende Anzeigen. Nutzungsdaten werden an Meta, auch ins Ausland, übermittelt.",
    refuseOptional: "Optionale ablehnen",
    saveChoices: "Auswahl speichern",
  },
  footer: {
    description:
      "Kammergetrocknetes Brennholz auf folierten Paletten – kostenlose Lieferung nach Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
    navTitle: "Navigation",
    legalTitle: "Rechtliches",
    contactTitle: "Kontakt & Bestellungen",
    manageCookies: "Cookies verwalten",
    copyright: "Bois Premium — Alle Rechte vorbehalten.",
    deliveryFooterNote: "Kostenlose Lieferung nach Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
  },
  contact: {
    seoTitle: "Kontakt & Brennholz-Beratung",
    seoDescription:
      "Kontaktieren Sie Bois Premium für Fragen zu Brennholzpaletten, Holzbriketts, kostenloser Lieferung und Bestellstatus.",
    eyebrow: "Kundenservice & Holzberatung",
    title: "Kontaktieren Sie Bois Premium",
    subtitle:
      "Fragen zu unseren Holzarten, zur Wahl zwischen Scheitholz und Holzbriketts oder zu Ihrer kostenlosen Lieferung? Unser Team antwortet Ihnen schnell.",
    infoTitle: "Unsere Kontaktdaten",
    infoSubtitle: "Spezialisierte Berater für Brennholz und Holzbriketts",
    phoneLabel: "Telefon",
    phoneHours: "Mo – Fr: 08:30 – 18:30 • Sa: 09:00 – 13:00",
    emailLabel: "E-Mail Bestellungen & Service",
    emailDelay: "Durchschnittliche Antwort innerhalb von 24 Werkstunden",
    addressLabel: "Logistikzentrum",
    deliveryZoneLabel: "Liefergebiete (Gratis Versand)",
    deliveryZoneValue:
      "Schweiz, Frankreich, Belgien, Deutschland und Norwegen — kostenlose Terminlieferung in 3–5 Werktagen.",
    scheduleLabel: "Vorbereitung & Versand",
    scheduleValue: "Montag bis Samstag, wettergeschützt auf Paletten verpackt.",
    quickLinksTitle: "Schnellzugriff",
    quickTrack: "Meine Bestellung verfolgen",
    quickFaq: "Häufige Fragen (FAQ)",
    formTitle: "Nachricht senden",
    formSubtitle: "Geben Sie Ihr Anliegen oder Ihre Bestellnummer für eine schnelle Bearbeitung an.",
    fieldName: "Vollständiger Name",
    placeholderName: "Max Mustermann",
    fieldEmail: "E-Mail-Adresse",
    fieldPhone: "Telefon (optional)",
    fieldOrderNumber: "Bestellnummer (optional)",
    fieldSubject: "Betreff Ihrer Anfrage",
    subjectAdvice: "Beratung Brennholz / Holzbriketts",
    subjectOrder: "Bestellstatus oder Änderung",
    subjectQuote: "Angebot für mehrere Paletten",
    subjectDelivery: "Liefertermin & Zufahrt",
    subjectOther: "Sonstiges Anliegen",
    fieldMessage: "Ihre Nachricht",
    placeholderMessage: "Nennen Sie die gewünschte Scheitlänge, Ihre PLZ oder Ihre Frage...",
    submitBtn: "Nachricht senden",
    errName: "Bitte geben Sie Ihren vollständigen Namen an.",
    errEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    errMessage: "Bitte beschreiben Sie Ihr Anliegen (mind. 10 Zeichen).",
    sentTitle: "Nachricht erfolgreich gesendet",
    sentDesc:
      "Vielen Dank für Ihre Nachricht. Ein Berater von Bois Premium wird Ihnen schnellstmöglich per E-Mail antworten.",
    sendAnother: "Weitere Nachricht senden",
    toastSuccess: "Ihre Nachricht wurde gesendet!",
  },
  about: {
    seoTitle: "Über uns — Bois Premium",
    seoDescription: "Entdecken Sie Bois Premium: Spezialist für kammergetrocknetes Brennholz und hochverdichtete Holzbriketts mit Palettenlieferung.",
    heroImageAlt: "Sorgfältig gestapelte und getrocknete Hartholzscheite",
    eyebrow: "Über Bois Premium",
    title: "Hochwertiges Brennholz für langanhaltende, saubere Wärme",
    subtitle: "Wir wählen dichte Harthölzer und leistungsstarke Pressholzbriketts für schnelles Entzünden, gleichmäßigen Abbrand und hohen Heizwert.",
    ctaFirewood: "Brennholz entdecken",
    ctaCompressed: "Pressholz ansehen",
    stat1Label: "Restfeuchte Scheitholz",
    stat2Label: "Restfeuchte Pressholz",
    stat3Label: "Lieferländer in Europa",
    stat4Label: "Palettenversand",
    storyEyebrow: "Unser Anspruch",
    storyTitle: "Vom sorgfältigen Einschnitt bis zu Ihrem Kamin",
    storyParagraph1: "Bei Bois Premium folgt jede Palette einem klaren Standard: trockener, dichter und sofort einsatzbereiter Brennstoff ohne Überraschungen bei Volumen oder Holzfeuchte.",
    storyParagraph2: "Unsere Scheite aus Eiche, Hainbuche, Buche und Esche werden technisch auf unter 20 % Restfeuchte getrocknet, während unsere Pressholzprodukte aus 100 % natürlichen Sägespänen ohne Bindemittel entstehen.",
    commitment1: "Feuchtigkeitskontrolle und Auswahl dichter Harthölzer der Klasse G1",
    commitment2: "Sauber gestapelte, sicher verpackte Paletten für eine reibungslose Entladung",
    commitment3: "Transparente Sendungsverfolgung und Terminlieferung in Frankreich, Belgien, Deutschland und der Schweiz",
    storyImageAlt: "Vorbereitung und Ausrichtung der Brennholzpaletten",
    pillarsEyebrow: "Unsere Qualitätsprinzipien",
    pillarsTitle: "Warum Bois Premium wählen?",
    pillar1Title: "Kontrollierte Trocknung",
    pillar1Desc: "Kammergetrocknetes Holz unter 20 % Restfeuchte für einfaches Anfeuern und weniger Ruß.",
    pillar2Title: "Hoher Heizwert",
    pillar2Desc: "Dichte Holzarten und verdichtete Briketts für langanhaltende Glut und konstante Wärme.",
    pillar3Title: "Zuverlässige Logistik",
    pillar3Desc: "Flexible Mengen (Paletten, Viertelpaletten oder individuelle Packanzahl) mit Terminabsprache.",
    pillar4Title: "Persönliche Beratung",
    pillar4Desc: "Direkte Unterstützung passend zu Ihrem Ofen, Kamineinsatz oder Heizbedarf.",
    ctaGallery: "Zur Galerie",
    ctaContact: "Kontakt aufnehmen",
  },
};

const nb: TranslationDictionary = {
  seo: {
    homeTitle: "Bois Premium — Tørr ved & Komprimert ved | Gratis levering CH, NO, FR, BE, DE",
    homeDescription:
      "Bois Premium: ovnstørket ved (eik, bøk, agnbøk) og høyeffektive komprimerte vedkubber og briketter. Gratis levering på pall i Sveits, Norge, Frankrike, Belgia og Tyskland.",
    keywords:
      "Bois Premium, ved, tørr ved, komprimert ved, briketter, eikeved, bøk ved, gratis levering Norge Frankrike Belgia Tyskland",
  },
  nav: {
    catalog: "Katalog",
    firewood: "Ved & Brensel",
    firewoodSubtitle: "Kløyvd ved 25 cm til 1 m • Eik, bøk, agnbøk",
    compressedWood: "Komprimert ved",
    compressedSubtitle: "Dagved, komfort, 100 % eik & nattkubber",
    trackOrder: "Spor bestilling",
    faq: "FAQ",
    gallery: "Galleri",
    about: "Om oss",
    contact: "Kontakt",
    account: "Konto",
    cart: "Handlekurv",
    orderNow: "Bestill",
    tagline: "Tørr ved • Gratis levering",
    adminLink: "Adminpanel",
  },
  hero: {
    promoPill:
      "Desembertilbud • Opptil -40 % & Gratis levering (CH, NO, FR, BE, DE) • Begrenset lager",
    promoCorner: "Desember · opptil -40 %",
    title: "Varmen fra ekte eikeved – levert klar til å brennes.",
    subtitle:
      "Gjør deg klar for vinteren: ovnstørket ved av eik, bøk, agnbøk og ask (≤ 18–20 % fuktighet) for umiddelbar tenning og langvarig glør. Gratis levering i Sveits, Frankrike, Belgia, Tyskland og Norge på 3–5 virkedager.",
    ctaPrimary: "Se vintertilbudene",
    ctaSecondary: "Utforsk våre favorittpaller",
    trustFreeDelivery: "Gratis levering: Sveits, Norge, Frankrike, Belgia, Tyskland",
    trustDispatch: "Levering på 3–5 virkedager",
    trustStock: "Desemberlager tilgjengelig nå",
    trustShortDelivery: "Gratis levering",
    trustShortDispatch: "Levering 3–5 dager",
    trustShortStock: "På lager",
    featuredTitle: "Våre paller klare til fyring",
    featuredSubtitle:
      "Rene, plastpakkede paller med gratis levering i Sveits, Frankrike, Belgia, Tyskland og Norge.",
    humidityBadge: "Kontrollert fuktighet < 18–20 %",
    mostPopularBadge: "Mest populær",
  },
  catalog: {
    title: "Lengder og tresorter for alle ovner",
    subtitle:
      "Velg kategori: tradisjonell ovnstørket ved (25 cm til 1 m) eller høyeffektive komprimerte vedkubber og briketter.",
    allCategories: "Alle kategorier",
    firewoodCategory: "Ved & Brensel",
    compressedCategory: "Komprimert ved",
    compressedTitle: "Høyeffektiv komprimert ved & briketter",
    compressedSubtitle:
      "Fuktighet < 8–10 %, 100 % uten tilsetningsstoffer og høy brennverdi: premium dagved, komfort, 100 % eikebriketter og nattkubber.",
    firewoodTitle: "Ovnstørket ved klar til fyring",
    firewoodSubtitle:
      "Paller med hardt løvtre (eik, agnbøk, bøk, ask) eller 100 % ovnstørket bøk med gratis levering til 4 land.",
    rangeAll: "Alle typer",
    rangeDayPremium: "Premium dagved",
    rangeDayComfort: "Komfort-ved",
    rangeOakBriquette: "100 % Eikebriketter",
    rangeNight: "Nattkubber",
    allFormats: "Alle formater",
    hardwoodMix: "Blandet løvtre",
    pureBeech: "100 % Tørket bøk",
    searchPlaceholder: "Søk etter lengde eller type (33cm, bøk, brikett...)",
    allLengths: "Alle vedlengder",
    logsPrefix: "Ved",
    reset: "Nullstill",
    emptyTitle: "Ingen produkter samsvarer med søket",
    emptyDesc: "Endre filtrene eller nullstill søket for å vise alle tilgjengelige paller.",
    showAll: "Vis hele katalogen",
  },
  product: {
    freeDelivery: "Gratis levering",
    outOfStock: "Midlertidig utsolgt",
    humidity: "Fuktighet",
    priceTtc: "Pris inkl. mva",
    addToCart: "Legg i handlekurv",
    added: "Lagt til!",
    addedRedirecting: "Lagt til! Går til kurv...",
    details: "Detaljer",
    stockLimited: "Begrenset vinterlager",
    stockAvailable: "På lager for rask levering",
    palettesUnit: "paller",
    backToCatalog: "Tilbake til katalogen",
    notFoundTitle: "Produktet ble ikke funnet",
    notFoundDesc: "Dette produktet finnes ikke eller er ikke lenger til salgs.",
    promoWinterBadge: "Vintertilbud",
    promoDecemberTitle: "Desemberkampanje",
    saveLabel: "Du sparer",
    limitedSeasonalStock: "På lager — begrenset sesonglager",
    dispatch48h: "Levering 3–5 dager",
    customizerTitle: "Tilpass pallen din",
    customizerHint: "Prisen oppdateres automatisk etter tilgjengelige formater",
    customizerEssence: "Tresort",
    customizerLength: "Vedlengde",
    customizerVolume: "Volum",
    customizerValidate: "Bekreft",
    customizerCancel: "Avbryt",
    deliveryLine:
      "Gratis pallelevering (Sveits, Frankrike, Belgia, Tyskland, Norge) på 3–5 virkedager",
    stripeLine: "100 % trygg betaling etter bestillingsbekreftelse",
    stockCountLine: "Tilgjengelig lager",
    specsTitle: "Tekniske spesifikasjoner",
    descriptionTitle: "Full beskrivelse",
    specEssence: "Tresort",
    specLength: "Lengde",
    specSection: "Snitt / Diameter",
    specVolume: "Volum / Innhold",
    specWeight: "Omtrentlig vekt",
    specHumidity: "Fuktighetsnivå",
    specDrying: "Tørking / Prosess",
    specPci: "Brennverdi (PCI)",
    specAsh: "Askeinnhold",
    specBurnDuration: "Brennetid",
    specComposition: "Sammensetning",
    specAdditives: "Tilsetningsstoffer",
    specStorage: "Anbefalt oppbevaring",
    specPalletDimensions: "Pallestørrelse",
    specPalletCapacity: "Palleinnhold",
    specPackageWeight: "Vekt per pakke",
    specPackageDimensions: "Pakkemål",
    specPackageCapacity: "Pakkeinnhold",
    specPackageWrapping: "Emballasje",
    specQuality: "Kvalitet",
    specOrigin: "Opprinnelse",
    specConditioning: "Emballasje",
    specUsage: "Bruk",
    conditioningLegend: "Emballasje / Pakkevalg",
    customPackTitle: "Egendefinert antall",
    customPackSubtitle: "Velg ønsket antall pakker med automatisk prisberegning",
    customPackCountLabel: "Ønsket antall",
    customPackBaseLabel: "Referansepris",
    customPackUnitRate: "Tilsvarende ca.",
    customPackCappedNote: "Pris begrenset til gunstigere neste pakkenivå",
    startingFrom: "Fra",
    similarProductsTitle: "Lignende produkter",
    similarProductsSubtitle: "Se flere produkter i samme kategori",
    ttcLabel: "inkl. mva",
  },
  qualitySection: {
    eyebrow: "Kvalitet først",
    title: "Kun hardt løvtre, ingenting annet",
    subtitle:
      "Eik, bøk, agnbøk: tresortene som garanterer lang brenntid, gode glør og jevn varme hele vinteren.",
    items: [
      {
        name: "Eik",
        badge: "Klassisk favoritt",
        desc: "Referansen innen ved. Lang og jevn forbrenning, flotte glør og stabil varme.",
        footer: "Lang brenntid · Høy tetthet",
      },
      {
        name: "Bøk",
        badge: "Rask varme",
        desc: "Lett å tenne med livlig flamme. Perfekt for å få opp varmen raskt.",
        footer: "Rask opptenning · Klar flamme",
      },
      {
        name: "Agnbøk",
        badge: "Maksimal tetthet",
        desc: "Vårt tetteste løvtre. Holder glørne varme i timevis.",
        footer: "Varige glør · Høy brennverdi",
      },
    ],
  },
  stepsSection: {
    eyebrow: "Enkelt & uanstrengt",
    title: "Du bestiller. Vi ordner resten.",
    items: [
      {
        num: "01",
        title: "Du bestiller",
        desc: "Med noen få klikk, 100 % trygg betaling.",
      },
      {
        num: "02",
        title: "Vi klargjør",
        desc: "Din tørre ved pakkes nøye inn på pall og leveres på 3–5 virkedager.",
      },
      {
        num: "03",
        title: "Vi sender",
        desc: "Gratis levering i Sveits, Norge, Frankrike, Belgia og Tyskland med sporing i sanntid.",
      },
      {
        num: "04",
        title: "Du nyter varmen",
        desc: "Ved som er klar til fyring – fyr opp med en gang.",
      },
    ],
  },
  reviewsSection: {
    eyebrow: "Kundeanmeldelser",
    title: "De varmer hjemmet med Bois Premium",
    subtitle:
      "Les erfaringer om tørr ved, glør og vår gratis pallelevering.",
    prevLabel: "Forrige anmeldelse",
    nextLabel: "Neste anmeldelse",
  },
  assuranceSection: {
    badge: "100 % bærekraftig skogbruk",
    title: "Kvalitetsved – fra tørkeovn til din peis.",
    subtitle:
      "Hver kubbe kommer fra bærekraftig skogbruk, kløyves presist og kontrolleres før levering.",
    pillars: [
      {
        title: "Kontrollert tørking (≤ 18–20 %)",
        desc: "Ovnstørking som gir rene flammer, minimal røyk og rent peisglass.",
      },
      {
        title: "Høy brennverdi",
        desc: "Tett løvtre (eik, bøk, agnbøk, ask) med ≥ 3,9 kWh/kg for god varme hele kvelden.",
      },
      {
        title: "Skånsom klargjøring",
        desc: "Ferdig pakket på pall og levert gratis i 4 land.",
      },
      {
        title: "Rask kundeservice 6 dager/uke",
        desc: "Personlig oppfølging for leveringstidspunkt og råd om vedlengde.",
      },
    ],
  },
  cart: {
    continueShopping: "Fortsett å handle",
    title: "Handlekurv & leveringsadresse",
    emptyTitle: "Handlekurven din er tom",
    emptyDesc: "Legg til en pall med ved fra katalogen for å bestille.",
    discoverCatalog: "Se katalogen",
    selectedItems: "Valgte produkter",
    perUnit: "/ pall",
    perOptionUnit: "/ enhet",
    subtotal: "Delsum produkter",
    deliveryLabel: "Levering",
    freeValue: "Gratis (0,00 CHF)",
    totalTtc: "Totalt inkl. mva",
    shippingTitle: "Leveringsopplysninger",
    shippingSubtitle: "Fyll ut kontakt- og adresseinformasjon for å sende bestillingen.",
    noImmediatePaymentTitle: "Ingen umiddelbar kortbelastning:",
    noImmediatePaymentDesc:
      "Etter bekreftelse mottar du en oppsummering på e-post, og deretter sender teamet vårt deg en sikker Stripe-betalingslenke.",
    fullName: "Fullt navn",
    email: "E-postadresse",
    emailHint: "For ordrebekreftelse og Stripe-lenke",
    phone: "Telefonnummer",
    phoneHint: "For å avtale leveringstidspunkt",
    country: "Leveringsland (gratis: CH, FR, BE, DE, NO • andre: 19 CHF)",
    address: "Gateadresse",
    postalCode: "Postnummer",
    city: "Poststed / By",
    notes: "Leveringsinstruksjoner (valgfritt)",
    notesHint: "F.eks. bredde på innkjørsel, portkode...",
    submitOrder: "Bekreft bestilling",
    confirmedTitle: "Takk for bestillingen",
    orderNumberLabel: "Ordrenummer:",
    confirmedSubtitle: "Bestillingen din er nå sendt til vårt Bois Premium-team.",
    checkEmailPayment: "Sjekk innboksen din for betaling",
    checkEmailPaymentHint:
      "Betalingslenken sendes på e-post (sjekk gjerne søppelpost også).",
    totalConfirmedLabel: "Totalt beløp inkl. mva",
    shippingAddressLabel: "Leveringsadresse",
    nextStepsTitle: "Hva skjer nå?",
    nextStep1:
      "Teamet vårt kontrollerer bestillingen og sender deg betalingsinformasjonen på e-post.",
    nextStep2: "Så snart betalingen er registrert, pakkes pallen for utsending.",
    nextStep3: "Gratis levering på 3–5 virkedager.",
    trackMyOrder: "Spor bestillingen",
    saveAccount: "Min konto / Lagre",
    backHome: "Tilbake til butikken",
  },
  track: {
    headerTitle: "Spor min bestilling",
    title: "Spor din bestilling",
    subtitle: "Skriv inn ordrenummeret og e-postadressen som ble brukt ved kjøpet.",
    orderNumberLabel: "Ordrenummer",
    emailLabel: "E-postadresse",
    helperText:
      "Du finner nummeret i bekreftelses-e-posten (begynner med « BP »). Formater som « #BP... » gjenkjennes automatisk.",
    attachedOrdersLabel: "Bestillinger knyttet til kontoen din:",
    submitButton: "Spor bestilling",
    notFoundTitle: "Fant ingen bestilling med disse opplysningene.",
    notFoundDesc:
      "Kontroller at ordrenummer og e-postadresse stemmer nøyaktig med det du oppga.",
    attachButton: "Knytt til konto",
    helpText: "Spørsmål om leveringen? Svar direkte på bekreftelses-e-posten din.",
  },
  faq: {
    badge: "Ofte stilte spørsmål",
    title: "Spørsmål og svar — Bois Premium",
    subtitle:
      "Alt du trenger å vite om tørr ved, gratis levering (Sveits, Norge, Frankrike, Belgia, Tyskland) og Stripe-betaling.",
    ctaTitle: "Klar til å bestille eller sjekke sendingen?",
    ctaSubtitle: "Gå direkte til vedkatalogen eller ordresporing.",
    items: [
      {
        category: "Bestilling & Betaling",
        question: "Hvorfor betaler man ikke direkte i handlekurven?",
        answer:
          "Du sender inn leveringsinformasjon uten forskuddsbetaling. Teamet vårt kontrollerer tilgjengelighet og tilkomst, og sender deretter en sikker Stripe-lenke på e-post.",
      },
      {
        category: "Bestilling & Betaling",
        question: "Hvordan sporer jeg bestillingen min?",
        answer:
          "Klikk på « Spor bestilling » i menyen og skriv inn BP-ordrenummeret samt e-postadressen din.",
      },
      {
        category: "Levering",
        question: "Hvilke land har gratis levering?",
        answer:
          "Levering på pall er 100 % gratis (0,00 CHF) i Sveits, Frankrike, Belgia, Tyskland og Norge.",
      },
      {
        category: "Levering",
        question: "Hvordan leveres pallen hjem til meg?",
        answer:
          "Pallen leveres med bakløfter og jekketralle så nærme garasje eller innkjørsel som mulig på fast, plant underlag.",
      },
      {
        category: "Vedkvalitet",
        question: "Er veden tørr og klar til å brennes med en gang?",
        answer:
          "Ja. Blandet løvtre har ≤ 20 % fuktighet, og ovnstørket bøk har ≤ 18 %.",
      },
      {
        category: "Vedkvalitet",
        question: "Hvilken lengde bør jeg velge?",
        answer:
          "25–30 cm for små ovner, 33–40 cm for de fleste vedovner og peisinnsatser, 45–50 cm for store peiser, og 1 m for vedkjeler.",
      },
    ],
  },
  gallery: {
    badge: "55 ekte bilder",
    title: "Bois Premium Galleri",
    subtitle:
      "Se bilder fra skogsdrift, pakking av paller og gratis levering i Sveits, Norge, Frankrike, Belgia og Tyskland.",
    orderCta: "Bestill en pall",
  },
  cookies: {
    title: "Personvern & Informasjonskapsler",
    desc: "Vi bruker nødvendige informasjonskapsler (handlekurv, ordresporing) og Meta-piksel for å måle annonser og vise relevante tilbud. Navigasjonsdata overføres til Meta, også til utlandet. Du kan avslå når som helst.",
    learnMore: "Les mer",
    customize: "Tilpass",
    essentialOnly: "Kun nødvendige",
    acceptAll: "Godta alle",
    modalTitle: "Innstillinger for informasjonskapsler",
    necessaryTitle: "Strengt nødvendige kapsler",
    alwaysActive: "Alltid aktiv",
    necessaryDesc: "Kreves for handlekurv, samtykke og valgfri kundekonto.",
    prefsTitle: "Preferanse- og språkkapsler",
    prefsDesc: "Husker valgt språk (FR/DE/NO) og filtre.",
    analyticsTitle: "Anonym statistikk",
    analyticsDesc: "Hjelper oss å forbedre hastigheten på mobil.",
    marketingTitle: "Markedsføring (Meta-piksel)",
    marketingDesc:
      "Måler annonseeffekt og viser relevante tilbud. Navigasjonsdata overføres til Meta, også til utlandet.",
    refuseOptional: "Avslå valgfrie",
    saveChoices: "Lagre valg",
  },
  footer: {
    description:
      "Ovnstørket kvalitetsved på pall – gratis levering i Sveits, Norge, Frankrike, Belgia og Tyskland.",
    navTitle: "Navigasjon",
    legalTitle: "Juridisk informasjon",
    contactTitle: "Kontakt & Bestillinger",
    manageCookies: "Administrer cookies",
    copyright: "Bois Premium — Alle rettigheter forbeholdt.",
    deliveryFooterNote: "Gratis levering i Sveits, Norge, Frankrike, Belgia og Tyskland.",
  },
  contact: {
    seoTitle: "Kontakt & Vedsupport",
    seoDescription:
      "Kontakt Bois Premium for spørsmål om vedpaller, komprimert ved, gratis levering og ordresporing.",
    eyebrow: "Kundeservice & Rådgivning",
    title: "Kontakt Bois Premium",
    subtitle:
      "Spørsmål om tresorter, valg mellom kløyvd ved og briketter, eller gratis levering? Vårt team hjelper deg raskt.",
    infoTitle: "Kontaktinformasjon",
    infoSubtitle: "Rådgivere spesialisert på ovnstørket ved og briketter",
    phoneLabel: "Telefon",
    phoneHours: "Man – Fre: 08:30 – 18:30 • Lør: 09:00 – 13:00",
    emailLabel: "E-post bestillinger & support",
    emailDelay: "Gjennomsnittlig svartid innen 24 virketimer",
    addressLabel: "Logistikksenter",
    deliveryZoneLabel: "Leveringsområder (Gratis frakt)",
    deliveryZoneValue:
      "Sveits, Frankrike, Belgia, Tyskland og Norge — gratis levering etter avtale på 3–5 virkedager.",
    scheduleLabel: "Klargjøring & utsending",
    scheduleValue: "Mandag til lørdag, pakket på pall og beskyttet mot fuktighet.",
    quickLinksTitle: "Hurtiglenker",
    quickTrack: "Spor min bestilling",
    quickFaq: "Se ofte stilte spørsmål (FAQ)",
    formTitle: "Send en melding",
    formSubtitle: "Oppgi hva saken gjelder eller ordrenummeret ditt for rask oppfølging.",
    fieldName: "Fullt navn",
    placeholderName: "Ola Nordmann",
    fieldEmail: "E-postadresse",
    fieldPhone: "Telefon (valgfritt)",
    fieldOrderNumber: "Ordrenummer (valgfritt)",
    fieldSubject: "Emne for henvendelsen",
    subjectAdvice: "Råd om ved eller briketter",
    subjectOrder: "Ordresporing eller endring",
    subjectQuote: "Tilbud på flere paller",
    subjectDelivery: "Leveringsavtale og adkomst",
    subjectOther: "Annen henvendelse",
    fieldMessage: "Din melding",
    placeholderMessage: "Oppgi ønsket lengde, postnummer eller spørsmålet ditt...",
    submitBtn: "Send melding",
    errName: "Vennligst oppgi fullt navn.",
    errEmail: "Vennligst oppgi en gyldig e-postadresse.",
    errMessage: "Vennligst skriv en melding på minst 10 tegn.",
    sentTitle: "Melding sendt",
    sentDesc:
      "Takk for henvendelsen. En rådgiver fra Bois Premium svarer deg på e-post så snart som mulig.",
    sendAnother: "Send en ny melding",
    toastSuccess: "Meldingen din er sendt!",
  },
  about: {
    seoTitle: "Om oss — Bois Premium",
    seoDescription: "Bli kjent med Bois Premium: spesialist på ovnstørket ved og høytettede briketter levert på pall.",
    heroImageAlt: "Nøye stablede og tørkede vedkubber av løvtre",
    eyebrow: "Om Bois Premium",
    title: "Kvalitetsved utviklet for varig og ren varme",
    subtitle: "Vi velger ut tette løvtreslag og effektive komprimerte briketter for enkel opptenning, jevn forbrenning og høy varmeeffekt.",
    ctaFirewood: "Se vedutvalget",
    ctaCompressed: "Se komprimert ved",
    stat1Label: "Fuktighet i vedkubber",
    stat2Label: "Fuktighet i komprimert ved",
    stat3Label: "Leveringsområder",
    stat4Label: "Utsending av paller",
    storyEyebrow: "Vår tilnærming",
    storyTitle: "Fra kontrollert utvalg til din peis",
    storyParagraph1: "Hos Bois Premium oppfyller hver pall et tydelig krav: tørt, tett og bruksklart brensel ved levering, uten overraskelser på volum eller fuktighet.",
    storyParagraph2: "Våre kubber av eik, agnbøk, bøk og ask tørkes teknisk til under 20 % fuktighet, mens våre komprimerte vedkubber og briketter lages av 100 % naturlig sagflis uten lim eller tilsetningsstoffer.",
    commitment1: "Fuktighetskontroll og utvalg av tette løvtreslag i klasse G1",
    commitment2: "Stramt stablede og innpakkede paller klare for enkel lossing",
    commitment3: "Oversiktlig ordresporing og avtalt levering",
    storyImageAlt: "Klargjøring og stabling av vedpaller",
    pillarsEyebrow: "Våre løfter",
    pillarsTitle: "Hvorfor velge Bois Premium?",
    pillar1Title: "Kontrollert tørking",
    pillar1Desc: "Ovnstørket ved under 20 % fuktighet gir rask opptenning og mindre sot.",
    pillar2Title: "Høy brennverdi",
    pillar2Desc: "Tette treslag og komprimerte briketter gir lang glødetid og jevn varme.",
    pillar3Title: "Ryddig levering",
    pillar3Desc: "Tilpassede mengder (paller, kvartpaller eller valgfritt antall pakker) levert etter avtale.",
    pillar4Title: "Direkte oppfølging",
    pillar4Desc: "Hjelp til å velge riktig brensel for din ovn, peisinnsats eller fyringsbehov.",
    ctaGallery: "Se galleriet",
    ctaContact: "Kontakt oss",
  },
};

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  fr,
  de,
  nb,
};
