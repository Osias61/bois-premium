import type { PackagingOption, Product } from "@/types";

export interface CustomPackQuote {
  packCount: number;
  totalCents: number;
  unitPriceCents: number;
  weightKg: number;
  unitLabel: string;
  referenceTier: PackagingOption;
  cappedToTier: PackagingOption | null;
  exactTierMatch: PackagingOption | null;
}

/**
 * Retourne les options de conditionnement triées par nombre de packs croissant.
 */
export function getSortedPackagingOptions(product: Product): PackagingOption[] {
  const opts = product.packagingOptions ?? [];
  return [...opts].sort((a, b) => a.packCount - b.packCount);
}

/**
 * Retourne le conditionnement sélectionné par défaut (l'option d'entrée la plus accessible).
 */
export function getDefaultPackagingOption(product: Product): PackagingOption | null {
  const sorted = getSortedPackagingOptions(product);
  if (sorted.length === 0) return null;
  return sorted[0];
}

/**
 * Retourne le prix minimum réel du produit (plus petite option de conditionnement ou prix unitaire).
 */
export function getEffectiveMinPriceCents(product: Product): number {
  const sorted = getSortedPackagingOptions(product);
  if (sorted.length > 0) return sorted[0].priceCents;
  return product.priceCents;
}

/**
 * Formate l'unité au singulier ou au pluriel ("pack" / "packs", "carton" / "cartons").
 */
export function formatPackUnitLabel(unitLabel: string, count: number): string {
  const clean = unitLabel.trim() || "pack";
  if (count <= 1) return clean;
  return clean.endsWith("s") ? clean : `${clean}s`;
}

/**
 * Calcule le tarif et le poids exacts pour un nombre personnalisé de packs / cartons.
 * Identique à la fonction SQL `public.resolve_compressed_item_pricing` côté Supabase.
 */
export function calculateCustomPackQuote(
  options: PackagingOption[],
  requestedPackCount: number,
): CustomPackQuote | null {
  if (!options || options.length === 0) return null;

  const sorted = [...options].sort((a, b) => a.packCount - b.packCount);
  const packCount = Math.max(1, Math.min(500, Math.round(requestedPackCount)));

  const exactTierMatch = sorted.find((opt) => opt.packCount === packCount) ?? null;
  if (exactTierMatch) {
    return {
      packCount,
      totalCents: exactTierMatch.priceCents,
      unitPriceCents: Math.round(exactTierMatch.priceCents / exactTierMatch.packCount),
      weightKg: exactTierMatch.weightKg,
      unitLabel: exactTierMatch.unitLabel,
      referenceTier: exactTierMatch,
      cappedToTier: null,
      exactTierMatch,
    };
  }

  let referenceTier = sorted[0];
  for (const opt of sorted) {
    if (opt.packCount <= packCount) {
      referenceTier = opt;
    }
  }

  const tierPacks = Math.max(1, referenceTier.packCount);
  let totalCents = Math.round((referenceTier.priceCents * packCount) / tierPacks);

  const nextHigherTier = sorted.find((opt) => opt.packCount > packCount) ?? null;
  let cappedToTier: PackagingOption | null = null;
  if (nextHigherTier && nextHigherTier.priceCents < totalCents) {
    totalCents = nextHigherTier.priceCents;
    cappedToTier = nextHigherTier;
  }

  const weightKg = Math.round((referenceTier.weightKg * packCount) / tierPacks);
  const unitPriceCents = Math.round(totalCents / packCount);

  return {
    packCount,
    totalCents,
    unitPriceCents,
    weightKg,
    unitLabel: referenceTier.unitLabel,
    referenceTier,
    cappedToTier,
    exactTierMatch: null,
  };
}
