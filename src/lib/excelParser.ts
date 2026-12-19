import { resolveProductImageUrl, slugify } from "@/lib/utils";
import type { ExcelImportRowResult, ProductInput } from "@/types";

type RawRow = Record<string, unknown>;

function readCell(row: RawRow, keys: string[]): string {
  for (const key of keys) {
    if (key in row && row[key] !== undefined && row[key] !== null) {
      return String(row[key]).trim();
    }
  }
  const normalizedKeys = Object.keys(row);
  for (const target of keys) {
    const targetLower = target.toLowerCase();
    const match = normalizedKeys.find((k) => k.trim().toLowerCase() === targetLower);
    if (match && row[match] !== undefined && row[match] !== null) {
      return String(row[match]).trim();
    }
  }
  return "";
}

function parseFrenchNumber(value: string): number | null {
  if (!value) return null;
  const normalized = value.replace(/\s/g, "").replace(/CHF|€/gi, "").replace(",", ".");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function parseProductsSpreadsheet(
  file: File,
): Promise<ExcelImportRowResult[]> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("Le fichier ne contient aucune feuille exploitable.");
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<RawRow>(sheet, { defval: "" });

  if (rows.length === 0) {
    throw new Error("Le fichier est vide ou ne contient aucune ligne de produit.");
  }

  return rows.map((row, index) => {
    const rowNumber = index + 2;
    const errors: string[] = [];

    const name = readCell(row, ["Nom du produit", "Nom", "Produit", "name"]);
    if (!name) {
      errors.push("Nom du produit manquant");
    }

    const priceStr = readCell(row, ["Prix de vente (CHF)", "Prix (CHF)", "Prix de vente (€)", "Prix (€)", "Prix", "price"]);
    const priceEuros = parseFrenchNumber(priceStr);
    if (priceEuros === null || priceEuros < 0) {
      errors.push("Prix de vente (CHF) invalide ou manquant");
    }

    const compareStr = readCell(row, ["Prix barré (CHF)", "Prix barré (€)", "Prix barré", "compare_at_price"]);
    const compareEuros = parseFrenchNumber(compareStr);

    const discountRaw = readCell(row, ["Réduction (%)", "Reduction", "discount_percent"]);
    const discountParsed = parseFrenchNumber(discountRaw);
    let discountPercent: number | null = null;
    if (discountParsed !== null) {
      discountPercent =
        Math.abs(discountParsed) <= 1
          ? Math.round(Math.abs(discountParsed) * 100)
          : Math.round(Math.abs(discountParsed));
    } else if (compareEuros && priceEuros && compareEuros > priceEuros) {
      discountPercent = Math.round(((compareEuros - priceEuros) / compareEuros) * 100);
    }

    const ratingParsed = parseFrenchNumber(readCell(row, ["Note", "rating"]));
    const reviewsParsed = parseFrenchNumber(readCell(row, ["Nombre d'avis", "Avis", "reviews_count"]));
    const stockParsed = parseFrenchNumber(readCell(row, ["Stock", "Quantité", "stock"]));

    const productUrl = readCell(row, ["URL Produit", "Slug", "slug"]);
    const urlSlugPart = productUrl.split("/").filter(Boolean).pop() ?? "";
    const slug = slugify(urlSlugPart || name || `produit-${rowNumber}`);

    const rawImage = readCell(row, ["Image HD", "Image", "image_url"]);
    const imageUrl = resolveProductImageUrl(rawImage, slug);

    const shortSummary =
      readCell(row, ["Résumé court", "Résumé", "short_summary"]) ||
      `${name} — bois de chauffage prêt à brûler.`;
    const description =
      readCell(row, ["Description complète", "Description", "description"]) || shortSummary;

    if (errors.length > 0 || priceEuros === null) {
      return {
        rowNumber,
        rawName: name || `(Ligne ${rowNumber})`,
        product: null,
        errors,
      };
    }

    const availability =
      readCell(row, ["Disponibilité", "availability"]) || "En stock — expédition rapide";

    const product: ProductInput = {
      name,
      slug,
      category: readCell(row, ["Catégorie", "category"]) || "Bois de chauffage",
      priceCents: Math.round(priceEuros * 100),
      compareAtPriceCents:
        compareEuros !== null && compareEuros > 0 ? Math.round(compareEuros * 100) : null,
      discountPercent,
      rating: ratingParsed,
      reviewsCount: reviewsParsed !== null ? Math.round(reviewsParsed) : 0,
      availability,
      essence: readCell(row, ["Essence / Type de bois", "Essence", "essence"]) || "Feuillus durs",
      logLength: readCell(row, ["Longueur des bûches", "Longueur", "log_length"]) || "33 cm",
      volume: readCell(row, ["Volume / Stères", "Volume", "volume"]) || "",
      weightApprox: readCell(row, ["Poids approximatif", "Poids", "weight_approx"]) || null,
      drying: readCell(row, ["Séchage", "drying"]) || null,
      moistureLevel: readCell(row, ["Taux d'humidité", "Humidité", "moisture_level"]) || null,
      pci: readCell(row, ["PCI sur brut", "PCI", "pci"]) || null,
      ashRate: readCell(row, ["Taux de cendre", "ash_rate"]) || null,
      quality: readCell(row, ["Qualité", "quality"]) || null,
      logType: readCell(row, ["Bûche de bois", "log_type"]) || null,
      origin: readCell(row, ["Origine", "origin"]) || "100% bois français",
      conditioning: readCell(row, ["Conditionnement", "conditioning"]) || "Palette filmée",
      usageTiming: readCell(row, ["Utilisation", "usage_timing"]) || null,
      ignitionBehavior:
        readCell(row, ["Comportement à l’allumage", "Comportement à l'allumage"]) || null,
      combustionPerformance: readCell(row, ["Performance de combustion"]) || null,
      shortSummary,
      description,
      imageUrl,
      stock: stockParsed !== null ? Math.max(0, Math.round(stockParsed)) : 20,
      isActive: true,
    };

    return {
      rowNumber,
      rawName: name,
      product,
      errors: [],
    };
  });
}

export async function downloadExcelTemplate(): Promise<void> {
  const XLSX = await import("xlsx");
  const sampleRows = [
    {
      "Catégorie": "Bois de chauffage",
      "Nom du produit": "Mélange de bois durs – 33cm – Palette de 2 stères",
      "Prix de vente (CHF)": 107,
      "Prix barré (CHF)": 148,
      "Réduction (%)": 28,
      "Disponibilité": "En stock — expédition rapide",
      "Essence / Type de bois": "100% feuillus durs : chêne – charme – hêtre – frêne",
      "Longueur des bûches": "33 cm",
      "Volume / Stères": "2 stères",
      "Séchage": "Séchage contrôlé",
      "Taux d'humidité": "≤ 20%",
      "Conditionnement": "Palette filmée",
      "Origine": "100% bois français",
      "Stock": 20,
      "Résumé court": "Bois de chauffage sec prêt à brûler, livraison offerte.",
      "Description complète": "Palette de 2 stères en bûches de 33 cm séchées à cœur.",
      "Image HD": "/products/melange-de-bois-durs-33cm-palette-de-29-steres-1.avif",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Produits");
  XLSX.writeFile(workbook, "modele-produits-bois-premium.xlsx");
}
