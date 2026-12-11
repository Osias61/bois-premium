import type { SupportedLanguage } from "@/i18n/translations";
import type { PackagingOption, Product } from "@/types";

export function localizePackUnit(
  unitLabel: string,
  count: number,
  language: SupportedLanguage,
): string {
  const isCarton = unitLabel.toLowerCase().includes("carton");
  if (language === "de") {
    if (isCarton) return count <= 1 ? "Karton" : "Kartons";
    return count <= 1 ? "Pack" : "Packs";
  }
  if (language === "nb") {
    if (isCarton) return count <= 1 ? "eske" : "esker";
    return count <= 1 ? "pakke" : "pakker";
  }
  if (isCarton) return count <= 1 ? "carton" : "cartons";
  return count <= 1 ? "pack" : "packs";
}

export function localizePackagingText(
  text: string,
  language: SupportedLanguage,
): string {
  if (language === "fr") return text;

  if (language === "de") {
    return text
      .replace(/^Les (\d+) cartons$/i, "$1 Kartons")
      .replace(/^Le quart (\d+) cartons$/i, "Viertelpalette ($1 Kartons)")
      .replace(/^La palette (\d+) cartons$/i, "Palette ($1 Kartons)")
      .replace(/^Le quart (\d+) packs - (\d+\s*kg)$/i, "Viertelpalette ($1 Packs – $2)")
      .replace(/^La palette (\d+) packs - (\d+\s*kg)$/i, "Palette ($1 Packs – $2)")
      .replace(/^Palette (\d+) packs - (\d+\s*kg)$/i, "Palette ($1 Packs – $2)")
      .replace(/(\d+)\s+cartons?/gi, (_, n) => `${n} ${Number(n) <= 1 ? "Karton" : "Kartons"}`)
      .replace(/(\d+)\s+packs?/gi, (_, n) => `${n} ${Number(n) <= 1 ? "Pack" : "Packs"}`)
      .replace(
        /Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés/i,
        "Kostenlose Lieferung – Auf Lager – Terminlieferung in 3–5 Werktagen",
      );
  }

  return text
    .replace(/^Les (\d+) cartons$/i, "$1 esker")
    .replace(/^Le quart (\d+) cartons$/i, "Kvartpall ($1 esker)")
    .replace(/^La palette (\d+) cartons$/i, "Hel pall ($1 esker)")
    .replace(/^Le quart (\d+) packs - (\d+\s*kg)$/i, "Kvartpall ($1 pakker – $2)")
    .replace(/^La palette (\d+) packs - (\d+\s*kg)$/i, "Hel pall ($1 pakker – $2)")
    .replace(/^Palette (\d+) packs - (\d+\s*kg)$/i, "Hel pall ($1 pakker – $2)")
    .replace(/(\d+)\s+cartons?/gi, (_, n) => `${n} ${Number(n) <= 1 ? "eske" : "esker"}`)
    .replace(/(\d+)\s+packs?/gi, (_, n) => `${n} ${Number(n) <= 1 ? "pakke" : "pakker"}`)
    .replace(
      /Livraison Gratuite - En stock - Livré sur RDV 3-5 jours ouvrés/i,
      "Gratis levering – På lager – Levering etter avtale 3–5 virkedager",
    );
}

export function localizePackagingOption(
  opt: PackagingOption,
  language: SupportedLanguage,
): PackagingOption {
  if (language === "fr") return opt;
  return {
    ...opt,
    label: localizePackagingText(opt.label, language),
    unitLabel: localizePackUnit(opt.unitLabel, 1, language),
    deliveryNote: opt.deliveryNote
      ? localizePackagingText(opt.deliveryNote, language)
      : opt.deliveryNote,
  };
}

interface LocalizedCopy {
  name?: string;
  shortSummary: string;
  description: string;
}

const DE_PRODUCT_COPY: Record<string, LocalizedCopy> = {
  "melange-de-bois-durs-45cm-palette-de-26-steres": {
    shortSummary:
      "Beste Hartholzarten: Eiche, Hainbuche, Esche und Buche. Garantiert maximalen Wirkungsgrad für Ihren Kaminofen.",
    description:
      "100 % französisches Hartholz aus nachhaltig bewirtschafteten Wäldern. Jede Palette besteht aus kalibrierten 45-cm-Scheiten, vor dem Versand kontrolliert – für langanhaltende Glut, saubere Verbrennung und minimale Rußbildung. Kostenlose Lieferung auf folierter Palette direkt bis zu Ihrem Haus.",
  },
  "melange-de-bois-durs-50cm-palette-de-25-steres": {
    shortSummary:
      "Hartholz-Mix aus Eiche, Hainbuche, Esche und Buche. 50-cm-Scheite ideal für große Kamine und Heizkessel.",
    description:
      "100 % französisches Hartholz aus nachhaltiger Forstwirtschaft. Kalibrierte 50-cm-Scheite, Restfeuchte ≤ 20 % und Heizwert ≥ 3,9 kWh/kg. Kostenlose Lieferung der folierten 2,5-SRM-Palette, Versand innerhalb von 48 Werktagen.",
  },
  "melange-de-bois-durs-40cm-palette-de-27-steres": {
    shortSummary:
      "Kammergetrocknetes Hartholz in 40 cm. Schnelle Entzündung, langanhaltende Glut und optimaler Wirkungsgrad.",
    description:
      "Jede Palette mit 2,7 SRM enthält gespaltene und weitgehend entrindete 40-cm-Scheite – ausgewählt für besonders saubere Verbrennung. Kostenlose Lieferung in die Schweiz, nach Frankreich, Belgien, Deutschland und Norwegen.",
  },
  "melange-de-bois-durs-1m-palette-de-2-steres": {
    shortSummary:
      "1-Meter-Hartholzscheite für Holzheizkessel oder individuellen Zuschnitt auf Wunschmaß.",
    description:
      "Palette mit 2 SRM aus kalibrierten und getrockneten 1-m-Scheiten (Restfeuchte ≤ 20 %). Ideal für Holzvergaser- und Zentralheizkessel oder zum Zusägen auf Ihr eigenes Format. Kostenlose Lieferung.",
  },
  "melange-de-bois-durs-33cm-palette-de-29-steres": {
    shortSummary:
      "Das vielseitigste Format (33 cm) im Hartholz-Mix – sofort ofenfertig und brennbar.",
    description:
      "Palette mit 2,9 SRM in 33-cm-Scheiten, passend für die meisten Kaminöfen und Kamineinsätze. Kontrollierte Trocknung ≤ 20 %, kostenlose Lieferung innerhalb von 48 Werktagen.",
  },
  "melange-de-bois-durs-25cm-palette-de-33-steres": {
    shortSummary:
      "Kurze 25-cm-Scheite für kompakte Öfen und kleine Feuerräume. Großzügige 3,3-SRM-Palette.",
    description:
      "Großzügige Palette mit 3,3 SRM in 25-cm-Scheiten. 100 % französischer Mix aus Eiche, Hainbuche, Buche und Esche, getrocknet für schnelles Anzünden ohne übermäßige Rauchentwicklung.",
  },
  "melange-de-bois-durs-30cm-palette-de-3-steres": {
    shortSummary:
      "Palette mit 3 SRM in 30-cm-Scheiten, kerngetrocknet und sofort einsatzbereit.",
    description:
      "30-cm-Scheite aus nachhaltig bewirtschafteten französischen Wäldern. Lange Brenndauer, kräftige Glut und kostenlose Lieferung auf folierter Palette.",
  },
  "bois-de-chauffage-30cm-palette-17-stere-100-hetre": {
    shortSummary:
      "100 % reines Buchenholz in 30-cm-Scheiten, kammergetrocknet und sofort ofenfertig. Palette 1,7 SRM (1 RM) foliert.",
    description:
      "Buche, das edle Brennholz schlechthin: dichtes Hartholz mit ruhiger, heller Flamme, leicht anzuzünden und mit ergiebiger, langanhaltender Glut. Kammergetrocknet (≤ 18 % Restfeuchte) für rückstandsarme Verbrennung. Kostenlose Lieferung.",
  },
  "bois-de-chauffage-30cm-palette-3-steres-100-hetre": {
    shortSummary:
      "100 % reines Buchenholz in 30-cm-Scheiten, kammergetrocknet und sofort brennbar. Große 3-SRM-Palette.",
    description:
      "Großformat 3 SRM aus 100 % kammergetrockneter Buche (Restfeuchte ≤ 18 %). Kräftige Flamme, langanhaltende Glut und maximaler Wirkungsgrad für Ofen, Einsatz oder Kamin. Kostenlose Lieferung in der Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
  },
  "buches-de-jour-premium": {
    shortSummary:
      "Hochverdichtete Premium-Tag-Holzbriketts (< 8 % Feuchte, > 4,9 kWh/kg) in recycelbaren Kartons. Kostenlose Lieferung in CH, FR, BE, DE & NO.",
    description:
      "Dank unbehandelter Eichen- und Buchensägespäne erreichen unsere Premium-Tag-Holzbriketts eine Restfeuchte unter 8 % – weniger als halb so feucht wie herkömmliches Scheitholz.\n\nVorteile im Überblick:\n• Heizwert über 4,9 kWh/kg und besonders schnelle Wärmeentwicklung.\n• Nahezu vollständige Verbrennung (< 1 % Asche) für dauerhaft saubere Sichtscheiben und Ofenrohre.\n• Brenndauer von 1,5 bis 2,5 Stunden (bis zu 3 h in modernen Öfen) – geeignet für Kaminöfen, Einsätze, Kamine und Heizkessel.\n• Saubere Verpackung in 80 Kartons à 6 Briketts (12 kg) auf folierter Palette (4× weniger Platzbedarf).\n\nKostenlose Lieferung auf folierter Palette in der Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
  },
  "buches-confort-pas-cher": {
    shortSummary:
      "Wirtschaftliches Pressholz für die ganze Heizsaison: Restfeuchte < 10 %, Heizwert > 4,6 kWh/kg. Palette à 96 Packs versandkostenfrei.",
    description:
      "Die Confort-Holzbriketts bieten zuverlässige Heizleistung zum günstigen Preis für das tägliche Heizen.\n\nWichtigste Merkmale:\n• 100 % unbehandeltes Laubholz, heißverpresst ohne Klebstoffe oder Bindemittel.\n• Restfeuchte unter 10 % und Heizwert > 4,6 kWh/kg für müheloses Anfeuern.\n• Kompakte Palette mit 96 handlichen 5er-Packs – platzsparend und sauber in der Garage zu lagern.\n• Weniger als 1,5 % Ascheanteil nach der Verbrennung.\n\nKostenlose Lieferung in der Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
  },
  "briquette-de-bois-compresse-100-chene": {
    shortSummary:
      "Kompakte 16-cm-Briketts (100 % Eiche, < 8 % Feuchte, > 4,8 kWh/kg), ideal für kompakte Öfen und Kamineinsätze.",
    description:
      "Unsere rechteckigen 100 % Eichen-Holzbriketts sind speziell für kompakte Kaminöfen, Einsätze und kleine Feuerräume konzipiert.\n\nWesentliche Vorteile:\n• Kompaktes Format 16 × 7 × 10 cm, perfekt stapelbar ohne Platzverlust.\n• Restfeuchte < 8 % und Heizwert über 4,8 kWh/kg.\n• Saubere Verbrennung mit hohem Wirkungsgrad ganz ohne chemische Zusätze.\n• Komplette Palette mit 108 Packs à 8 Briketts (8,9 kg pro Pack).\n\nKostenlose Lieferung in der Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
  },
  "buches-de-nuit-longue-duree": {
    shortSummary:
      "Langsame Verbrennung von 6 bis 8 Stunden für anhaltende Glut über Nacht ohne Nachlegen (< 8 % Feuchte, > 4,8 kWh/kg).",
    description:
      "Speziell für den späten Abend entwickelt, halten unsere Nacht-Holzbriketts eine ruhige Glut und konstante Grundwärme über 6 bis 8 Stunden.\n\nIdeal in Kombination mit Tag-Briketts:\n• 6 bis 8 Stunden Glutdauer je nach Ofen oder Einsatz: morgens finden Sie noch heiße Glut zum einfachen Nachfeuern.\n• Hoher Anteil an naturbelassenen, verdichteten Rinden – ganz ohne Zusatzstoffe.\n• Restfeuchte < 8 % und Heizwert über 4,8 kWh/kg.\n• Palette mit 128 Packs à 5 Briketts (7,5 kg pro Pack).\n\nKostenlose Lieferung in der Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
  },
};

const NB_PRODUCT_COPY: Record<string, LocalizedCopy> = {
  "melange-de-bois-durs-45cm-palette-de-26-steres": {
    shortSummary:
      "Blandet løvved av høy kvalitet: eik, agnbøk, ask og bøk. Sikrer maksimal varmeeffekt i vedovnen din.",
    description:
      "100 % fransk løvved fra bærekraftig drevne skoger. Hver pall består av kalibrerte 45 cm vedkubber som kontrolleres før utsending for lang brenntid, jevn glør og minimal soting. Gratis levering på plastemballert pall.",
  },
  "melange-de-bois-durs-50cm-palette-de-25-steres": {
    shortSummary:
      "Blandet løvved av eik, agnbøk, ask og bøk. 50 cm vedkubber ideelle for store peiser og kjeler.",
    description:
      "100 % løvved fra bærekraftig skogbruk. Kalibrerte 50 cm vedkubber, fuktighet ≤ 20 % og brennverdi ≥ 3,9 kWh/kg. Gratis levering på pakket pall (2,5 favn/SRM), sendes innen 48 virketimer.",
  },
  "melange-de-bois-durs-40cm-palette-de-27-steres": {
    shortSummary:
      "Kjerne-tørket løvved i 40 cm. Rask opptenning, langvarig glør og høy varmeeffekt.",
    description:
      "Hver pall med 2,7 rommeter inneholder kløyvde og i stor grad avbarkede 40 cm kubber for ren forbrenning og lite sot. Gratis levering til Sveits, Frankrike, Belgia, Tyskland og Norge.",
  },
  "melange-de-bois-durs-1m-palette-de-2-steres": {
    shortSummary:
      "1-meters løvvedkubber for vedkjeler eller egen kapping etter ønsket lengde.",
    description:
      "Pall med 2 rommeter i tørre, kalibrerte 1-meters kubber (fuktighet ≤ 20 %). Ideell til vedkjeler eller når du ønsker å kappe kubbene selv. Gratis levering.",
  },
  "melange-de-bois-durs-33cm-palette-de-29-steres": {
    shortSummary:
      "Det mest allsidige formatet (33 cm) i hard løvvedblanding – klar til fyring umiddelbart.",
    description:
      "Pall med 2,9 rommeter i 33 cm vedkubber som passer de fleste vedovner og peisinnsatser. Kontrollert tørking ≤ 20 %, gratis levering innen 48 virketimer.",
  },
  "melange-de-bois-durs-25cm-palette-de-33-steres": {
    shortSummary:
      "Korte 25 cm vedkubber for mindre ovner og kompakte brennkamre. Stor pall på 3,3 rommeter.",
    description:
      "Stor pall på 3,3 rommeter i 25 cm vedkubber. Blanding av eik, agnbøk, bøk og ask, godt tørket for rask tenning uten unødig røyk.",
  },
  "melange-de-bois-durs-30cm-palette-de-3-steres": {
    shortSummary:
      "Pall med 3 rommeter i 30 cm vedkubber – grundig tørket og fyringsklar.",
    description:
      "30 cm vedkubber fra bærekraftig skogbruk. Lang brenntid, kraftig glør og gratis levering på plastemballert pall.",
  },
  "bois-de-chauffage-30cm-palette-17-stere-100-hetre": {
    shortSummary:
      "100 % ren bøk i 30 cm vedkubber, ovnstørket og fyringsklar umiddelbart. Pall 1,7 rommeter (1 RM).",
    description:
      "Bøk regnes som det fremste fyringsvirket: tungt løvtre med livlig, jevn flamme som tenner lett og gir rikelig, langvarig glør. Ovnstørket (≤ 18 % fuktighet) for ren forbrenning uten soting. Gratis levering.",
  },
  "bois-de-chauffage-30cm-palette-3-steres-100-hetre": {
    shortSummary:
      "100 % ren bøk i 30 cm vedkubber, ovnstørket og fyringsklar. Stor pall på 3 rommeter.",
    description:
      "Stort format på 3 rommeter i 100 % ovnstørket bøk (fuktighet ≤ 18 %). Jevn flamme, langvarig glør og topp utnyttelse i vedovn, innsats eller peis. Gratis levering til Sveits, Frankrike, Belgia, Tyskland og Norge.",
  },
  "buches-de-jour-premium": {
    shortSummary:
      "Høykomprimerte premium dagbriketter (< 8 % fuktighet, > 4,9 kWh/kg) i resirkulerbare esker. Gratis levering i CH, FR, BE, DE & NO.",
    description:
      "Takket være ubehandlet sagflis fra eik og bøk har våre premium dagbriketter under 8 % fuktighet – over dobbelt så tørt som vanlig ved.\n\nViktigste fordeler:\n• Brennverdi over 4,9 kWh/kg med rask varmeutvikling.\n• Nærmest fullstendig forbrenning (< 1 % aske) som holder ovnsglass og røykrør rene.\n• Brenntid fra 1,5 til 2,5 timer (opptil 3 timer i nyere ovner) for vedovner, peisinnsatser og kjeler.\n• Ren og praktisk pakking i 80 esker à 6 briketter (12 kg) på plastemballert pall (4× mindre plassbehov).\n\nGratis levering på pakket pall til Sveits, Frankrike, Belgia, Tyskland og Norge.",
  },
  "buches-confort-pas-cher": {
    shortSummary:
      "Prisgunstig komprimert brensel for hele fyringssesongen: fuktighet < 10 %, brennverdi > 4,6 kWh/kg. Pall med 96 pakker sendes gratis.",
    description:
      "Confort-brikettene gir høy ytelse til en gunstig pris for daglig oppvarming.\n\nHovedegenskaper:\n• 100 % ubehandlet løvtre, varmkomprimert uten lim eller tilsetningsstoffer.\n• Fuktighet under 10 % og brennverdi > 4,6 kWh/kg for enkel opptenning.\n• Kompakt pall med 96 pakker à 5 briketter – lett å håndtere og lagre tørt i garasjen.\n• Under 1,5 % askeinnhold etter forbrenning.\n\nGratis levering til Sveits, Frankrike, Belgia, Tyskland og Norge.",
  },
  "briquette-de-bois-compresse-100-chene": {
    shortSummary:
      "Kompakte 16 cm briketter (100 % eik, < 8 % fuktighet, > 4,8 kWh/kg) – ideelle til kompakte ovner og peiser.",
    description:
      "Våre rektangulære briketter av 100 % eik er tilpasset kompakte vedovner og mindre peisinnsatser som krever enkel håndtering.\n\nStore fordeler:\n• Kompakt format 16 × 7 × 10 cm som stables effektivt uten plassvinn.\n• Fuktighet < 8 % og brennverdi over 4,8 kWh/kg.\n• Ren forbrenning med høy effekt uten kjemiske tilsetninger.\n• Komplett pall med 108 pakker à 8 briketter (8,9 kg per pakke).\n\nGratis levering til Sveits, Frankrike, Belgia, Tyskland og Norge.",
  },
  "buches-de-nuit-longue-duree": {
    shortSummary:
      "Langsom forbrenning i 6 til 8 timer som holder glørne levende hele natten (< 8 % fuktighet, > 4,8 kWh/kg).",
    description:
      "Utviklet spesielt for sen kveldsfyring – nattbrikettene opprettholder en rolig forbrenning og varme glør i 6 til 8 timer.\n\nDerfor bør de kombineres med dagbriketter:\n• 6 til 8 timers gløtid avhengig av ovn: gjør det enkelt å tenne opp igjen om morgenen.\n• Rike på naturlig komprimert bark – helt uten lim eller tilsetningsstoffer.\n• Fuktighet < 8 % og brennverdi over 4,8 kWh/kg.\n• Pall med 128 pakker à 5 briketter (7,5 kg per pakke).\n\nGratis levering til Sveits, Frankrike, Belgia, Tyskland og Norge.",
  },
};

const SPEC_EXACT_MAP: Record<string, { de: string; nb: string }> = {
  // Essence
  "100% feuillus durs : chêne – charme – hêtre – frêne": {
    de: "100 % Hartholz: Eiche – Hainbuche – Buche – Esche",
    nb: "100 % hard løvved: eik – agnbøk – bøk – ask",
  },
  "100 % hêtre": {
    de: "100 % Buche",
    nb: "100 % bøk",
  },
  "100 % feuillus (chêne et hêtre)": {
    de: "100 % Laubholz (Eiche und Buche)",
    nb: "100 % løvtre (eik og bøk)",
  },
  "100 % feuillus naturels": {
    de: "100 % naturbelassenes Laubholz",
    nb: "100 % naturlig løvtre",
  },
  "100 % Chêne": {
    de: "100 % Eiche",
    nb: "100 % eik",
  },
  "Écorces & feuillus durs compressés": {
    de: "Verdichtete Rinde & Hartholz",
    nb: "Komprimert bark og løvtre",
  },
  // Drying
  "Séchage contrôlé": {
    de: "Kontrollierte Trocknung",
    nb: "Kontrollert tørking",
  },
  "Séché au four (prêt à l'emploi)": {
    de: "Kammergetrocknet (sofort brennbar)",
    nb: "Ovnstørket (fyringsklar)",
  },
  "Compression à chaud haute densité": {
    de: "Hochverdichtete Heißpressung",
    nb: "Høykomprimert varmpressing",
  },
  "Compression à chaud": {
    de: "Heißpressung",
    nb: "Varmpressing",
  },
  "Haute densité — Chêne pur": {
    de: "Hohe Dichte — Reine Eiche",
    nb: "Høy tetthet — Ren eik",
  },
  "Compression lente combustion": {
    de: "Langsam-Verbrennungspressung",
    nb: "Komprimering for langsom forbrenning",
  },
  // Quality
  "Groupe H1 G1": {
    de: "Gruppe H1 G1",
    nb: "Gruppe H1 G1",
  },
  "Hêtre premium séché au four": {
    de: "Premium-Buche kammergetrocknet",
    nb: "Premium bøk ovnstørket",
  },
  "Haute Qualité — Jour Premium": {
    de: "Spitzenqualität — Tag Premium",
    nb: "Høy kvalitet — Dag Premium",
  },
  "Gamme Confort économique": {
    de: "Wirtschaftliche Confort-Reihe",
    nb: "Økonomisk Confort-serie",
  },
  "100 % Chêne — Format compact": {
    de: "100 % Eiche — Kompaktformat",
    nb: "100 % eik — Kompaktformat",
  },
  "Longue durée — Spécial nuit": {
    de: "Langzeitglut — Nacht-Spezial",
    nb: "Lang brenntid — Nattspesial",
  },
  // Origin
  "100% bois français": {
    de: "100 % französisches Holz",
    nb: "100 % fransk trevirke",
  },
  "Forêts gérées durablement": {
    de: "Nachhaltig bewirtschaftete Wälder",
    nb: "Bærekraftig drevne skoger",
  },
  "France, forêts gérées durablement": {
    de: "Frankreich, nachhaltige Forstwirtschaft",
    nb: "Frankrike, bærekraftig skogbruk",
  },
  // Conditioning
  "Palette filmée": {
    de: "Folierte Palette",
    nb: "Plastemballert pall",
  },
  "Palette jetable filmée": {
    de: "Folierte Einwegpalette",
    nb: "Plastemballert engangspall",
  },
  "Palette de 80 cartons filmée": {
    de: "Folierte Palette mit 80 Kartons",
    nb: "Plastemballert pall med 80 esker",
  },
  "Palette de 96 packs filmée": {
    de: "Folierte Palette mit 96 Packs",
    nb: "Plastemballert pall med 96 pakker",
  },
  "Palette de 108 packs filmée": {
    de: "Folierte Palette mit 108 Packs",
    nb: "Plastemballert pall med 108 pakker",
  },
  "Palette de 128 packs filmée": {
    de: "Folierte Palette mit 128 Packs",
    nb: "Plastemballert pall med 128 pakker",
  },
  // Usage timing
  Immédiate: {
    de: "Sofort einsatzbereit",
    nb: "Umiddelbar",
  },
  "Immédiate (idéal en fin de soirée)": {
    de: "Sofort (ideal für den späten Abend)",
    nb: "Umiddelbar (ideell sent på kvelden)",
  },
  // Log type
  "Fendue et en grande partie écorcée": {
    de: "Gespalten und weitgehend entrindet",
    nb: "Kløyvd og i stor grad avbarket",
  },
  "Bûches 1 mètre": {
    de: "1-Meter-Scheite",
    nb: "1-meters kubber",
  },
  "Bûche fendue": {
    de: "Gespaltenes Scheitholz",
    nb: "Kløyvd ved",
  },
  "Bûches compressées cylindriques": {
    de: "Zylindrische Holzbriketts",
    nb: "Sylindriske trebriketter",
  },
  "Bûches densifiées cylindriques": {
    de: "Zylindrische Pressholzbriketts",
    nb: "Sylindriske komprimerte briketter",
  },
  "Briquettes rectangulaires": {
    de: "Rechteckige Holzbriketts",
    nb: "Rektangulære trebriketter",
  },
  "Bûches de nuit à base d'écorces": {
    de: "Nacht-Briketts auf Rindenbasis",
    nb: "Nattbriketter basert på bark",
  },
  // Burn duration / combustion
  "1h30 à 2h30 selon l'appareil": {
    de: "1,5 bis 2,5 Std. je nach Ofen",
    nb: "1,5 til 2,5 t avhengig av ovn",
  },
  "1h30 en moyenne": {
    de: "Durchschnittlich 1,5 Std.",
    nb: "Ca. 1,5 time i snitt",
  },
  "De 6 h à 8 h selon l'appareil": {
    de: "6 bis 8 Std. je nach Ofen",
    nb: "6 til 8 t avhengig av ovn",
  },
  // Section dimensions
  "Diamètre 8,5 cm": {
    de: "Durchmesser 8,5 cm",
    nb: "Diameter 8,5 cm",
  },
  "Diamètre 7,5 cm": {
    de: "Durchmesser 7,5 cm",
    nb: "Diameter 7,5 cm",
  },
  "Section rectangulaire 7 x 10 cm": {
    de: "Rechteckprofil 7 × 10 cm",
    nb: "Rektangulær 7 × 10 cm",
  },
  // Composition
  "Sciure et copeaux non traités issus du recyclage de bois sec (90 % chêne, 10 % hêtre)": {
    de: "Unbehandelte Säge- und Hobelspäne aus trockenem Recyclingholz (90 % Eiche, 10 % Buche)",
    nb: "Ubehandlet sagflis og spon fra tørt resirkulert treverk (90 % eik, 10 % bøk)",
  },
  "Sciure et copeaux non traités issus de la récupération de chutes de bois sec": {
    de: "Unbehandelte Säge- und Hobelspäne aus trockenen Holzresten",
    nb: "Ubehandlet sagflis og spon fra tørt kappavfall",
  },
  "Sciure et copeaux de chêne non traités + fibres de Miscanthus": {
    de: "Unbehandelte Eichenspäne + Miscanthusfasern",
    nb: "Ubehandlet eikeflis + elefantgressfiber (Miscanthus)",
  },
  "Écorces, sciure et copeaux non traités issus de la récupération": {
    de: "Unbehandelte Rinden, Sägespäne und Holzspäne aus Reststoffen",
    nb: "Ubehandlet bark, sagflis og spon fra gjenvinning",
  },
  // Additives
  "Zéro additif, 100 % naturel (sans colle ni liant)": {
    de: "Ohne Zusatzstoffe, 100 % naturbelassen (ohne Klebstoff oder Bindemittel)",
    nb: "Ingen tilsetningsstoffer, 100 % naturlig (uten lim eller bindemiddel)",
  },
  "Zéro additif, 100 % naturel": {
    de: "Ohne Zusatzstoffe, 100 % naturbelassen",
    nb: "Ingen tilsetningsstoffer, 100 % naturlig",
  },
  // Pallet & package capacity / weights / wrapping
  "80 colis (équivalent ~5 stères)": {
    de: "80 Kartons (entspricht ~5 SRM Scheitholz)",
    nb: "80 esker (tilsvarer ~5 rommeter ved)",
  },
  "96 colis (packs de 5 bûches)": {
    de: "96 Packs (je 5 Briketts)",
    nb: "96 pakker (pakker à 5 briketter)",
  },
  "108 packs (864 briquettes)": {
    de: "108 Packs (864 Briketts)",
    nb: "108 pakker (864 briketter)",
  },
  "128 packs (640 bûches)": {
    de: "128 Packs (640 Briketts)",
    nb: "128 pakker (640 briketter)",
  },
  "960 kg (12 kg / colis)": {
    de: "960 kg (12 kg / Karton)",
    nb: "960 kg (12 kg / eske)",
  },
  "~925 kg (~9,65 kg / pack)": {
    de: "~925 kg (~9,65 kg / Pack)",
    nb: "~925 kg (~9,65 kg / pakke)",
  },
  "961 kg (8,9 kg / pack)": {
    de: "961 kg (8,9 kg / Pack)",
    nb: "961 kg (8,9 kg / pakke)",
  },
  "960 kg (7,5 kg / pack)": {
    de: "960 kg (7,5 kg / Pack)",
    nb: "960 kg (7,5 kg / pakke)",
  },
  "~9,65 kg par pack": {
    de: "~9,65 kg pro Pack",
    nb: "~9,65 kg per pakke",
  },
  "8,9 kg par pack": {
    de: "8,9 kg pro Pack",
    nb: "8,9 kg per pakke",
  },
  "6 bûches par carton": {
    de: "6 Briketts pro Karton",
    nb: "6 briketter per eske",
  },
  "5 bûches par pack": {
    de: "5 Briketts pro Pack",
    nb: "5 briketter per pakke",
  },
  "8 briquettes par pack": {
    de: "8 Briketts pro Pack",
    nb: "8 briketter per pakke",
  },
  "Carton 100 % recyclé et recyclable": {
    de: "100 % recycelter & recycelbarer Karton",
    nb: "100 % resirkulert og resirkulerbar pappeske",
  },
  "Polyéthylène 50 % recyclé et 100 % recyclable": {
    de: "Polyethylen 50 % recycelt & 100 % recycelbar",
    nb: "Polyetylen 50 % resirkulert og 100 % resirkulerbart",
  },
  "Film compact recyclable": {
    de: "Kompakte recycelbare Folie",
    nb: "Kompakt resirkulerbar plastfilm",
  },
  // Storage advice
  "Au sec, dans un local fermé (garage ou abri ventilé)": {
    de: "Trocken in einem geschlossenen Raum lagern (Garage oder belüfteter Unterstand)",
    nb: "Tørt i et lukket rom (garasje eller ventilert bod)",
  },
  "Au sec, dans un local fermé (garage par exemple)": {
    de: "Trocken in einem geschlossenen Raum (z. B. Garage)",
    nb: "Tørt i et lukket rom (for eksempel garasje)",
  },
  "À stocker dans un endroit ventilé ou dans un abri fermé": {
    de: "An einem belüfteten Ort oder in einem geschlossenen Lager aufbewahren",
    nb: "Lagres på et ventilert sted eller i en lukket bod",
  },
  // PCI variants
  "PCI > 4,9 kWh/kg": {
    de: "Heizwert > 4,9 kWh/kg",
    nb: "Brennverdi > 4,9 kWh/kg",
  },
  "PCI > 4,6 kWh/kg": {
    de: "Heizwert > 4,6 kWh/kg",
    nb: "Brennverdi > 4,6 kWh/kg",
  },
  "Supérieur à 4,8 kWh/kg": {
    de: "Über 4,8 kWh/kg",
    nb: "Over 4,8 kWh/kg",
  },
};

function translateSpecField(
  value: string | null | undefined,
  language: SupportedLanguage,
): string | null {
  if (!value) return null;
  if (language === "fr") return value;

  const trimmed = value.trim();
  const exact = SPEC_EXACT_MAP[trimmed];
  if (exact) return exact[language];

  if (language === "de") {
    return trimmed
      .replace(/stères?/gi, "SRM")
      .replace(/stère/gi, "SRM")
      .replace(/(\d+)\s+colis/gi, "$1 Kartons")
      .replace(/(\d+)\s+packs?/gi, "$1 Packs")
      .replace(/(\d+)\s+cartons?/gi, "$1 Kartons")
      .replace(/env\./gi, "ca.")
      .replace(/par pack/gi, "pro Pack")
      .replace(/par carton/gi, "pro Karton");
  }

  return trimmed
    .replace(/stères?/gi, "rommeter")
    .replace(/stère/gi, "rommeter")
    .replace(/(\d+)\s+colis/gi, "$1 esker")
    .replace(/(\d+)\s+packs?/gi, "$1 pakker")
    .replace(/(\d+)\s+cartons?/gi, "$1 esker")
    .replace(/env\./gi, "ca.")
    .replace(/par pack/gi, "per pakke")
    .replace(/par carton/gi, "per eske");
}

function translateProductName(name: string, language: SupportedLanguage): string {
  if (language === "fr") return name;
  if (language === "de") {
    return name
      .replace(/Mélange de bois durs/gi, "Hartholz-Mix")
      .replace(/Bois de chauffage/gi, "Brennholz")
      .replace(/Palette de/gi, "Palette")
      .replace(/Palette/gi, "Palette")
      .replace(/stères?/gi, "SRM")
      .replace(/100\s*%\s*Hêtre/gi, "100 % Buche")
      .replace(/Bûches de jour premium/gi, "Premium Tag-Holzbriketts")
      .replace(/Bûches Confort pas cher/gi, "Confort Holzbriketts Sparpack")
      .replace(
        /Briquette de bois compressé 100\s*%\s*Chêne/gi,
        "Holzbriketts 100 % Eiche",
      )
      .replace(/Bûches de nuit longue durée/gi, "Langzeit-Nacht-Holzbriketts");
  }
  return name
    .replace(/Mélange de bois durs/gi, "Blandet løvved")
    .replace(/Bois de chauffage/gi, "Fyringsved")
    .replace(/Palette de/gi, "Pall")
    .replace(/Palette/gi, "Pall")
    .replace(/stères?/gi, "rommeter")
    .replace(/100\s*%\s*Hêtre/gi, "100 % Bøk")
    .replace(/Bûches de jour premium/gi, "Premium dagbriketter")
    .replace(/Bûches Confort pas cher/gi, "Confort vedbriketter økonomipack")
    .replace(
      /Briquette de bois compressé 100\s*%\s*Chêne/gi,
      "Trebriketter 100 % Eik",
    )
    .replace(/Bûches de nuit longue durée/gi, "Langtidsvirkende nattbriketter");
}

function translateAvailability(
  availability: string,
  language: SupportedLanguage,
): string {
  if (language === "fr") return availability;
  if (language === "de") {
    return availability
      .replace(/En stock\s*[—–-]\s*expédition rapide/i, "Auf Lager — schneller Versand")
      .replace(/En stock/i, "Auf Lager")
      .replace(/Rupture de stock/i, "Ausverkauft")
      .replace(/Rupture/i, "Ausverkauft");
  }
  return availability
    .replace(/En stock\s*[—–-]\s*expédition rapide/i, "På lager — rask utsending")
    .replace(/En stock/i, "På lager")
    .replace(/Rupture de stock/i, "Utsolgt")
    .replace(/Rupture/i, "Utsolgt");
}

function translateCategory(category: string, language: SupportedLanguage): string {
  const isCompressed = category.toLowerCase().includes("compress");
  if (language === "fr") return category;
  if (language === "de") return isCompressed ? "Pressholz / Briketts" : "Brennholz";
  return isCompressed ? "Komprimert ved / Briketter" : "Fyringsved";
}

function fallbackLongCopy(
  text: string | null | undefined,
  language: SupportedLanguage,
): string | null {
  if (!text) return null;
  if (language === "fr") return text;
  if (language === "de") {
    return text
      .replace(
        /Livraison offerte en Suisse, France, Belgique, Allemagne et Norvège\.?/gi,
        "Kostenlose Lieferung in der Schweiz, Frankreich, Belgien, Deutschland und Norwegen.",
      )
      .replace(/Livraison offerte\.?/gi, "Kostenlose Lieferung.")
      .replace(/stères?/gi, "SRM");
  }
  return text
    .replace(
      /Livraison offerte en Suisse, France, Belgique, Allemagne et Norvège\.?/gi,
      "Gratis levering til Sveits, Frankrike, Belgia, Tyskland og Norge.",
    )
    .replace(/Livraison offerte\.?/gi, "Gratis levering.")
    .replace(/stères?/gi, "rommeter");
}

export interface LocalizedProductDisplay {
  name: string;
  shortSummary: string;
  description: string | null;
  availability: string;
  category: string;
  essence: string;
  logLength: string;
  volume: string | null;
  weightApprox: string | null;
  drying: string | null;
  moistureLevel: string | null;
  pci: string | null;
  ashRate: string | null;
  quality: string | null;
  logType: string | null;
  origin: string | null;
  conditioning: string | null;
  usageTiming: string | null;
  ignitionBehavior: string | null;
  combustionPerformance: string | null;
  sectionDimension: string | null;
  composition: string | null;
  additives: string | null;
  burnDuration: string | null;
  palletDimensions: string | null;
  palletCapacity: string | null;
  packageWeight: string | null;
  packageDimensions: string | null;
  packageCapacity: string | null;
  packageWrapping: string | null;
  storageAdvice: string | null;
}

export function localizeProductDisplay(
  product: Product,
  language: SupportedLanguage,
): LocalizedProductDisplay {
  const customCopy =
    language === "de"
      ? DE_PRODUCT_COPY[product.slug]
      : language === "nb"
        ? NB_PRODUCT_COPY[product.slug]
        : undefined;

  return {
    name: customCopy?.name ?? translateProductName(product.name, language),
    shortSummary:
      customCopy?.shortSummary ??
      fallbackLongCopy(product.shortSummary, language) ??
      product.shortSummary,
    description:
      customCopy?.description ??
      fallbackLongCopy(product.description, language) ??
      product.description,
    availability: translateAvailability(product.availability, language),
    category: translateCategory(product.category, language),
    essence: translateSpecField(product.essence, language) ?? product.essence,
    logLength: translateSpecField(product.logLength, language) ?? product.logLength,
    volume: translateSpecField(product.volume, language),
    weightApprox: translateSpecField(product.weightApprox, language),
    drying: translateSpecField(product.drying, language),
    moistureLevel: translateSpecField(product.moistureLevel, language),
    pci: translateSpecField(product.pci, language),
    ashRate: translateSpecField(product.ashRate, language),
    quality: translateSpecField(product.quality, language),
    logType: translateSpecField(product.logType, language),
    origin: translateSpecField(product.origin, language),
    conditioning: translateSpecField(product.conditioning, language),
    usageTiming: translateSpecField(product.usageTiming, language),
    ignitionBehavior: translateSpecField(product.ignitionBehavior, language),
    combustionPerformance: translateSpecField(product.combustionPerformance, language),
    sectionDimension: translateSpecField(product.sectionDimension, language),
    composition: translateSpecField(product.composition, language),
    additives: translateSpecField(product.additives, language),
    burnDuration: translateSpecField(product.burnDuration, language),
    palletDimensions: translateSpecField(product.palletDimensions, language),
    palletCapacity: translateSpecField(product.palletCapacity, language),
    packageWeight: translateSpecField(product.packageWeight, language),
    packageDimensions: translateSpecField(product.packageDimensions, language),
    packageCapacity: translateSpecField(product.packageCapacity, language),
    packageWrapping: translateSpecField(product.packageWrapping, language),
    storageAdvice: translateSpecField(product.storageAdvice, language),
  };
}
