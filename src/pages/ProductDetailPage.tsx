import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Flame,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { ProductRatingPill } from "@/components/features/ProductReviewsBadgeAndModal";
import { FirewoodCustomizer } from "@/components/features/FirewoodCustomizer";
import {
  PackagingSelector,
  type PackagingSelection,
} from "@/components/features/PackagingSelector";
import { ProductCard } from "@/components/features/ProductCard";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Badge } from "@/components/ui/Badge";
import { ProductBrandWatermark } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useCart } from "@/context/CartContext";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import { trackMetaAddToCart, trackMetaViewContent } from "@/lib/metaPixel";
import { localizeProductDisplay } from "@/i18n/productLocalization";
import {
  calculateCustomPackQuote,
  formatPackUnitLabel,
  getDefaultPackagingOption,
  getSortedPackagingOptions,
} from "@/lib/compressedPricing";
import { formatPrice } from "@/lib/utils";
import {
  fetchProductBySlug,
  fetchPublicCompressedProducts,
  fetchPublicFirewoodProducts,
} from "@/services/shopService";
import type { Product } from "@/types";

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isMarketingAllowed } = useCookieConsent();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const viewedProductIdRef = useRef<string | null>(null);

  const [product, setProduct] = useState<Product | null>(null);
  const [firewoodCatalog, setFirewoodCatalog] = useState<Product[]>([]);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);
  const [packagingSelection, setPackagingSelection] =
    useState<PackagingSelection | null>(null);

  const loadProduct = useCallback(async () => {
    if (!slug) return;
    setIsLoading(true);
    setError(null);
    setActiveImageUrl(null);
    setPackagingSelection(null);
    setSimilarProducts([]);
    try {
      const data = await fetchProductBySlug(slug);
      setProduct(data);
      if (data) {
        const defaultOpt = getDefaultPackagingOption(data);
        if (defaultOpt) {
          setPackagingSelection({ mode: "option", option: defaultOpt });
        }

        const isComp =
          data.productSource === "compressed" ||
          data.category.toLowerCase().includes("compress");
        const categoryList = isComp
          ? await fetchPublicCompressedProducts()
          : await fetchPublicFirewoodProducts();
        setFirewoodCatalog(isComp ? [] : categoryList);
        setSimilarProducts(
          categoryList.filter((item) => item.id !== data.id).slice(0, 3),
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de charger ce produit.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (product?.slug === slug) return;
    loadProduct();
  }, [slug, product?.slug, loadProduct]);

  const handleSelectFirewoodProduct = useCallback(
    (next: Product) => {
      if (next.id === product?.id) return;
      setProduct(next);
      setActiveImageUrl(null);
      setQuantity(1);
      setJustAdded(false);
      setPackagingSelection(null);
      setSimilarProducts(
        firewoodCatalog.filter((item) => item.id !== next.id).slice(0, 3),
      );
      navigate(`/produit/${next.slug}`, { replace: true });
    },
    [product?.id, firewoodCatalog, navigate],
  );

  const localized = product ? localizeProductDisplay(product, language) : null;

  const backCategoryPath =
    product?.productSource === "compressed" ||
    product?.category.toLowerCase().includes("compress")
      ? "/catalogue/bois-compresse"
      : "/catalogue/bois-chauffage";

  const productJsonLd = useMemo(() => {
    if (!product || !localized) return undefined;
    const productUrl = `https://www.bois-premium.com/produit/${product.slug}`;
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Accueil",
              item: "https://www.bois-premium.com/",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: localized.category,
              item: `https://www.bois-premium.com${backCategoryPath}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: localized.name,
              item: productUrl,
            },
          ],
        },
        {
          "@type": "Product",
          name: localized.name,
          description: localized.shortSummary,
          sku: product.slug,
          category: localized.category,
          image: `https://www.bois-premium.com${product.imageUrl}`,
          url: productUrl,
          brand: { "@type": "Brand", name: "Bois Premium" },
          offers: {
            "@type": "Offer",
            url: productUrl,
            priceCurrency: "CHF",
            price: (product.priceCents / 100).toFixed(2),
            itemCondition: "https://schema.org/NewCondition",
            availability:
              product.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            seller: {
              "@type": "Organization",
              name: "Bois Premium",
            },
          },
        },
      ],
    };
  }, [product, localized, backCategoryPath]);

  const packagingOptions = useMemo(
    () => (product ? getSortedPackagingOptions(product) : []),
    [product],
  );

  const resolvedPricing = useMemo(() => {
    if (!product) {
      return {
        unitPriceCents: 0,
        compareAtPriceCents: null as number | null,
        selectionMeta: undefined,
      };
    }

    if (packagingOptions.length > 0 && packagingSelection) {
      if (packagingSelection.mode === "custom") {
        const quote = calculateCustomPackQuote(
          packagingOptions,
          packagingSelection.packCount,
        );
        if (quote) {
          const plural = formatPackUnitLabel(quote.unitLabel, quote.packCount);
          return {
            unitPriceCents: quote.totalCents,
            compareAtPriceCents: null,
            selectionMeta: {
              customPackCount: quote.packCount,
              selectedOptionLabel: `${quote.packCount} ${plural}`,
              unitPriceCentsOverride: quote.totalCents,
              weightKg: quote.weightKg,
            },
          };
        }
      } else {
        const opt = packagingSelection.option;
        return {
          unitPriceCents: opt.priceCents,
          compareAtPriceCents: opt.compareAtPriceCents ?? null,
          selectionMeta: {
            selectedOptionId: opt.id,
            selectedOptionLabel: opt.label,
            unitPriceCentsOverride: opt.priceCents,
            weightKg: opt.weightKg,
          },
        };
      }
    }

    return {
      unitPriceCents: product.priceCents,
      compareAtPriceCents: product.compareAtPriceCents,
      selectionMeta: undefined,
    };
  }, [product, packagingOptions, packagingSelection]);

  useEffect(() => {
    if (!product || !isMarketingAllowed) return;
    if (viewedProductIdRef.current === product.id) return;
    viewedProductIdRef.current = product.id;

    const defaultOpt = getDefaultPackagingOption(product);
    const displayPriceCents = defaultOpt?.priceCents ?? product.priceCents;
    trackMetaViewContent(isMarketingAllowed, {
      id: product.id,
      name: product.name,
      category: product.category,
      priceCents: displayPriceCents,
    });
  }, [product, isMarketingAllowed]);

  const handleAddToCart = () => {
    if (!product || !localized || justAdded) return;
    addToCart(product, quantity, resolvedPricing.selectionMeta);
    trackMetaAddToCart(isMarketingAllowed, {
      id: product.id,
      name: product.name,
      quantity,
      unitPriceCents: resolvedPricing.unitPriceCents,
      conditioning: resolvedPricing.selectionMeta?.selectedOptionLabel ?? undefined,
    });
    setJustAdded(true);
    const labelSuffix = resolvedPricing.selectionMeta?.selectedOptionLabel
      ? ` (${resolvedPricing.selectionMeta.selectedOptionLabel})`
      : "";
    showToast(
      `${quantity} × "${localized.name}${labelSuffix}" — ${t.product.addedRedirecting}`,
    );
    window.setTimeout(() => {
      navigate("/panier");
    }, 450);
  };

  const isCompressed =
    product?.productSource === "compressed" ||
    product?.category.toLowerCase().includes("compress");

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = product.galleryImages?.filter(Boolean) ?? [];
    if (list.length > 0) return list;
    return [product.imageUrl];
  }, [product]);

  const displayedImage = activeImageUrl ?? gallery[0] ?? product?.imageUrl ?? "";

  return (
    <SiteLayout>
      {product && localized && (
        <SeoHead
          title={`${localized.name} | Bois Premium`}
          description={localized.shortSummary}
          canonicalPath={`/produit/${product.slug}`}
          ogImage={displayedImage || product.imageUrl}
          ogType="product"
          structuredData={productJsonLd}
        />
      )}

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Link
          to={backCategoryPath}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.product.backToCatalog} ({localized ? localized.category : t.nav.catalog})
        </Link>

        {isLoading ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <Skeleton className="aspect-square w-full" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        ) : error ? (
          <div className="mt-6">
            <ErrorState message={error} onRetry={loadProduct} />
          </div>
        ) : !product || !localized ? (
          <div className="mt-6">
            <EmptyState
              icon={<Flame className="h-6 w-6" aria-hidden="true" />}
              title={t.product.notFoundTitle}
              description={t.product.notFoundDesc}
              action={
                <Link
                  to="/"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground"
                >
                  {t.product.backToCatalog}
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 lg:gap-y-8">
              <div className="min-w-0 space-y-3 lg:col-start-1 lg:row-start-1">
              <Card className="overflow-hidden border-2 border-primary/20 shadow-lg">
                <div className="relative aspect-[4/3] bg-[#FAF7F2]">
                  <img
                    src={displayedImage}
                    alt={localized.name}
                    width={1000}
                    height={750}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    {product.discountPercent ? (
                      <Badge className="border-wood bg-wood text-sm text-wood-foreground shadow-md">
                        {t.product.promoWinterBadge} -{product.discountPercent} %
                      </Badge>
                    ) : null}
                    {product.stock > 0 && product.stock <= 30 && (
                      <Badge className="border-amber-300 bg-amber-100 text-xs text-amber-950 shadow-sm">
                        {t.product.stockLimited}
                      </Badge>
                    )}
                  </div>
                  <ProductBrandWatermark size="detail" />
                </div>
              </Card>

              {gallery.length > 1 && (
                <div
                  className="flex gap-2.5 overflow-x-auto pb-1"
                  role="group"
                  aria-label={localized.name}
                >
                  {gallery.map((imgSrc, idx) => {
                    const selected = displayedImage === imgSrc;
                    return (
                      <button
                        key={imgSrc}
                        type="button"
                        onClick={() => setActiveImageUrl(imgSrc)}
                        aria-pressed={selected}
                        aria-label={`${localized.name} (${idx + 1}/${gallery.length})`}
                        className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-muted transition-all ${
                          selected
                            ? "border-primary ring-2 ring-primary/30"
                            : "border-border opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={imgSrc}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{localized.category}</Badge>
                <Badge variant="success">{localized.availability}</Badge>
              </div>

              <h1 className="mt-3 font-serif text-3xl font-extrabold tracking-tight text-wood sm:text-4xl">
                {localized.name}
              </h1>

              {product.rating ? (
                <div className="mt-2.5">
                  <ProductRatingPill
                    rating={product.rating}
                    reviewsCount={product.reviewsCount}
                    productSlug={product.slug}
                    size="md"
                  />
                </div>
              ) : null}

              {resolvedPricing.compareAtPriceCents &&
              resolvedPricing.compareAtPriceCents > resolvedPricing.unitPriceCents ? (
                <div className="mt-4 rounded-xl border border-primary/35 bg-gradient-to-r from-amber-50 via-secondary/60 to-amber-50 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-primary uppercase tracking-wide">
                      <Flame className="h-4 w-4" aria-hidden="true" />
                      {t.product.promoDecemberTitle} (-
                      {Math.round(
                        ((resolvedPricing.compareAtPriceCents - resolvedPricing.unitPriceCents) /
                          resolvedPricing.compareAtPriceCents) *
                          100,
                      )}{" "}
                      %)
                    </span>
                    <span className="rounded-full bg-accent px-2.5 py-0.5 text-accent-foreground">
                      {t.product.saveLabel}{" "}
                      {formatPrice(
                        resolvedPricing.compareAtPriceCents - resolvedPricing.unitPriceCents,
                      )}
                    </span>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-3xl font-extrabold text-foreground tabular-nums sm:text-4xl">
                  {formatPrice(resolvedPricing.unitPriceCents)}
                </span>
                {resolvedPricing.compareAtPriceCents &&
                resolvedPricing.compareAtPriceCents > resolvedPricing.unitPriceCents ? (
                  <span className="font-mono text-lg text-muted-foreground line-through tabular-nums">
                    {formatPrice(resolvedPricing.compareAtPriceCents)}
                  </span>
                ) : null}
                <span className="text-sm font-bold text-accent">
                  {t.product.ttcLabel} • {t.product.freeDelivery}
                </span>
              </div>

              {!isCompressed && firewoodCatalog.length > 1 && (
                <FirewoodCustomizer
                  currentProduct={product}
                  catalog={firewoodCatalog}
                  onSelectProduct={handleSelectFirewoodProduct}
                />
              )}

              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {localized.shortSummary}
              </p>

              {packagingOptions.length > 0 && packagingSelection && (
                <PackagingSelector
                  options={packagingOptions}
                  selection={packagingSelection}
                  onChange={setPackagingSelection}
                />
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
                <div className="inline-flex items-center rounded-full border border-border bg-card">
                  <button
                    type="button"
                    aria-label="-"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-12 w-12 items-center justify-center rounded-l-full text-foreground hover:bg-muted disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-10 text-center font-mono text-sm font-bold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="+"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock || 99, q + 1))
                    }
                    disabled={quantity >= (product.stock || 99)}
                    className="flex h-12 w-12 items-center justify-center rounded-r-full text-foreground hover:bg-muted disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-col">
                  <span className="font-mono text-xl font-extrabold text-foreground tabular-nums">
                    {formatPrice(resolvedPricing.unitPriceCents * quantity)}{" "}
                    <span className="text-xs font-semibold text-muted-foreground">
                      {t.product.ttcLabel}
                    </span>
                  </span>
                  {resolvedPricing.compareAtPriceCents &&
                  resolvedPricing.compareAtPriceCents > resolvedPricing.unitPriceCents ? (
                    <span className="font-mono text-xs text-muted-foreground line-through tabular-nums">
                      {formatPrice(resolvedPricing.compareAtPriceCents * quantity)}
                    </span>
                  ) : null}
                </div>

                <Button
                  type="button"
                  size="lg"
                  variant={justAdded ? "accent" : "primary"}
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                  className="min-h-[48px] flex-1"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-5 w-5" aria-hidden="true" />
                      {t.product.addedRedirecting}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                      {product.stock <= 0 ? t.product.outOfStock : t.product.addToCart}
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-5 grid gap-3 rounded-xl border border-border bg-secondary/40 p-4 text-[15px]">
                <div className="flex items-center gap-2.5 text-foreground">
                  <Truck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {t.product.deliveryLine}
                </div>
                <div className="flex items-center gap-2.5 text-foreground">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {t.product.stripeLine}
                </div>
                <div className="flex items-center gap-2.5 text-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {product.stock > 0 ? t.product.stockCountLine : t.product.outOfStock}
                </div>
              </div>
            </div>

              <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    {t.product.specsTitle}
                  </h2>
                  <dl className="mt-3 divide-y divide-border rounded-xl border border-border bg-card text-[15px]">
                    {(isCompressed
                      ? [
                          [t.product.specEssence, localized.essence],
                          [t.product.specLength, localized.logLength],
                          [t.product.specSection, localized.sectionDimension],
                          [t.product.specBurnDuration, localized.burnDuration],
                          [t.product.specPci, localized.pci],
                          [t.product.specHumidity, localized.moistureLevel],
                          [t.product.specAsh, localized.ashRate],
                          [t.product.specComposition, localized.composition],
                          [t.product.specAdditives, localized.additives],
                          [t.product.specPalletDimensions, localized.palletDimensions],
                          [t.product.specPalletCapacity, localized.palletCapacity],
                          [t.product.specPackageWeight, localized.packageWeight],
                          [t.product.specPackageDimensions, localized.packageDimensions],
                          [t.product.specPackageCapacity, localized.packageCapacity],
                          [t.product.specPackageWrapping, localized.packageWrapping],
                          [t.product.specStorage, localized.storageAdvice],
                          [t.product.specConditioning, localized.conditioning],
                          [t.product.specOrigin, localized.origin],
                        ]
                      : [
                          [t.product.specEssence, localized.essence],
                          [t.product.specLength, localized.logLength],
                          [t.product.specVolume, localized.volume],
                          [t.product.specWeight, localized.weightApprox],
                          [t.product.specHumidity, localized.moistureLevel],
                          [t.product.specDrying, localized.drying],
                          [t.product.specPci, localized.pci],
                          [t.product.specAsh, localized.ashRate],
                          [t.product.specQuality, localized.quality],
                          [t.product.specOrigin, localized.origin],
                          [t.product.specConditioning, localized.conditioning],
                          [t.product.specUsage, localized.usageTiming],
                        ]
                    )
                      .filter(([, value]) => Boolean(value))
                      .map(([label, value]) => (
                        <div
                          key={label}
                          className="flex flex-col justify-between gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4"
                        >
                          <dt className="font-medium text-muted-foreground">{label}</dt>
                          <dd className="font-semibold text-foreground sm:text-right">{value}</dd>
                        </div>
                      ))}
                  </dl>
                </div>

                {localized.description && (
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">
                      {t.product.descriptionTitle}
                    </h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {localized.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {similarProducts.length > 0 && (
              <section
                aria-labelledby="similar-products-heading"
                className="mt-14 border-t border-border pt-10"
              >
                <div className="mb-6">
                  <h2
                    id="similar-products-heading"
                    className="font-serif text-2xl font-extrabold tracking-tight text-wood sm:text-3xl"
                  >
                    {t.product.similarProductsTitle}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t.product.similarProductsSubtitle}
                  </p>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {similarProducts.map((sim) => (
                    <ProductCard key={sim.id} product={sim} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </SiteLayout>
  );
}
