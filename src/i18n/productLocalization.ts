import type { SupportedLanguage } from "@/i18n/translations";
import type { Product } from "@/types";

export function localizeProductDisplay(
  product: Product,
  language: SupportedLanguage,
): { name: string; shortSummary: string; availability: string } {
  if (language === "fr") {
    return {
      name: product.name,
      shortSummary: product.shortSummary,
      availability: product.availability,
    };
  }

  let name = product.name;
  let shortSummary = product.shortSummary;
  let availability = product.availability;

  if (language === "de") {
    name = name
      .replace(/Mélange de bois durs/gi, "Hartholz-Mischung")
      .replace(/Bois de chauffage/gi, "Brennholz")
      .replace(/Palette de/gi, "Palette")
      .replace(/Palette/gi, "Palette")
      .replace(/stères/gi, "Ster")
      .replace(/stère/gi, "Ster")
      .replace(/100% Hêtre/gi, "100 % Buche");

    shortSummary = shortSummary
      .replace(/Composé des meilleures essences de feuillus durs.*?appareil\./i, "Aus besten Harthölzern (Eiche, Hainbuche, Esche, Buche) für maximalen Wirkungsgrad.")
      .replace(/Bois de chauffage 100 % hêtre.*?filmée\./i, "100 % kammergetrocknete Buche (30 cm), sofort brennfertig. Kostenlose Palettenlieferung.");

    availability =
      product.stock > 0 ? "Auf Lager — schneller Versand" : "Derzeit vergriffen";
  } else if (language === "nb") {
    name = name
      .replace(/Mélange de bois durs/gi, "Blandet hardt løvtre")
      .replace(/Bois de chauffage/gi, "Ovnstørket ved")
      .replace(/Palette de/gi, "Pall")
      .replace(/Palette/gi, "Pall")
      .replace(/stères/gi, "favn/pall")
      .replace(/stère/gi, "favn/pall")
      .replace(/100% Hêtre/gi, "100 % Bøk");

    shortSummary = shortSummary
      .replace(/Composé des meilleures essences de feuillus durs.*?appareil\./i, "Blanding av eik, agnbøk, ask og bøk for høy varmeeffekt og lang glør.")
      .replace(/Bois de chauffage 100 % hêtre.*?filmée\./i, "100 % ovnstørket bøk i 30 cm lengde, klar til fyring. Gratis levering på pall.");

    availability =
      product.stock > 0 ? "På lager — rask utsending" : "Midlertidig utsolgt";
  }

  return { name, shortSummary, availability };
}
