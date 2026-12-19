import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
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
  const [isOpen, setIsOpen] = useState(false);
  const [draftProduct, setDraftProduct] = useState<Product>(currentProduct);

  useEffect(() => {
    setDraftProduct(currentProduct);
  }, [currentProduct]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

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

  const activeEssenceKey = draftProduct.essence.trim();
  const essenceProducts = useMemo(() => {
    const match = essences.find((e) => e.key === activeEssenceKey);
    return match ? match.products : availableProducts;
  }, [essences, activeEssenceKey, availableProducts]);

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

  const currentLocalized = localizeProductDisplay(currentProduct, language);
  const currentSummaryParts = [
    stripParenthetical(currentLocalized.logLength),
    currentLocalized.volume ? stripParenthetical(currentLocalized.volume) : null,
  ].filter(Boolean);

  const draftLengthKey = stripParenthetical(draftProduct.logLength);
  const draftVolumeKey = draftProduct.volume
    ? stripParenthetical(draftProduct.volume)
    : "";

  const handleOpen = () => {
    setDraftProduct(currentProduct);
    setIsOpen(true);
  };

  const handleEssenceClick = (targetProducts: Product[]) => {
    const exactMatch = targetProducts.find(
      (p) =>
        stripParenthetical(p.logLength) === draftLengthKey &&
        stripParenthetical(p.volume ?? "") === draftVolumeKey,
    );
    const sameLength = targetProducts.find(
      (p) => stripParenthetical(p.logLength) === draftLengthKey,
    );
    setDraftProduct(exactMatch ?? sameLength ?? targetProducts[0]);
  };

  const handleLengthClick = (targetProducts: Product[]) => {
    const sameVolume = targetProducts.find(
      (p) => stripParenthetical(p.volume ?? "") === draftVolumeKey,
    );
    setDraftProduct(sameVolume ?? targetProducts[0]);
  };

  const handleVolumeClick = (targetProducts: Product[]) => {
    const sameLength = targetProducts.find(
      (p) => stripParenthetical(p.logLength) === draftLengthKey,
    );
    setDraftProduct(sameLength ?? targetProducts[0]);
  };

  const handleValidate = () => {
    setIsOpen(false);
    if (draftProduct.id !== currentProduct.id) {
      onSelectProduct(draftProduct);
    }
  };

  const draftLocalized = localizeProductDisplay(draftProduct, language);

  return (
    <>
      <div className="mt-4">
        <Button
          type="button"
          variant="outline"
          onClick={handleOpen}
          className="h-auto min-h-[46px] w-full flex-wrap justify-between gap-2 whitespace-normal rounded-xl border-2 border-primary/35 bg-card px-3.5 py-2.5 text-left hover:border-primary hover:bg-primary/5 sm:px-4"
        >
          <span className="inline-flex min-w-0 items-center gap-2 text-sm font-bold text-foreground">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{t.product.customizerTitle}</span>
          </span>
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-bold text-primary">
            {currentSummaryParts.join(" • ")}
          </span>
        </Button>
      </div>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-4"
            onClick={() => setIsOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="firewood-customizer-title"
              className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="firewood-customizer-title"
                    className="flex items-center gap-2 text-sm font-extrabold text-foreground sm:text-base"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{t.product.customizerTitle}</span>
                  </h2>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {t.product.customizerHint}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={t.product.customizerCancel}
                  onClick={() => setIsOpen(false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
              {essences.length > 1 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t.product.customizerEssence}
                  </p>
                  <div
                    role="radiogroup"
                    aria-label={t.product.customizerEssence}
                    className="flex flex-wrap gap-2"
                  >
                    {essences.map((ess) => {
                      const isSelected = ess.key === activeEssenceKey;
                      return (
                        <button
                          key={ess.key}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleEssenceClick(ess.products)}
                          className={cn(
                            "min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t.product.customizerLength}
                </p>
                <div
                  role="radiogroup"
                  aria-label={t.product.customizerLength}
                  className="flex flex-wrap gap-2"
                >
                  {lengthOptions.map((len) => {
                    const isSelected = len.key === draftLengthKey;
                    return (
                      <button
                        key={len.key}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleLengthClick(len.products)}
                        className={cn(
                          "min-h-[40px] rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t.product.customizerVolume}
                  </p>
                  <div
                    role="radiogroup"
                    aria-label={t.product.customizerVolume}
                    className="flex flex-wrap gap-2"
                  >
                    {volumeOptions.map((vol) => {
                      const isSelected = vol.key === draftVolumeKey;
                      const repProduct =
                        vol.products.find(
                          (p) => stripParenthetical(p.logLength) === draftLengthKey,
                        ) ?? vol.products[0];
                      return (
                        <button
                          key={vol.key}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleVolumeClick(vol.products)}
                          className={cn(
                            "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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

            <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-muted-foreground">
                  {draftLocalized.name}
                </p>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-xl font-extrabold text-foreground tabular-nums sm:text-2xl">
                    {formatPrice(draftProduct.priceCents)}
                  </span>
                  {draftProduct.compareAtPriceCents &&
                  draftProduct.compareAtPriceCents > draftProduct.priceCents ? (
                    <span className="font-mono text-xs text-muted-foreground line-through tabular-nums">
                      {formatPrice(draftProduct.compareAtPriceCents)}
                    </span>
                  ) : null}
                  <span className="text-xs font-bold text-accent">
                    {t.product.ttcLabel}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  className="min-h-[42px]"
                >
                  {t.product.customizerCancel}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleValidate}
                  className="min-h-[42px]"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t.product.customizerValidate}</span>
                </Button>
              </div>
            </div>
          </div>
          </div>,
          document.body,
        )}
    </>
  );
}
