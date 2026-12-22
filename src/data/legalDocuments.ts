import type { SupportedLanguage } from "@/i18n/translations";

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
 * Informations de l'entreprise — centralisées pour toutes les pages légales.
 */
export const LEGAL_ENTITY = {
  brandName: "Bois Premium",
  companyName: "Bois Premium",
  legalForm: "Commerce spécialisé de bois énergie",
  siren: "514 665 629",
  siret: "514 665 629 00028",
  address: "1 Allée des Acacias, 42155 Saint-Léger-sur-Roanne, France",
  email: "contact@bois-premium.com",
  phone: "+33 6 77 71 00 25",
  siteUrl: "https://www.bois-premium.com",
};

const FR_DOCUMENTS: Record<LegalDocSlug, LegalDocument> = {
  "mentions-legales": {
    slug: "mentions-legales",
    title: "Mentions légales",
    shortLabel: "Mentions légales",
    subtitle:
      "Informations obligatoires relatives à l'éditeur et à l'hébergeur du site Bois Premium.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Éditeur du site",
        paragraphs: [
          `Le site ${LEGAL_ENTITY.siteUrl} est édité par ${LEGAL_ENTITY.brandName} (${LEGAL_ENTITY.legalForm}).`,
          `Adresse du siège : ${LEGAL_ENTITY.address}.`,
          `Identification : SIREN ${LEGAL_ENTITY.siren} • SIRET ${LEGAL_ENTITY.siret}.`,
          `E-mail : ${LEGAL_ENTITY.email} • Téléphone / WhatsApp : ${LEGAL_ENTITY.phone}.`,
        ],
      },
      {
        title: "2. Hébergement et infrastructure",
        paragraphs: [
          "L'interface web du site est hébergée sur Vercel Inc. (440 N Barranca Ave #4133, Covina, CA 91723, États-Unis) avec chiffrement HTTPS / SSL.",
          "Les données catalogue et commandes sont hébergées sur une infrastructure sécurisée PostgreSQL (Supabase), chiffrée en transit (TLS) et protégée par des politiques d'accès strictes.",
        ],
      },
      {
        title: "3. Propriété intellectuelle",
        paragraphs: [
          "Tous les éléments du site (textes, photographies de palettes, logo Bois Premium, fiches techniques, charte graphique et code source) sont protégés par le droit de la propriété intellectuelle.",
          "Toute reproduction ou réutilisation sans autorisation écrite préalable est strictement interdite.",
        ],
      },
    ],
  },
  cgv: {
    slug: "cgv",
    title: "Conditions Générales de Vente (CGV)",
    shortLabel: "Conditions Générales de Vente",
    subtitle:
      "Règles applicables aux commandes de palettes de bois de chauffage et bois compressé passées sur Bois Premium.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Produits et prix",
        paragraphs: [
          "Bois Premium commercialise des palettes de bois de chauffage sec prêt à brûler (mélange de feuillus durs et hêtre 100 %) ainsi que du bois compressé haute densité (bûches de jour, briquettes 100 % chêne, bûches de nuit).",
          "Les prix sont affichés en francs suisses (CHF) TTC. Sauf mention contraire, la livraison est offerte en Suisse, France, Belgique, Allemagne et Norvège.",
        ],
      },
      {
        title: "2. Processus de commande et règlement",
        paragraphs: [
          "Le client sélectionne ses articles, vérifie son panier et renseigne ses coordonnées de livraison puis clique sur « Valider ma commande ». Un numéro de commande (BP-...) et un récapitulatif sont envoyés automatiquement par e-mail.",
          "Notre équipe vérifie la disponibilité et les détails de livraison puis transmet au client les informations de règlement (virement bancaire ou lien de paiement sécurisé) par e-mail.",
          "La commande est préparée et expédiée après réception du règlement.",
        ],
      },
      {
        title: "3. Livraison",
        paragraphs: [
          "Les palettes filmées sont livrées sous 3 à 5 jours ouvrés (hors dimanches et jours fériés) après confirmation du paiement, par camion équipé d'un hayon élévateur et d'un transpalette.",
          "Le transporteur contacte le client par téléphone ou SMS afin de convenir d'un créneau de livraison. Il appartient au client de vérifier l'accessibilité pour un porteur 19 tonnes.",
        ],
      },
      {
        title: "4. Droit de rétractation et réclamations",
        paragraphs: [
          `Conformément à la réglementation en vigueur, le consommateur dispose d'un délai légal de 14 jours à compter de la réception de sa commande pour exercer son droit de rétractation, sous réserve que la palette demeure intacte et filmée (voir la Politique de retour).`,
          `Pour toute demande, contactez notre service client à l'adresse ${LEGAL_ENTITY.email} (Bois Premium — ${LEGAL_ENTITY.address}, SIRET ${LEGAL_ENTITY.siret}).`,
        ],
      },
    ],
  },
  cgu: {
    slug: "cgu",
    title: "Conditions Générales d'Utilisation (CGU)",
    shortLabel: "Conditions Générales d'Utilisation",
    subtitle:
      "Conditions encadrant l'accès, la navigation et l'utilisation des services en ligne de Bois Premium.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Objet du site",
        paragraphs: [
          "Le site bois-premium.com permet de consulter le catalogue de combustibles bois, de passer commande en ligne, de suivre l'acheminement d'une commande et de gérer un espace client facultatif.",
        ],
      },
      {
        title: "2. Compte client et sécurité",
        paragraphs: [
          "L'ouverture d'un compte est facultative. L'utilisateur s'engage à fournir des informations exactes et à conserver ses identifiants confidentiels.",
          "Tout comportement frauduleux, tentative d'accès non autorisé ou perturbation du service est strictement interdit.",
        ],
      },
      {
        title: "3. Disponibilité",
        paragraphs: [
          "Nous mettons tout en œuvre pour assurer une disponibilité continue du site 24h/24 et 7j/7, sous réserve des opérations de maintenance nécessaires.",
        ],
      },
    ],
  },
  "politique-confidentialite": {
    slug: "politique-confidentialite",
    title: "Politique de confidentialité",
    shortLabel: "Politique de confidentialité",
    subtitle:
      "Protection de vos données personnelles conformément au RGPD et à la LPD suisse.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Données collectées",
        paragraphs: [
          "Lors d'une commande, d'une demande de contact ou de la création d'un compte, nous collectons uniquement les données nécessaires : nom complet, adresse e-mail, téléphone, adresse postale de livraison et remarques éventuelles.",
          "Ces données servent exclusivement à la validation des commandes, à l'envoi des informations de paiement, à la coordination de livraison par notre transporteur et au suivi client.",
        ],
      },
      {
        title: "2. Conservation et sous-traitants",
        paragraphs: [
          "Vos données de commande sont conservées pour la durée nécessaire à la gestion commerciale et aux obligations comptables légales.",
          "Nos prestataires techniques (Vercel pour l'hébergement, Supabase pour le stockage chiffré, Resend pour l'acheminement des e-mails) ne traitent vos données que dans le cadre strict de notre boutique.",
          "Mesure publicitaire (Pixel Meta) : sauf refus de votre part via le bandeau cookies (« Essentiels uniquement »), le Pixel Meta (ID 1206297052337454) transmet des événements de navigation et de commande (pages vues, ajouts au panier, commandes validées en CHF — sans jamais inclure votre nom, e-mail, téléphone ou adresse) à Meta Platforms, y compris vers des serveurs situés à l'étranger (États-Unis), afin de mesurer l'efficacité de nos campagnes publicitaires et d'adapter nos annonces.",
        ],
      },
      {
        title: "3. Vos droits",
        paragraphs: [
          `Vous disposez d'un droit d'accès, de rectification, de portabilité et de suppression de vos données auprès de Bois Premium (${LEGAL_ENTITY.address}, SIREN ${LEGAL_ENTITY.siren}). Vous pouvez exercer vos droits à tout moment en écrivant à ${LEGAL_ENTITY.email}.`,
        ],
      },
    ],
  },
  "politique-retour": {
    slug: "politique-retour",
    title: "Politique de retour et remboursement",
    shortLabel: "Politique de retour & remboursement",
    subtitle:
      "Modalités de rétractation, de retour de palette et de remboursement.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Rétractation et annulation avant expédition",
        paragraphs: [
          `Tant que votre commande n'a pas été expédiée, vous pouvez l'annuler sans frais sur simple demande par e-mail à ${LEGAL_ENTITY.email} en indiquant votre numéro de commande BP.`,
          "Après réception de la marchandise, vous disposez d'un délai de 14 jours pour exercer votre droit de rétractation.",
        ],
      },
      {
        title: "2. Conditions de reprise après livraison",
        paragraphs: [
          "Les palettes retournées doivent être complètes, filmées d'origine, non déballées et stockées à l'abri des intempéries.",
          "Les frais directs de reprise transporteur de la palette restent à la charge du client, sauf en cas de non-conformité manifeste ou d'erreur imputable à Bois Premium.",
        ],
      },
      {
        title: "3. Remboursement",
        paragraphs: [
          "Après inspection de la marchandise retournée, le remboursement est effectué par virement bancaire ou via le moyen de paiement initial sous 5 à 10 jours ouvrés.",
        ],
      },
    ],
  },
  "politique-cookies": {
    slug: "politique-cookies",
    title: "Politique des cookies",
    shortLabel: "Politique des cookies",
    subtitle:
      "Gestion des cookies strictement nécessaires et de vos préférences sur Bois Premium.",
    lastUpdated: "Décembre 2026",
    sections: [
      {
        title: "1. Qu'est-ce qu'un cookie ?",
        paragraphs: [
          "Un cookie est un petit fichier texte enregistré dans votre navigateur pour mémoriser votre panier, votre session ou vos choix de consentement.",
        ],
      },
      {
        title: "2. Cookies utilisés sur Bois Premium",
        paragraphs: [
          "Cookies strictement nécessaires : panier d'achat, mémorisation de la session client facultative et état de votre consentement.",
          "Cookies de préférences (optionnels) : langue sélectionnée et dernières recherches catalogue.",
          "Cookies publicitaires (Pixel Meta — cookies _fbp et _fbc) : permettent de mesurer nos publicités et de vous proposer des annonces adaptées (données de navigation transmises à Meta Platforms, y compris à l'étranger). Aucune donnée personnelle directe (nom, e-mail, téléphone, adresse) n'est transmise, et aucun événement n'est envoyé depuis les pages Compte, Suivi de commande ou Administration.",
        ],
      },
      {
        title: "3. Modifier vos choix à tout moment",
        paragraphs: [
          "Vous pouvez refuser le Pixel Meta à tout moment en cliquant sur « Essentiels uniquement » dans le bandeau ou en désactivant « Publicité (Pixel Meta) » via le bouton ci-dessous ou le lien « Gérer mes cookies » en pied de page (ce qui révoque aussitôt le consentement et supprime les cookies _fbp et _fbc).",
        ],
      },
    ],
  },
};

const DE_DOCUMENTS: Record<LegalDocSlug, LegalDocument> = {
  "mentions-legales": {
    slug: "mentions-legales",
    title: "Impressum",
    shortLabel: "Impressum",
    subtitle:
      "Pflichtangaben zum Herausgeber und technischen Betreiber von Bois Premium.",
    lastUpdated: "Dezember 2026",
    sections: [
      {
        title: "1. Betreiber der Website",
        paragraphs: [
          `Die Website ${LEGAL_ENTITY.siteUrl} wird betrieben von ${LEGAL_ENTITY.brandName} (Fachhandel für Energieholz).`,
          `Unternehmenssitz: ${LEGAL_ENTITY.address}.`,
          `Unternehmensregister: SIREN ${LEGAL_ENTITY.siren} • SIRET ${LEGAL_ENTITY.siret}.`,
          `E-Mail: ${LEGAL_ENTITY.email} • Telefon / WhatsApp: ${LEGAL_ENTITY.phone}.`,
        ],
      },
      {
        title: "2. Hosting & Infrastruktur",
        paragraphs: [
          "Die Web-Oberfläche wird auf Vercel Inc. (440 N Barranca Ave #4133, Covina, CA 91723, USA) mit SSL-/HTTPS-Verschlüsselung gehostet.",
          "Produkt- und Bestelldaten werden in einer geschützten PostgreSQL-Infrastruktur (Supabase) gespeichert, per TLS verschlüsselt übertragen und durch strenge Zugriffsrichtlinien (RLS) abgesichert.",
        ],
      },
      {
        title: "3. Geistiges Eigentum",
        paragraphs: [
          "Sämtliche Inhalte dieser Website (Texte, Produktfotos, Logo Bois Premium, technische Datenblätter, Design und Quellcode) unterliegen dem Urheber- und Kennzeichenrecht.",
          "Jede Vervielfältigung oder Weiterverwendung ohne vorherige schriftliche Zustimmung ist untersagt.",
        ],
      },
    ],
  },
  cgv: {
    slug: "cgv",
    title: "Allgemeine Geschäftsbedingungen (AGB)",
    shortLabel: "AGB",
    subtitle:
      "Vertragsbedingungen für Bestellungen von Brennholz- und Pressholzpaletten bei Bois Premium.",
    lastUpdated: "Dezember 2026",
    sections: [
      {
        title: "1. Produkte und Preise",
        paragraphs: [
          "Bois Premium vertreibt ofenfertige Brennholzpaletten (Hartholz-Mix und 100 % Buche) sowie hochverdichtetes Pressholz (Tag-Holzbriketts, 100 % Eichen-Briketts, Nacht-Holzbriketts).",
          "Alle Preise verstehen sich in Schweizer Franken (CHF) inkl. gesetzlicher MwSt. Sofern nicht anders angegeben, ist die Lieferung in der Schweiz, Frankreich, Belgien, Deutschland und Norwegen kostenlos.",
        ],
      },
      {
        title: "2. Bestellablauf und Bezahlung",
        paragraphs: [
          "Sie wählen Ihre gewünschten Artikel, prüfen Ihren Warenkorb, geben Ihre Lieferadresse ein und klicken auf « Bestellung abschließen ». Eine Bestellnummer (BP-...) sowie eine Zusammenfassung werden automatisch per E-Mail gesendet.",
          "Unser Team prüft Verfügbarkeit und Lieferdetails und sendet Ihnen anschließend die Zahlungsinformationen (Banküberweisung oder sicherer Zahlungslink) per E-Mail.",
          "Der Versand erfolgt nach Zahlungseingang.",
        ],
      },
      {
        title: "3. Lieferung",
        paragraphs: [
          "Die folierten Paletten werden innerhalb von 3–5 Werktagen (außer sonn- und feiertags) nach Zahlungsbestätigung per LKW mit Hebebühne und Hubwagen geliefert.",
          "Die Spedition kontaktiert Sie telefonisch oder per SMS zur Terminvereinbarung. Der Kunde stellt sicher, dass die Zufahrt für einen LKW befahrbar ist.",
        ],
      },
      {
        title: "4. Widerrufsrecht und Reklamationen",
        paragraphs: [
          "Verbraucher haben ein gesetzliches 14-tägiges Widerrufsrecht ab Erhalt der Ware, sofern die Palette unversehrt und original foliert bleibt (siehe Rückgaberichtlinie).",
          `Bei Fragen wenden Sie sich bitte an unseren Kundenservice unter ${LEGAL_ENTITY.email} (Bois Premium, ${LEGAL_ENTITY.address}, SIRET ${LEGAL_ENTITY.siret}).`,
        ],
      },
    ],
  },
  cgu: {
    slug: "cgu",
    title: "Nutzungsbedingungen",
    shortLabel: "Nutzungsbedingungen",
    subtitle:
      "Bedingungen für den Zugang und die Nutzung des Online-Shops Bois Premium.",
    lastUpdated: "Dezember 2026",
    sections: [
      {
        title: "1. Zweck der Website",
        paragraphs: [
          "Über bois-premium.com können Sie unseren Holzbrennstoff-Katalog einsehen, Bestellungen aufgeben, Ihren Lieferstatus verfolgen und optional ein Kundenkonto nutzen.",
        ],
      },
      {
        title: "2. Kundenkonto und Sicherheit",
        paragraphs: [
          "Die Erstellung eines Kontos ist freiwillig. Nutzer verpflichten sich zu korrekten Angaben und zum vertraulichen Umgang mit ihren Zugangsdaten.",
          "Missbräuchliche Zugriffe, Manipulationsversuche oder Störungen des Betriebs sind untersagt.",
        ],
      },
      {
        title: "3. Verfügbarkeit",
        paragraphs: [
          "Wir bemühen uns um eine durchgehende Erreichbarkeit der Plattform rund um die Uhr, vorbehaltlich erforderlicher Wartungsarbeiten.",
        ],
      },
    ],
  },
  "politique-confidentialite": {
    slug: "politique-confidentialite",
    title: "Datenschutzerklärung",
    shortLabel: "Datenschutzerklärung",
    subtitle:
      "Schutz Ihrer personenbezogenen Daten gemäß DSGVO und Schweizer DSG.",
    lastUpdated: "Dezember 2026",
    sections: [
      {
        title: "1. Erhobene Daten",
        paragraphs: [
          "Bei Bestellungen, Kontaktanfragen oder optionaler Kontoerstellung erfassen wir ausschließlich erforderliche Daten: vollständiger Name, E-Mail-Adresse, Telefonnummer, Lieferadresse und optionale Hinweise.",
          "Diese Angaben dienen ausschließlich der Bestellbearbeitung, der Übermittlung der Zahlungsinformationen, der Lieferkoordination und dem Kundenservice.",
        ],
      },
      {
        title: "2. Speicherung und Dienstleister",
        paragraphs: [
          "Bestelldaten werden nur so lange gespeichert, wie es für die Auftragsabwicklung und gesetzliche Aufbewahrungspflichten erforderlich ist.",
          "Unsere technischen Dienstleister (Vercel für Hosting, Supabase für verschlüsselte Datenbank-Infrastruktur, Resend für den E-Mail-Versand) verarbeiten Daten ausschließlich zweckgebunden.",
          "Werbemessung (Meta-Pixel): Sofern Sie nicht über das Cookie-Banner (« Nur notwendige ») widersprechen, übermittelt das Meta-Pixel (ID 1206297052337454) Navigations- und Bestellereignisse (aufgerufene Seiten, Warenkorb, abgeschlossene Bestellungen in CHF – niemals Name, E-Mail, Telefonnummer oder Adresse) an Meta Platforms, auch in Länder außerhalb Europas (z. B. USA), zur Messung und Optimierung unserer Werbeanzeigen.",
        ],
      },
      {
        title: "3. Ihre Rechte",
        paragraphs: [
          `Sie haben jederzeit das Recht auf Auskunft, Berichtigung, Übertragbarkeit und Löschung Ihrer Daten gegenüber Bois Premium (${LEGAL_ENTITY.address}, SIREN ${LEGAL_ENTITY.siren}). Kontaktieren Sie uns hierfür unter ${LEGAL_ENTITY.email}.`,
        ],
      },
    ],
  },
  "politique-retour": {
    slug: "politique-retour",
    title: "Widerrufs- & Rückgaberichtlinie",
    shortLabel: "Rückgabe & Erstattung",
    subtitle:
      "Regelungen für Stornierungen, Palettenrückgaben und Rückerstattungen.",
    lastUpdated: "Dezember 2026",
    sections: [
      {
        title: "1. Stornierung vor Versand & Widerruf",
        paragraphs: [
          `Solange Ihre Bestellung noch nicht versandt wurde, können Sie diese kostenlos per E-Mail an ${LEGAL_ENTITY.email} unter Angabe Ihrer BP-Bestellnummer stornieren.`,
          "Nach Erhalt der Lieferung gilt das gesetzliche 14-tägige Widerrufsrecht.",
        ],
      },
      {
        title: "2. Bedingungen für die Rücknahme",
        paragraphs: [
          "Zurückgegebene Paletten müssen vollständig, original foliert, ungeöffnet und trocken sowie witterungsgeschützt gelagert worden sein.",
          "Die unmittelbaren Rücktransportkosten der Palette trägt der Käufer, außer bei nachweislichen Mängeln oder Fehlern seitens Bois Premium.",
        ],
      },
      {
        title: "3. Rückerstattung",
        paragraphs: [
          "Nach Prüfung der zurückgesandten Ware erfolgt die Erstattung per Banküberweisung oder auf das ursprüngliche Zahlungsmittel innerhalb von 5 bis 10 Werktagen.",
        ],
      },
    ],
  },
  "politique-cookies": {
    slug: "politique-cookies",
    title: "Cookie-Richtlinie",
    shortLabel: "Cookie-Richtlinie",
    subtitle:
      "Verwendung technisch notwendiger und optionaler Cookies auf Bois Premium.",
    lastUpdated: "Dezember 2026",
    sections: [
      {
        title: "1. Was sind Cookies?",
        paragraphs: [
          "Cookies sind kleine Textdateien in Ihrem Browser, mit denen Warenkorb, optionale Sitzungen oder Ihre Datenschutzeinstellungen gespeichert werden.",
        ],
      },
      {
        title: "2. Eingesetzte Cookies auf Bois Premium",
        paragraphs: [
          "Technisch notwendige Cookies: Warenkorb, optionale Kundensitzung und Status Ihrer Cookie-Einwilligung.",
          "Optionale Präferenz-Cookies: gewählte Sprache und letzte Katalogfilter.",
          "Werbe-Cookies (Meta-Pixel — _fbp und _fbc): dienen der Erfolgsmessung und Ausspielung passender Anzeigen durch Meta Platforms (inkl. Übermittlung ins Ausland). Es werden keine direkten Kontaktdaten übermittelt, und auf Kundenkonto-, Sendungsverfolgungs- und Admin-Seiten erfolgt keine Erfassung.",
        ],
      },
      {
        title: "3. Einstellungen jederzeit ändern",
        paragraphs: [
          "Sie können das Meta-Pixel jederzeit ablehnen, indem Sie auf « Nur notwendige » klicken oder « Werbung (Meta-Pixel) » über den Button unten bzw. « Cookies verwalten » im Footer deaktivieren (widerruft die Einwilligung sofort und löscht _fbp und _fbc).",
        ],
      },
    ],
  },
};

const NB_DOCUMENTS: Record<LegalDocSlug, LegalDocument> = {
  "mentions-legales": {
    slug: "mentions-legales",
    title: "Juridisk informasjon",
    shortLabel: "Juridisk informasjon",
    subtitle:
      "Lovpålagt informasjon om utgiver og drift av nettbutikken Bois Premium.",
    lastUpdated: "Desember 2026",
    sections: [
      {
        title: "1. Utgiver av nettstedet",
        paragraphs: [
          `Nettstedet ${LEGAL_ENTITY.siteUrl} drives av ${LEGAL_ENTITY.brandName} (spesialist på trebrensel og ved).`,
          `Forretningsadresse: ${LEGAL_ENTITY.address}.`,
          `Foretaksregistrering: SIREN ${LEGAL_ENTITY.siren} • SIRET ${LEGAL_ENTITY.siret}.`,
          `E-post: ${LEGAL_ENTITY.email} • Telefon / WhatsApp: ${LEGAL_ENTITY.phone}.`,
        ],
      },
      {
        title: "2. Drift og infrastruktur",
        paragraphs: [
          "Nettstedet driftes hos Vercel Inc. (440 N Barranca Ave #4133, Covina, CA 91723, USA) med kryptert HTTPS / SSL.",
          "Produkt- og ordreinformasjon lagres i sikker PostgreSQL-infrastruktur (Supabase), kryptert under overføring (TLS) og beskyttet med strenge tilgangskontroller.",
        ],
      },
      {
        title: "3. Immaterielle rettigheter",
        paragraphs: [
          "Alt innhold på nettstedet (tekster, bilder av paller, Bois Premium-logo, tekniske spesifikasjoner og kildekode) er beskyttet av opphavsrett.",
          "Kopiering eller gjenbruk uten skriftlig forhåndssamtykke er strengt forbudt.",
        ],
      },
    ],
  },
  cgv: {
    slug: "cgv",
    title: "Salgs- og leveringsbetingelser",
    shortLabel: "Salgsbetingelser",
    subtitle:
      "Vilkår for bestilling av vedpaller og brikettpaller fra Bois Premium.",
    lastUpdated: "Desember 2026",
    sections: [
      {
        title: "1. Produkter og priser",
        paragraphs: [
          "Bois Premium selger tørre, fyringsklare vedpaller (blandet løvved og 100 % bøk) samt høykomprimerte trebriketter (dagved, 100 % eikebriketter og nattbriketter).",
          "Prisene oppgis i sveitsiske franc (CHF) inkludert avgifter. Med mindre annet er oppgitt er levering gratis til Sveits, Frankrike, Belgia, Tyskland og Norge.",
        ],
      },
      {
        title: "2. Bestilling og betaling",
        paragraphs: [
          "Du velger ønskede produkter, kontrollerer handlekurven, fyller inn leveringsadresse og klikker « Bekreft min bestilling ». Ordrenummer (BP-...) og sammendrag sendes automatisk på e-post.",
          "Vårt team kontrollerer ordre og leveringsdetaljer og sender deretter betalingsinformasjon (bankoverføring eller sikker betalingslenke) på e-post.",
          "Bestillingen klargjøres og sendes etter mottatt betaling.",
        ],
      },
      {
        title: "3. Levering",
        paragraphs: [
          "Plastemballerte paller leveres innen 3–5 virkedager etter bekreftet betaling med lastebil utstyrt med bakløfter og jekketralle.",
          "Transportør kontakter deg per telefon eller SMS for å avtale leveringstidspunkt. Kunden sørger for kjørbar adkomst for lastebil.",
        ],
      },
      {
        title: "4. Angrerett og reklamasjon",
        paragraphs: [
          "Forbrukere har 14 dagers lovfestet angrerett fra varen mottas, forutsatt at pallen er intakt og originalemballert (se Retur- og refusjonspolicy).",
          `Kontakt kundeservice på ${LEGAL_ENTITY.email} (Bois Premium, ${LEGAL_ENTITY.address}, SIRET ${LEGAL_ENTITY.siret}) ved eventuelle henvendelser.`,
        ],
      },
    ],
  },
  cgu: {
    slug: "cgu",
    title: "Bruksvilkår",
    shortLabel: "Bruksvilkår",
    subtitle:
      "Vilkår for tilgang, navigasjon og bruk av tjenestene på Bois Premium.",
    lastUpdated: "Desember 2026",
    sections: [
      {
        title: "1. Formål",
        paragraphs: [
          "Via bois-premium.com kan du utforske katalogen vår, legge inn bestillinger, følge leveringsstatus og valgfritt bruke en kundekonto.",
        ],
      },
      {
        title: "2. Kundekonto og sikkerhet",
        paragraphs: [
          "Kundekonto er helt valgfritt. Brukeren forplikter seg til å oppgi korrekte opplysninger og holde innloggingsdetaljer konfidensielle.",
          "Uautorisert tilgang, misbruk eller forstyrrelse av driften er forbudt.",
        ],
      },
      {
        title: "3. Tilgjengelighet",
        paragraphs: [
          "Vi arbeider for kontinuerlig oppetid hele døgnet, med forbehold om nødvendig teknisk vedlikehold.",
        ],
      },
    ],
  },
  "politique-confidentialite": {
    slug: "politique-confidentialite",
    title: "Personvernerklæring",
    shortLabel: "Personvernerklæring",
    subtitle:
      "Beskyttelse av dine personopplysninger i samsvar med GDPR.",
    lastUpdated: "Desember 2026",
    sections: [
      {
        title: "1. Innsamling av opplysninger",
        paragraphs: [
          "Ved bestilling, kontaktskjema eller valgfri konto samler vi kun nødvendige data: fullt navn, e-post, telefonnummer, leveringsadresse og eventuelle kommentarer.",
          "Opplysningene brukes utelukkende til ordrebehandling, utsendelse av betalingsdetaljer, leveringsavtale og kundeservice.",
        ],
      },
      {
        title: "2. Lagring og databehandlere",
        paragraphs: [
          "Ordredata lagres kun så lenge det er nødvendig for kundeforholdet og lovpålagt regnskap.",
          "Tekniske leverandører (Vercel for drift, Supabase for kryptert lagring, Resend for e-post) behandler data utelukkende på våre vegne.",
          "Annonsemåling (Meta-piksel): Med mindre du avslår via cookie-banneret (« Kun nødvendige »), sender Meta-piksel (ID 1206297052337454) navigasjons- og bestillingshendelser (viste sider, handlekurv, bekreftede kjøp i CHF – aldri navn, e-post, telefon eller adresse) til Meta Platforms, inkludert overføring til utlandet (USA), for å måle og tilpasse våre annonser.",
        ],
      },
      {
        title: "3. Dine rettigheter",
        paragraphs: [
          `Du har rett til innsyn, retting, dataportabilitet og sletting av opplysninger hos Bois Premium (${LEGAL_ENTITY.address}, SIREN ${LEGAL_ENTITY.siren}) når som helst ved å kontakte ${LEGAL_ENTITY.email}.`,
        ],
      },
    ],
  },
  "politique-retour": {
    slug: "politique-retour",
    title: "Angrerett og refusjonspolicy",
    shortLabel: "Retur & refusjon",
    subtitle:
      "Retningslinjer for avbestilling, retur av paller og tilbakebetaling.",
    lastUpdated: "Desember 2026",
    sections: [
      {
        title: "1. Avbestilling før sending og angrerett",
        paragraphs: [
          `Så lenge ordren ikke er sendt, kan du kansellere kostnadsfritt ved å sende e-post til ${LEGAL_ENTITY.email} med ditt BP-ordrenummer.`,
          "Etter mottak har du 14 dagers angrerett.",
        ],
      },
      {
        title: "2. Vilkår for retur etter levering",
        paragraphs: [
          "Returnerte paller må være komplette, originalemballert i plastfolie, uåpnet og lagret tørt beskyttet mot vær.",
          "Direkte returfrakt betales av kjøper, med mindre feilen eller mangelen skyldes Bois Premium.",
        ],
      },
      {
        title: "3. Refusjon",
        paragraphs: [
          "Når returnert vare er kontrollert, utbetales refusjon via bankoverføring eller opprinnelig betalingsmetode innen 5 til 10 virkedager.",
        ],
      },
    ],
  },
  "politique-cookies": {
    slug: "politique-cookies",
    title: "Informasjonskapsler (Cookies)",
    shortLabel: "Cookies",
    subtitle:
      "Bruk av nødvendige informasjonskapsler og dine valg på Bois Premium.",
    lastUpdated: "Desember 2026",
    sections: [
      {
        title: "1. Hva er en cookie?",
        paragraphs: [
          "En informasjonskapsel (cookie) er en liten tekstfil i nettleseren som husker handlekurv, valgfri innlogging og dine personvernvalg.",
        ],
      },
      {
        title: "2. Cookies på Bois Premium",
        paragraphs: [
          "Strengt nødvendige cookies: handlekurv, valgfri kundeøkt og lagret samtykke.",
          "Valgfrie preferanse-cookies: valgt språk og siste katalogfiltre.",
          "Annonse-cookies (Meta-piksel — _fbp og _fbc): brukes til annonsemåling og relevante tilbud via Meta Platforms (inkludert overføring til utlandet). Ingen direkte personopplysninger sendes, og ingen sporing skjer på Konto-, Ordresporing- eller Admin-sider.",
        ],
      },
      {
        title: "3. Endre dine valg",
        paragraphs: [
          "Du kan når som helst avslå Meta-pikselen ved å klikke « Kun nødvendige » eller slå av « Markedsføring (Meta-piksel) » via knappen nedenfor eller « Administrer cookies » i bunnteksten (tilbakekaller samtykke umiddelbart og sletter _fbp og _fbc).",
        ],
      },
    ],
  },
};

const ALL_LEGAL_DOCUMENTS: Record<SupportedLanguage, Record<LegalDocSlug, LegalDocument>> = {
  fr: FR_DOCUMENTS,
  de: DE_DOCUMENTS,
  nb: NB_DOCUMENTS,
};

export function getLegalDocuments(
  language: SupportedLanguage = "fr",
): Record<LegalDocSlug, LegalDocument> {
  return ALL_LEGAL_DOCUMENTS[language] ?? FR_DOCUMENTS;
}

export function getLegalLinksList(language: SupportedLanguage = "fr"): LegalDocument[] {
  return Object.values(getLegalDocuments(language));
}

export const LEGAL_DOCUMENTS: Record<LegalDocSlug, LegalDocument> = FR_DOCUMENTS;
export const LEGAL_LINKS_LIST: LegalDocument[] = Object.values(FR_DOCUMENTS);
