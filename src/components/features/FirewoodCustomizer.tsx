import { useMemo } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { localizeProductDisplay } from "@/i18n/productLocalization";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

interface FirewoodCustomizerProps {
  currentProduct: Product;
  catalog: Product[];
  onSelectProduct: (next: Product) => void;
}

/** Parse a log length string like "45 cm (±5%)" or "1 m (±5%)" into centimeters for sorting. */
function parseLengthCm(raw: string): number {
  const normalized = raw.toLowerCase().replace(",", ".");
  const match = normalized.match(/(\d+(?:\.\d+)?)\s*(m|cm)\b/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const val = Number.parseFloat(match[1]);
  return match[2] === "m" ? val * 100 : val;
}

/** Parse a volume string like "2,6 stères" or "1,7 stère (1 RM)" into a numeric value for sorting. */
function parseVolumeValue(raw: string | null): number {
  if (!raw) return Number.MAX_SAFE_INTEGER;
  const match = raw.replace(",", ".").match(/(\d+(?:\.\d+)?)/);
  return match ? Number.parseFloat(match[1]) : Number.MAX_SAFE_INTEGER;
}

/** Strip tolerance/parenthetical notes from length or volume labels for compact pills. */
function stripParenthetical(raw: string): string {
  return raw.replace(/\s*\([^)]*\)/g, "").trim();
}

/** Keep essence labels concise in selector pills while preserving localized wording. */
function formatEssenceLabel(localizedEssence: string): string {
  const colonIdx = localizedEssence.indexOf(":");
  if (colonIdx > 0) {
    return localizedEssence.slice(0, colonIdx).trim();
  }
  return localizedEssence.trim();
}

export function FirewoodCustomizer({
  currentProduct,
  catalog,
  onSelectProduct,
}: FirewoodCustomizerProps) {
  const { language, t } = useLanguage();

  const availableProducts = useMemo(() => {
    const inStock = catalog.filter((p) => p.isActive && p.stock > 0);
    if (!inStock.some((p) => p.id === currentProduct.id)) {
      return [currentProduct, ...inStock];
    }
    return inStock;
  }, [catalog, currentProduct]);

  const essences = useMemo(() => {
    const map = new Map<string, { key: string; label: string; products: Product[] }>();
    for (const item of availableProducts) {
      const key = item.essence.trim();
      const existing = map.get(key);
      if (existing) {
        existing.products.push(item);
      } else {
        const loc = localizeProductDisplay(item, language);
        map.set(key, {
          key,
          label: formatEssenceLabel(loc.essence),
          products: [item],
        });
      }
    }
    return Array.from(map.values());
  }, [availableProducts, language]);

  const currentEssenceKey = currentProduct.essence.trim();
  const essenceProducts = useMemo(() => {
    const match = essences.find((e) => e.key === currentEssenceKey);
    return match ? match.products : availableProducts;
  }, [essences, currentEssenceKey, availableProducts]);

  const lengthOptions = useMemo(() => {
    const map = new Map<string, { key: string; label: string; cm: number; products: Product[] }>();
    for (const item of essenceProducts) {
      const key = stripParenthetical(item.logLength);
      const loc = localizeProductDisplay(item, language);
      const label = stripParenthetical(loc.logLength);
      const existing = map.get(key);
      if (existing) {
        existing.products.push(item);
      } else {
        map.set(key, {
          key,
          label,
          cm: parseLengthCm(item.logLength),
          products: [item],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.cm - b.cm);
  }, [essenceProducts, language]);

  const volumeOptions = useMemo(() => {
    const map = new Map<string, { key: string; label: string; value: number; products: Product[] }>();
    for (const item of essenceProducts) {
      if (!item.volume) continue;
      const key = stripParenthetical(item.volume);
      const loc = localizeProductDisplay(item, language);
      const label = stripParenthetical(loc.volume ?? item.volume);
      const existing = map.get(key);
      if (existing) {
        existing.products.push(item);
      } else {
        map.set(key, {
          key,
          label,
          value: parseVolumeValue(item.volume),
          products: [item],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.value - b.value);
  }, [essenceProducts, language]);

  if (availableProducts.length <= 1) return null;

  const currentLengthKey = stripParenthetical(currentProduct.logLength);
  const currentVolumeKey = currentProduct.volume
    ? stripParenthetical(currentProduct.volume)
    : "";

  const handleEssenceClick = (targetProducts: Product[]) => {
    const exactMatch = targetProducts.find(
      (p) =>
        stripParenthetical(p.logLength) === currentLengthKey &&
        stripParenthetical(p.volume ?? "") === currentVolumeKey,
    );
    const sameLength = targetProducts.find(
      (p) => stripParenthetical(p.logLength) === currentLengthKey,
    );
    onSelectProduct(exactMatch ?? sameLength ?? targetProducts[0]);
  };

  const handleLengthClick = (targetProducts: Product[]) => {
    const sameVolume = targetProducts.find(
      (p) => stripParenthetical(p.volume ?? "") === currentVolumeKey,
    );
    onSelectProduct(sameVolume ?? targetProducts[0]);
  };

  const handleVolumeClick = (targetProducts: Product[]) => {
    const sameLength = targetProducts.find(
      (p) => stripParenthetical(p.logLength) === currentLengthKey,
    );
    onSelectProduct(sameLength ?? targetProducts[0]);
  };

  return (
    <section
      aria-label={t.product.customizerTitle}
      className="mt-4 rounded-xl border border-border bg-card/90 p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-foreground">
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>{t.product.customizerTitle}</span>
        </div>
        <span className="text-[11px] font-medium text-muted-foreground">
          {t.product.customizerHint}
        </span>
      </div>

      <div className="mt-3 space-y-3">
        {essences.length > 1 && (
          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">
              {t.product.customizerEssence}
            </p>
            <div role="radiogroup" aria-label={t.product.customizerEssence} className="flex flex-wrap gap-2">
              {essences.map((ess) => {
                const isSelected = ess.key === currentEssenceKey;
                return (
                  <button
                    key={ess.key}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleEssenceClick(ess.products)}
                    className={cn(
                      "min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-muted/60",
                    )}
                  >
                    {ess.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">
            {t.product.customizerLength}
          </p>
          <div role="radiogroup" aria-label={t.product.customizerLength} className="flex flex-wrap gap-2">
            {lengthOptions.map((len) => {
              const isSelected = len.key === currentLengthKey;
              return (
                <button
                  key={len.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleLengthClick(len.products)}
                  className={cn(
                    "min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-muted/60",
                  )}
                >
                  {len.label}
                </button>
              );
            })}
          </div>
        </div>

        {volumeOptions.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">
              {t.product.customizerVolume}
            </p>
            <div role="radiogroup" aria-label={t.product.customizerVolume} className="flex flex-wrap gap-2">
              {volumeOptions.map((vol) => {
                const isSelected = vol.key === currentVolumeKey;
                const repProduct =
                  vol.products.find(
                    (p) => stripParenthetical(p.logLength) === currentLengthKey,
                  ) ?? vol.products[0];
                return (
                  <button
                    key={vol.key}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleVolumeClick(vol.products)}
                    className={cn(
                      "inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-muted/60",
                    )}
                  >
                    <span>{vol.label}</span>
                    <span
                      className={cn(
                        "font-mono text-[11px]",
                        isSelected ? "text-primary-foreground/90" : "text-muted-foreground",
                      )}
                    >
                      · {formatPrice(repProduct.priceCents)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
