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

export function localizeProductDisplay(
  product: Product,
  language: SupportedLanguage,
): { name: string; shortSummary: string; availability: string; category: string } {
  if (language === "fr") {
    return {
      name: product.name,
      shortSummary: product.shortSummary,
      availability: product.availability,
      category: product.category,
    };
  }

  let name = product.name;
  let shortSummary = product.shortSummary;
  let availability = product.availability;
  let category = product.category;
  const isCompressed = product.category.toLowerCase().includes("compress");

  if (language === "de") {
    category = isCompressed ? "Holzbriketts" : "Brennholz";
    name = name
      .replace(/Mélange de bois durs/gi, "Hartholz-Mischung")
      .replace(/Bois de chauffage/gi, "Brennholz")
      .replace(/Palette de/gi, "Palette")
      .replace(/Palette/gi, "Palette")
      .replace(/stères/gi, "Ster")
      .replace(/stère/gi, "Ster")
      .replace(/100% Hêtre/gi, "100 % Buche")
      .replace(/Bûches de jour premium/gi, "Premium-Tagbriketts")
      .replace(/Bûches Confort pas cher/gi, "Komfort-Holzbriketts Sparangebot")
      .replace(/Briquette de bois compressé 100% Chêne/gi, "100 % Eichen-Holzbriketts")
      .replace(/Bûches de nuit longue durée/gi, "Nachtbriketts (6–8 Std. Brenndauer)");

    shortSummary = shortSummary
      .replace(/Composé des meilleures essences de feuillus durs.*?appareil\./i, "Aus besten Harthölzern (Eiche, Hainbuche, Esche, Buche) für maximalen Wirkungsgrad.")
      .replace(/Bois de chauffage 100 % hêtre.*?filmée\./i, "100 % kammergetrocknete Buche (30 cm), sofort brennfertig. Kostenlose Palettenlieferung.")
      .replace(/Bûches densifiées haute qualité.*?Norvège\./i, "Hochwertige Tagbriketts (Restfeuchte < 8 %, Heizwert > 4,9 kWh/kg) im Recyclingkarton. Gratis Lieferung (CH, FR, BE, DE, NO).")
      .replace(/La solution bois compressé économique.*?gratuitement\./i, "Preiswerte Hartholz-Briketts für die gesamte Heizsaison (< 10 % Restfeuchte, > 4,6 kWh/kg). Palette mit 96 Packs gratis geliefert.")
      .replace(/Format pavé compact.*?compacts\./i, "Kompaktes Rechteck-Brikett aus 100 % Eiche (16 cm, < 8 % Feuchte, > 4,8 kWh/kg) ideal für kleinere Öfen & Kamine.")
      .replace(/Combustion lente 6 à 8 heures.*?kWh\/kg\./i, "Langsame Glutdauer von 6 bis 8 Stunden für die ganze Nacht ohne Nachlegen (< 8 % Restfeuchte, > 4,8 kWh/kg).");

    availability =
      product.stock > 0 ? "Auf Lager — schneller Versand" : "Derzeit vergriffen";
  } else if (language === "nb") {
    category = isCompressed ? "Komprimert ved" : "Ved & Brensel";
    name = name
      .replace(/Mélange de bois durs/gi, "Blandet hardt løvtre")
      .replace(/Bois de chauffage/gi, "Ovnstørket ved")
      .replace(/Palette de/gi, "Pall")
      .replace(/Palette/gi, "Pall")
      .replace(/stères/gi, "favn/pall")
      .replace(/stère/gi, "favn/pall")
      .replace(/100% Hêtre/gi, "100 % Bøk")
      .replace(/Bûches de jour premium/gi, "Premium dagved-kubber")
      .replace(/Bûches Confort pas cher/gi, "Komfort-briketter til lavpris")
      .replace(/Briquette de bois compressé 100% Chêne/gi, "100 % Eikebriketter")
      .replace(/Bûches de nuit longue durée/gi, "Langvarige nattkubber (6–8 timer)");

    shortSummary = shortSummary
      .replace(/Composé des meilleures essences de feuillus durs.*?appareil\./i, "Blanding av eik, agnbøk, ask og bøk for høy varmeeffekt og lang glør.")
      .replace(/Bois de chauffage 100 % hêtre.*?filmée\./i, "100 % ovnstørket bøk i 30 cm lengde, klar til fyring. Gratis levering på pall.")
      .replace(/Bûches densifiées haute qualité.*?Norvège\./i, "Høyeffektive komprimerte dagkubber (< 8 % fuktighet, > 4,9 kWh/kg) i resirkulerbare esker. Gratis levering i CH, NO, FR, BE, DE.")
      .replace(/La solution bois compressé économique.*?gratuitement\./i, "Prisgunstige komprimerte vedkubber for hele vintersesongen (< 10 % fuktighet, > 4,6 kWh/kg). Gratis levering på pall.")
      .replace(/Format pavé compact.*?compacts\./i, "Kompakte 100 % eikebriketter (16 cm, < 8 % fuktighet, > 4,8 kWh/kg) ideelle for mindre ovner og peiser.")
      .replace(/Combustion lente 6 à 8 heures.*?kWh\/kg\./i, "Langsom forbrenning i 6 til 8 timer som holder glørne varme gjennom hele natten (< 8 % fuktighet, > 4,8 kWh/kg).");

    availability =
      product.stock > 0 ? "På lager — rask utsending" : "Midlertidig utsolgt";
  }

  return { name, shortSummary, availability, category };
}
