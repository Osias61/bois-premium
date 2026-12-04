export type LegalDocSlug =
  | "mentions-legales"
  | "cgv"
  | "cgu"
  | "politique-confidentialite"
  | "politique-retour"
  | "politique-cookies";

export interface LegalSection {
  title: string;
  paragraphs: string[];
}

export interface LegalDocument {
  slug: LegalDocSlug;
  title: string;
  shortLabel: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSection[];
}

/**
 * Informations de votre entreprise — modifiez ces valeurs dès que vous êtes prêt
 * pour mettre à jour automatiquement toutes vos pages légales.
 */
export const LEGAL_ENTITY = {
  brandName: "Bois Premium",
  companyName: "[À compléter : Raison sociale / Nom de votre entreprise]",
  legalForm: "[À compléter : Forme juridique, ex. SAS / Micro-entreprise]",
  siret: "[À compléter : Numéro SIRET]",
  vatNumber: "[À compléter : Numéro de TVA intracommunautaire, ou mention TVA non applicable]",
  address: "[À compléter : Adresse complète du siège social]",
  director: "[À compléter : Nom et prénom du responsable de publication]",
  email: "commandes@bois-premium.fr",
  phone: "[À compléter : Numéro de téléphone client]",
  siteUrl: "https://bois-premium.vercel.app",
};

export const LEGAL_DOCUMENTS: Record<LegalDocSlug, LegalDocument> = {
  "mentions-legales": {
    slug: "mentions-legales",
    title: "Mentions légales",
    shortLabel: "Mentions légales",
    subtitle: "Informations obligatoires relatives à l'éditeur et à l'hébergeur du site Bois Premium.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Éditeur du site",
        paragraphs: [
          `Le site ${LEGAL_ENTITY.brandName} (${LEGAL_ENTITY.siteUrl}) est édité par : ${LEGAL_ENTITY.companyName}.`,
          `Forme juridique : ${LEGAL_ENTITY.legalForm}.`,
          `SIRET : ${LEGAL_ENTITY.siret} — TVA : ${LEGAL_ENTITY.vatNumber}.`,
          `Siège social : ${LEGAL_ENTITY.address}.`,
          `Directeur de la publication : ${LEGAL_ENTITY.director}.`,
          `Contact : ${LEGAL_ENTITY.email} — Téléphone : ${LEGAL_ENTITY.phone}.`,
        ],
      },
      {
        title: "2. Hébergement et infrastructure",
        paragraphs: [
          "L'interface web du site est hébergée par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (https://vercel.com).",
          "La base de données des produits et des commandes est hébergée via Supabase (région Europe).",
        ],
      },
      {
        title: "3. Propriété intellectuelle",
        paragraphs: [
          `Tous les contenus présents sur le site ${LEGAL_ENTITY.brandName} (textes, visuels, logos, fiches techniques et structure graphique) sont protégés par le droit d'auteur. Toute reproduction ou utilisation sans autorisation préalable est interdite.`,
        ],
      },
    ],
  },
  cgv: {
    slug: "cgv",
    title: "Conditions Générales de Vente (CGV)",
    shortLabel: "CGV",
    subtitle: "Modalités de commande, de livraison offerte et de paiement par lien sécurisé Stripe.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Objet et champ d'application",
        paragraphs: [
          `Les présentes Conditions Générales de Vente régissent l'ensemble des ventes de bois de chauffage conclues sur le site ${LEGAL_ENTITY.brandName} entre l'éditeur et tout client particulier ou professionnel situé en France, Belgique, Allemagne ou Norvège.`,
        ],
      },
      {
        title: "2. Produits et prix",
        paragraphs: [
          "Les essences, longueurs de bûches, volumes en stères, taux d'humidité et conditionnements sont décrits sur chaque fiche produit. Les prix affichés sont indiqués en euros toutes taxes comprises (TTC).",
          "Sauf mention contraire sur une fiche produit spécifique, la livraison en palette filmée est offerte (0,00 €) en France, Belgique, Allemagne et Norvège.",
        ],
      },
      {
        title: "3. Processus de commande et paiement différé par lien Stripe",
        paragraphs: [
          "Le client sélectionne ses palettes et renseigne ses coordonnées de livraison depuis la page panier, sans obligation de créer de compte client préalable.",
          "Aucun débit immédiat n'est effectué sur le site lors de la validation du panier. Un récapitulatif de commande (commençant par BP) est généré pour le client et pour notre équipe.",
          "Après vérification logistique de la disponibilité et de l'accessibilité de livraison, notre équipe transmet manuellement au client un lien de paiement sécurisé Stripe par e-mail.",
          "La commande devient ferme et est préparée pour expédition dès la confirmation effective du règlement via Stripe.",
        ],
      },
      {
        title: "4. Livraison",
        paragraphs: [
          "Les livraisons sont assurées sur palette filmée avec prise de rendez-vous préalable lorsque nécessaire. Le client s'engage à signaler lors de la commande toute contrainte d'accès (rue étroite, pente, revêtement meuble, largeur de portail).",
          "Le déchargement s'effectue au plus près du domicile sur surface plane et accessible au camion/transpalette.",
        ],
      },
      {
        title: "5. Droit de rétractation et service client",
        paragraphs: [
          "Conformément aux dispositions légales en vigueur, le client consommateur dispose d'un délai de 14 jours à compter de la réception des produits pour exercer son droit de rétractation selon les modalités décrites dans notre Politique de retour.",
          `Pour toute réclamation ou demande de médiation, contactez d'abord notre service client à l'adresse : ${LEGAL_ENTITY.email}. Médiateur de la consommation : [À compléter : Coordonnées du médiateur choisi].`,
        ],
      },
    ],
  },
  cgu: {
    slug: "cgu",
    title: "Conditions Générales d'Utilisation (CGU)",
    shortLabel: "Conditions d'utilisation",
    subtitle: "Règles d'accès et de bon usage du site Bois Premium.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Accès au site",
        paragraphs: [
          "L'accès au catalogue, à la galerie, à la FAQ et au suivi de commande est libre et gratuit pour tout utilisateur disposant d'un accès Internet.",
          "La création d'un compte client est entièrement facultative et repose sur un cookie navigateur permettant de mémoriser l'adresse e-mail et les numéros de commande rattachés.",
        ],
      },
      {
        title: "2. Usage loyal et sécurité",
        paragraphs: [
          "L'utilisateur s'engage à fournir des coordonnées exactes et complètes lors du passage de commande afin de permettre la bonne exécution de la livraison.",
          "Il est interdit de tenter de contourner les mécanismes de sécurité, de perturber le fonctionnement du site ou d'accéder aux espaces d'administration sans autorisation.",
        ],
      },
      {
        title: "3. Disponibilité et évolution",
        paragraphs: [
          "Nous mettons tout en œuvre pour maintenir le site accessible en continu, sous réserve des opérations de maintenance technique ou de mise à jour.",
        ],
      },
    ],
  },
  "politique-confidentialite": {
    slug: "politique-confidentialite",
    title: "Politique de confidentialité (RGPD)",
    shortLabel: "Confidentialité",
    subtitle: "Comment nous protégeons vos données personnelles et quels sont vos droits.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Données collectées et finalité",
        paragraphs: [
          "Lors d'une commande, nous collectons uniquement les données strictement nécessaires au traitement et à la livraison : nom et prénom, adresse e-mail, numéro de téléphone, adresse postale et instructions d'accès éventuelles.",
          "Ces données servent exclusivement à : (1) enregistrer la commande, (2) vous envoyer le récapitulatif et le lien de paiement Stripe, (3) organiser le transport et la livraison, (4) vous permettre de suivre votre commande.",
        ],
      },
      {
        title: "2. Compte client léger par cookie",
        paragraphs: [
          "Lorsque vous utilisez l'espace Compte rapide, aucune base de données client supplémentaire n'est créée : votre nom, votre e-mail et les numéros de commande rattachés sont stockés uniquement dans un cookie sur votre navigateur.",
          "Si vous choisissez l'authentification par mot de passe (Supabase Auth), votre mot de passe est chiffré côté serveur et n'est jamais visible en clair.",
        ],
      },
      {
        title: "3. Sous-traitants et sécurité",
        paragraphs: [
          "Vos données ne sont jamais revendues ni cédées à des tiers commerciaux. Elles transitent de manière sécurisée vers nos prestataires techniques strictement nécessaires (Supabase pour la base de données protégée par Row Level Security, Vercel pour l'hébergement, Stripe lors du paiement via votre lien dédié).",
        ],
      },
      {
        title: "4. Conservation et exercice de vos droits",
        paragraphs: [
          "Les données de commande sont conservées pendant la durée légale applicable aux obligations comptables et commerciales (en principe 5 à 10 ans pour les pièces comptables).",
          `Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, de suppression, d'opposition et de portabilité de vos données. Pour l'exercer, écrivez à : ${LEGAL_ENTITY.email}.`,
        ],
      },
    ],
  },
  "politique-retour": {
    slug: "politique-retour",
    title: "Politique de retour et remboursement",
    shortLabel: "Politique de retour",
    subtitle: "Conditions de rétractation, de retour de palette et de remboursement.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Délai de rétractation de 14 jours",
        paragraphs: [
          "Conformément à l'article L221-18 du Code de la consommation, vous disposez d'un délai de 14 jours calendaires à compter de la livraison pour nous notifier votre souhait de retourner une commande.",
        ],
      },
      {
        title: "2. État des marchandises et frais de retour",
        paragraphs: [
          "Pour être accepté, le bois de chauffage doit être restitué dans son conditionnement d'origine (palette intacte, filmée et non entamée, bois non consommé ni mouillé après livraison).",
          "En raison du poids et du volume des palettes de bois de chauffage, les frais directs de transport retour restent à la charge du client en cas de rétractation sans défaut avéré (sauf erreur de préparation ou marchandise endommagée imputable au transporteur).",
        ],
      },
      {
        title: "3. Signalement d'un colis endommagé ou non conforme",
        paragraphs: [
          `En cas d'anomalie à la livraison, indiquez des réserves précises sur le bon du transporteur et contactez-nous sous 48 h avec photos à l'adresse : ${LEGAL_ENTITY.email}.`,
        ],
      },
      {
        title: "4. Remboursement",
        paragraphs: [
          "Après réception et contrôle de la palette retournée, le remboursement est effectué sur le moyen de paiement utilisé lors du règlement Stripe dans un délai maximal de 14 jours.",
        ],
      },
    ],
  },
  "politique-cookies": {
    slug: "politique-cookies",
    title: "Politique de cookies",
    shortLabel: "Cookies",
    subtitle: "Liste transparente des cookies utilisés sur le site et gestion de votre consentement.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Qu'est-ce qu'un cookie ?",
        paragraphs: [
          "Un cookie est un petit fichier texte enregistré par votre navigateur afin de conserver des informations utiles pendant votre visite (comme le contenu de votre panier ou vos préférences).",
        ],
      },
      {
        title: "2. Cookies utilisés sur Bois Premium",
        paragraphs: [
          "• bois_premium_cookie_consent (Essentiel — 6 mois) : mémorise votre choix d'acceptation ou de refus des cookies.",
          "• bois_premium_customer (Fonctionnel / Compte client facultatif — 90 jours) : mémorise votre e-mail et les numéros de commandes rattachés si vous activez un compte client.",
          "• Stockage panier (Essentiel) : conserve les palettes ajoutées à votre panier entre deux pages.",
        ],
      },
      {
        title: "3. Modifier ou retirer votre consentement",
        paragraphs: [
          "Vous pouvez modifier vos préférences ou retirer votre consentement à tout moment en cliquant sur le bouton « Gérer mes cookies » ci-dessous ou tout en bas de chaque page du site.",
        ],
      },
    ],
  },
};

export const LEGAL_LINKS_LIST: LegalDocument[] = [
  LEGAL_DOCUMENTS["mentions-legales"],
  LEGAL_DOCUMENTS.cgv,
  LEGAL_DOCUMENTS.cgu,
  LEGAL_DOCUMENTS["politique-confidentialite"],
  LEGAL_DOCUMENTS["politique-retour"],
  LEGAL_DOCUMENTS["politique-cookies"],
];
