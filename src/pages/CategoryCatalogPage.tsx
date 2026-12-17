import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Flame, Layers, PackageCheck, Search, Sparkles, Truck } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductCard } from "@/components/features/ProductCard";
import { SeoHead } from "@/components/seo/SeoHead";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import {
  fetchPublicCompressedProducts,
  fetchPublicFirewoodProducts,
} from "@/services/shopService";
import type { CompressedWoodRange, Product } from "@/types";

type CategorySlug = "bois-chauffage" | "bois-compresse";

export function CategoryCatalogPage() {
  const { category } = useParams<{ category: string }>();
  const { t } = useLanguage();

  const normalizedSlug: CategorySlug | null =
    !category || category === "bois-chauffage"
      ? "bois-chauffage"
      : category === "bois-compresse"
        ? "bois-compresse"
        : null;

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedLength, setSelectedLength] = useState<string>("all");
  const [selectedEssence, setSelectedEssence] = useState<string>("all");
  const [selectedRange, setSelectedRange] = useState<CompressedWoodRange | "all">("all");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    if (!normalizedSlug) return;
    setIsLoading(true);
    setError(null);
    try {
      const data =
        normalizedSlug === "bois-compresse"
          ? await fetchPublicCompressedProducts()
          : await fetchPublicFirewoodProducts();
      setProducts(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les produits de cette catégorie.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [normalizedSlug]);

  useEffect(() => {
    setSearch("");
    setSelectedLength("all");
    setSelectedEssence("all");
    setSelectedRange("all");
    loadProducts();
  }, [loadProducts]);

  const lengthOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      const shortLen = p.logLength.split("(")[0].trim();
      if (shortLen) set.add(shortLen);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.essence.toLowerCase().includes(q) ||
        p.shortSummary.toLowerCase().includes(q);

      if (normalizedSlug === "bois-compresse") {
        const matchesRange = selectedRange === "all" || p.rangeType === selectedRange;
        return matchesQuery && matchesRange;
      }

      const shortLen = p.logLength.split("(")[0].trim();
      const matchesLength = selectedLength === "all" || shortLen === selectedLength;
      const matchesEssence =
        selectedEssence === "all" ||
        (selectedEssence === "hetre" && p.essence.toLowerCase().includes("hêtre")) ||
        (selectedEssence === "melange" &&
          !p.essence.toLowerCase().includes("100 % hêtre"));

      return matchesQuery && matchesLength && matchesEssence;
    });
  }, [
    products,
    search,
    normalizedSlug,
    selectedRange,
    selectedLength,
    selectedEssence,
  ]);

  if (!normalizedSlug) {
    return <Navigate to="/catalogue/bois-chauffage" replace />;
  }

  const isCompressed = normalizedSlug === "bois-compresse";
  const pageTitle = isCompressed ? t.catalog.compressedTitle : t.catalog.firewoodTitle;
  const pageSubtitle = isCompressed
    ? t.catalog.compressedSubtitle
    : t.catalog.firewoodSubtitle;

  const resetFilters = () => {
    setSearch("");
    setSelectedLength("all");
    setSelectedEssence("all");
    setSelectedRange("all");
  };

  const categoryUrl = `https://www.bois-premium.com/catalogue/${normalizedSlug}`;
  const jsonLd = {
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
            name: pageTitle,
            item: categoryUrl,
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: pageTitle,
        description: pageSubtitle,
        url: categoryUrl,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: products.map((p, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `https://www.bois-premium.com/produit/${p.slug}`,
            name: p.name,
          })),
        },
      },
    ],
  };

  return (
    <SiteLayout>
      <SeoHead
        title={`${pageTitle} | Bois Premium`}
        description={pageSubtitle}
        canonicalPath={`/catalogue/${normalizedSlug}`}
        structuredData={jsonLd}
      />

      {/* En-tête catégorie avec bascule immédiate entre les 2 catégories */}
      <section className="border-b border-border bg-secondary/50 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <Badge variant="default" className="mb-3">
                {isCompressed ? (
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isCompressed ? t.nav.compressedWood : t.nav.firewood}
              </Badge>
              <h1 className="font-serif text-3xl font-extrabold tracking-tight text-wood sm:text-5xl">
                {pageTitle}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {pageSubtitle}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold text-wood">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 shadow-xs">
                  <Truck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {t.hero.trustFreeDelivery}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {isCompressed ? "< 8–10 % • PCI > 4,6–4,9 kWh/kg" : t.hero.humidityBadge}
                </span>
              </div>
            </div>

            {/* Sélecteur rapide entre Bois de chauffage et Bois compressé */}
            <div
              role="navigation"
              aria-label={t.nav.catalog}
              className="inline-flex w-full rounded-2xl border border-border bg-card p-1.5 shadow-xs sm:w-auto"
            >
              <Link
                to="/catalogue/bois-chauffage"
                className={cn(
                  "flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:flex-none sm:text-sm",
                  !isCompressed
                    ? "bg-wood text-wood-foreground shadow-sm"
                    : "text-foreground hover:bg-secondary",
                )}
              >
                <Flame
                  className={cn("h-4 w-4", !isCompressed ? "text-amber-300" : "text-primary")}
                  aria-hidden="true"
                />
                {t.nav.firewood}
              </Link>
              <Link
                to="/catalogue/bois-compresse"
                className={cn(
                  "flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:flex-none sm:text-sm",
                  isCompressed
                    ? "bg-wood text-wood-foreground shadow-sm"
                    : "text-foreground hover:bg-secondary",
                )}
              >
                <Layers
                  className={cn("h-4 w-4", isCompressed ? "text-amber-300" : "text-primary")}
                  aria-hidden="true"
                />
                {t.nav.compressedWood}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filtres et grille produits */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Filtres par gamme / essence */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {isCompressed
            ? (
                [
                  { key: "all", label: t.catalog.rangeAll },
                  { key: "day_premium", label: t.catalog.rangeDayPremium },
                  { key: "day_comfort", label: t.catalog.rangeDayComfort },
                  { key: "oak_briquette", label: t.catalog.rangeOakBriquette },
                  { key: "night_long_burn", label: t.catalog.rangeNight },
                ] as { key: CompressedWoodRange | "all"; label: string }[]
              ).map((chip) => {
                const active = selectedRange === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedRange(chip.key)}
                    className={cn(
                      "min-h-[40px] rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm",
                      active
                        ? "btn-glow bg-primary text-primary-foreground"
                        : "border border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary",
                    )}
                  >
                    {chip.label}
                  </button>
                );
              })
            : [
                { key: "all", label: t.catalog.allFormats },
                { key: "melange", label: t.catalog.hardwoodMix },
                { key: "hetre", label: t.catalog.pureBeech },
              ].map((chip) => {
                const active = selectedEssence === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedEssence(chip.key)}
                    className={cn(
                      "min-h-[40px] rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm",
                      active
                        ? "btn-glow bg-primary text-primary-foreground"
                        : "border border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary",
                    )}
                  >
                    {chip.label}
                  </button>
                );
              })}
        </div>

        {/* Barre recherche */}
        <div className="mb-8 grid gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-xs sm:grid-cols-12 sm:p-4">
          <div className={cn("relative", isCompressed ? "sm:col-span-10" : "sm:col-span-6")}>
            <Search
              className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.catalog.searchPlaceholder}
              aria-label={t.catalog.searchPlaceholder}
              className="pl-10"
            />
          </div>

          {!isCompressed && (
            <div className="sm:col-span-4">
              <select
                value={selectedLength}
                onChange={(e) => setSelectedLength(e.target.value)}
                aria-label={t.catalog.allLengths}
                className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">{t.catalog.allLengths}</option>
                {lengthOptions.map((len) => (
                  <option key={len} value={len}>
                    {t.catalog.logsPrefix} {len}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="sm:col-span-2">
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="w-full"
            >
              {t.catalog.reset}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: isCompressed ? 4 : 6 }).map((_, idx) => (
              <Card key={idx} className="overflow-hidden p-5">
                <Skeleton className="aspect-[4/3] w-full" />
                <Skeleton className="mt-4 h-5 w-3/4" />
                <Skeleton className="mt-2 h-4 w-full" />
                <Skeleton className="mt-6 h-11 w-full" />
              </Card>
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadProducts} />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon={<PackageCheck className="h-6 w-6" aria-hidden="true" />}
            title={t.catalog.emptyTitle}
            description={t.catalog.emptyDesc}
            action={
              <Button type="button" variant="outline" onClick={resetFilters}>
                {t.catalog.showAll}
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSelected={selectedProductId === product.id}
                onSelect={() => setSelectedProductId(product.id)}
              />
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
