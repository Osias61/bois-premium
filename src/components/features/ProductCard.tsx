import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Flame, Ruler, ShoppingBag } from "lucide-react";
import { ProductRatingPill } from "@/components/features/ProductReviewsBadgeAndModal";
import { Badge } from "@/components/ui/Badge";
import { ProductBrandWatermark } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { TiltCard3D } from "@/components/features/TiltCard3D";
import { useCart } from "@/context/CartContext";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import { trackMetaAddToCart } from "@/lib/metaPixel";
import { localizePackagingOption, localizeProductDisplay } from "@/i18n/productLocalization";
import { getDefaultPackagingOption, getSortedPackagingOptions } from "@/lib/compressedPricing";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  badgeOverride?: string;
  featuredBorder?: boolean;
  isSelected?: boolean;
  onSelect?: () => void;
}

export function ProductCard({
  product,
  badgeOverride,
  featuredBorder = false,
  isSelected = false,
  onSelect,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const { isMarketingAllowed } = useCookieConsent();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = product.stock <= 0;
  const localized = localizeProductDisplay(product, language);

  const handleAddAndRedirect = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock || justAdded) return;

    const defaultOpt = getDefaultPackagingOption(product);
    addToCart(
      product,
      1,
      defaultOpt
        ? {
            selectedOptionId: defaultOpt.id,
            selectedOptionLabel: defaultOpt.label,
            unitPriceCentsOverride: defaultOpt.priceCents,
            weightKg: defaultOpt.weightKg,
          }
        : undefined,
    );
    trackMetaAddToCart(isMarketingAllowed, {
      id: product.id,
      name: product.name,
      quantity: 1,
      unitPriceCents: defaultOpt?.priceCents ?? product.priceCents,
      conditioning: defaultOpt?.label,
    });
    setJustAdded(true);
    showToast(`${localized.name} — ${t.product.addedRedirecting}`);

    window.setTimeout(() => {
      navigate("/panier");
    }, 450);
  };

  return (
    <TiltCard3D isSelected={isSelected} onSelect={onSelect}>
      <article
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-sm transition-colors",
          featuredBorder
            ? "border-2 border-primary/80 shadow-xl"
            : "border border-border/80",
        )}
      >
        <Link
          to={`/produit/${product.slug}`}
          onClick={(e) => e.stopPropagation()}
          className="relative block aspect-[4/3] overflow-hidden bg-[#FAF7F2]"
        >
          <img
            src={product.imageUrl}
            alt={localized.name}
            width={1000}
            height={750}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {badgeOverride ? (
              <Badge className="border-primary bg-primary text-primary-foreground shadow-sm">
                {badgeOverride}
              </Badge>
            ) : product.discountPercent ? (
              <Badge className="border-wood bg-wood text-wood-foreground shadow-sm">
                -{product.discountPercent} %
              </Badge>
            ) : null}
            {product.moistureLevel && (
              <Badge variant="success" className="bg-card/95 backdrop-blur-sm">
                {t.product.humidity} {product.moistureLevel}
              </Badge>
            )}
          </div>
          <span className="absolute top-3 right-3 rounded-full bg-card/95 px-2.5 py-1 font-mono text-xs font-semibold text-foreground shadow-xs backdrop-blur-sm">
            {localized.logLength.split("(")[0].trim()}
          </span>
          <ProductBrandWatermark size="card" />
        </Link>

        <div className="relative z-20 flex min-w-0 flex-1 flex-col p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[13px] text-muted-foreground sm:text-sm">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-wood">
              <Ruler className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="leading-snug">
                {localized.burnDuration
                  ? `${localized.logLength.split("(")[0].trim()} • ${localized.burnDuration}`
                  : localized.logLength}
              </span>
            </span>
            {localized.volume && (
              <span className="rounded-md bg-secondary/70 px-2 py-0.5 font-mono text-xs font-semibold text-foreground/85">
                {localized.volume}
              </span>
            )}
          </div>

          <Link
            to={`/produit/${product.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="mt-2.5 block font-serif text-lg font-extrabold leading-snug tracking-tight text-wood transition-colors hover:text-primary sm:text-[21px]"
          >
            {localized.name}
          </Link>

          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted-foreground">
            {localized.shortSummary}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2.5 text-[13px] text-muted-foreground sm:text-sm">
            {product.rating ? (
              <ProductRatingPill
                rating={product.rating}
                reviewsCount={product.reviewsCount}
                size="sm"
              />
            ) : null}
            <span className="inline-flex items-center gap-1 font-semibold text-accent">
              <Check className="h-4 w-4" aria-hidden="true" />
              {outOfStock ? t.product.outOfStock : t.product.freeDelivery}
            </span>
            {product.productSource === "compressed" && product.pci && (
              <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs font-bold text-wood">
                {product.pci}
              </span>
            )}
          </div>

          {!outOfStock && (
            <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px]">
              <div className="flex items-center justify-between gap-2 font-bold text-wood">
                <span>
                  {product.stock <= 25
                    ? t.product.stockLimited
                    : t.product.limitedSeasonalStock}
                </span>
                {product.compareAtPriceCents &&
                product.compareAtPriceCents > product.priceCents ? (
                  <span className="text-primary">
                    -{formatPrice(product.compareAtPriceCents - product.priceCents)}
                  </span>
                ) : null}
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-amber-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-amber-500"
                  style={{
                    width: `${Math.min(100, Math.max(18, Math.round((product.stock / 35) * 100)))}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="mt-auto pt-4 sm:pt-5">
            <div className="flex items-baseline justify-between gap-2 border-t border-border/60 pt-3.5">
              {(() => {
                const sortedOpts = getSortedPackagingOptions(product);
                const hasMultiOptions = sortedOpts.length > 1;
                const firstOpt = hasMultiOptions ? sortedOpts[0] : null;
                const lastOpt = hasMultiOptions ? sortedOpts[sortedOpts.length - 1] : null;
                const displayPriceCents = firstOpt ? firstOpt.priceCents : product.priceCents;
                const displayCompareAtCents = firstOpt
                  ? (firstOpt.compareAtPriceCents ?? null)
                  : product.compareAtPriceCents;

                return (
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {hasMultiOptions ? t.product.startingFrom : t.product.priceTtc}
                    </span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[26px] font-extrabold text-foreground tabular-nums">
                        {formatPrice(displayPriceCents)}
                      </span>
                      {displayCompareAtCents && displayCompareAtCents > displayPriceCents ? (
                        <span className="font-mono text-sm text-muted-foreground line-through tabular-nums">
                          {formatPrice(displayCompareAtCents)}
                        </span>
                      ) : null}
                    </div>
                    {firstOpt && lastOpt ? (
                      <span className="mt-0.5 block text-xs font-semibold text-primary">
                        {localizePackagingOption(firstOpt, language).label} •{" "}
                        {localizePackagingOption(lastOpt, language).label} :{" "}
                        {formatPrice(lastOpt.priceCents)}
                      </span>
                    ) : null}
                  </div>
                );
              })()}
            </div>

            <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Button
                type="button"
                variant={justAdded ? "accent" : "primary"}
                disabled={outOfStock}
                onClick={handleAddAndRedirect}
                className={cn(
                  "min-h-[46px] w-full px-4 text-sm font-bold sm:flex-1",
                  justAdded && "scale-[1.02] transition-all duration-200",
                )}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.product.added}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {outOfStock ? t.product.outOfStock : t.product.addToCart}
                    </span>
                  </>
                )}
              </Button>

              <Link
                to={`/produit/${product.slug}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-bold text-foreground transition-all duration-200 hover:border-primary/40 hover:bg-secondary whitespace-nowrap"
              >
                <Flame className="mr-1.5 h-4 w-4 text-primary" aria-hidden="true" />
                {t.product.details}
              </Link>
            </div>
          </div>
        </div>
      </article>
    </TiltCard3D>
  );
}
