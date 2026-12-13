import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Disc,
  Flame,
  Headphones,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Truck,
  Zap,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductCard } from "@/components/features/ProductCard";
import { ReviewsCarousel } from "@/components/features/ReviewsCarousel";
import { TiltCard3D } from "@/components/features/TiltCard3D";
import { SeoHead } from "@/components/seo/SeoHead";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import { fetchPublicProducts } from "@/services/shopService";
import type { CompressedWoodRange, Product } from "@/types";
import { Link } from "react-router-dom";

export function HomePage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "firewood" | "compressed">(
    "all",
  );
  const [selectedLength, setSelectedLength] = useState<string>("all");
  const [selectedEssence, setSelectedEssence] = useState<string>("all");
  const [selectedRange, setSelectedRange] = useState<CompressedWoodRange | "all">("all");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [featuredSlideIndex, setFeaturedSlideIndex] = useState(0);
  const featuredSliderRef = useRef<HTMLDivElement>(null);

  const handleFeaturedScroll = useCallback(() => {
    const el = featuredSliderRef.current;
    if (!el || el.children.length === 0) return;
    const centerX = el.scrollLeft + el.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;
    Array.from(el.children).forEach((child, index) => {
      const htmlChild = child as HTMLElement;
      const childCenter = htmlChild.offsetLeft + htmlChild.offsetWidth / 2;
      const dist = Math.abs(centerX - childCenter);
      if (dist < closestDistance) {
        closestDistance = dist;
        closestIndex = index;
      }
    });
    setFeaturedSlideIndex(closestIndex);
  }, []);

  const scrollToFeaturedSlide = useCallback((index: number) => {
    const el = featuredSliderRef.current;
    if (!el) return;
    const target = el.children[index] as HTMLElement | undefined;
    if (!target) return;
    const left = target.offsetLeft - (el.clientWidth - target.offsetWidth) / 2;
    el.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    setFeaturedSlideIndex(index);
  }, []);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchPublicProducts();
      setProducts(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger le catalogue pour le moment.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const featuredProducts = useMemo(() => {
    if (products.length <= 3) return products;
    const p45 = products.find((p) => p.logLength.includes("45"));
    const p33 = products.find((p) => p.logLength.includes("33"));
    const pHetre = products.find((p) =>
      p.essence.toLowerCase().includes("100 % hêtre"),
    );
    const chosen = [p45, p33, pHetre].filter((p): p is Product => Boolean(p));
    if (chosen.length === 3) return chosen;
    return products.slice(0, 3);
  }, [products]);

  const firewoodProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.productSource !== "compressed" &&
          !p.category.toLowerCase().includes("compress"),
      ),
    [products],
  );

  const lengthOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of firewoodProducts) {
      const shortLen = p.logLength.split("(")[0].trim();
      if (shortLen) set.add(shortLen);
    }
    return Array.from(set);
  }, [firewoodProducts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const isCompressed =
        p.productSource === "compressed" ||
        p.category.toLowerCase().includes("compress");

      if (selectedCategory === "firewood" && isCompressed) return false;
      if (selectedCategory === "compressed" && !isCompressed) return false;

      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.essence.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortSummary.toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (selectedCategory === "compressed") {
        return selectedRange === "all" || p.rangeType === selectedRange;
      }

      if (selectedCategory === "firewood") {
        const shortLen = p.logLength.split("(")[0].trim();
        const matchesLength = selectedLength === "all" || shortLen === selectedLength;
        const matchesEssence =
          selectedEssence === "all" ||
          (selectedEssence === "hetre" && p.essence.toLowerCase().includes("hêtre")) ||
          (selectedEssence === "melange" &&
            !p.essence.toLowerCase().includes("100 % hêtre"));
        return matchesLength && matchesEssence;
      }

      return true;
    });
  }, [
    products,
    search,
    selectedCategory,
    selectedLength,
    selectedEssence,
    selectedRange,
  ]);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedLength("all");
    setSelectedEssence("all");
    setSelectedRange("all");
  };

  const storeJsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "Store",
      "@id": "https://www.bois-premium.com/#store",
      name: "Bois Premium",
      url: "https://www.bois-premium.com/",
      logo: "https://www.bois-premium.com/logo-bois-premium.png",
      image: "https://www.bois-premium.com/hero-bois.jpg",
      email: "contact@bois-premium.com",
      telephone: "+33 6 77 71 00 25",
      address: {
        "@type": "PostalAddress",
        streetAddress: "1 Allée des Acacias",
        postalCode: "42155",
        addressLocality: "Saint-Léger-sur-Roanne",
        addressCountry: "FR",
      },
      description: t.seo.homeDescription,
      areaServed: [
        { "@type": "Country", name: "Switzerland" },
        { "@type": "Country", name: "France" },
        { "@type": "Country", name: "Belgium" },
        { "@type": "Country", name: "Germany" },
        { "@type": "Country", name: "Norway" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: t.catalog.title,
        itemListElement: products.slice(0, 13).map((p, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: p.name,
            description: p.shortSummary,
            image: `https://www.bois-premium.com${p.imageUrl}`,
            url: `https://www.bois-premium.com/produit/${p.slug}`,
            offers: {
              "@type": "Offer",
              priceCurrency: "EUR",
              price: (p.priceCents / 100).toFixed(2),
              availability:
                p.stock > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
            },
          },
        })),
      },
    }),
    [products, t.catalog.title, t.seo.homeDescription],
  );

  return (
    <SiteLayout>
      <SeoHead
        title={t.seo.homeTitle}
        description={t.seo.homeDescription}
        canonicalPath="/"
        structuredData={storeJsonLd}
      />

      {/* 1. HERO SECTION MOBILE-FIRST AVEC IMAGE DÉDIÉE MOBILE + TEXTE CENTRÉ */}
      <section className="group/hero relative overflow-hidden bg-wood-dark pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-24">
        <div className="absolute inset-x-0 top-0 z-0 h-[560px] overflow-hidden sm:h-[640px] md:inset-0 md:h-full">
          <picture className="block h-full w-full">
            <source media="(max-width: 767px)" srcSet="/hero-bois-mobile.jpg" />
            <img
              src="/hero-bois.jpg"
              alt={t.hero.title}
              fetchPriority="high"
              decoding="sync"
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover/hero:scale-[1.03] md:object-center"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-b from-[#231916]/62 via-[#231916]/46 to-wood-dark md:from-[#231916]/88 md:via-[#231916]/68 md:to-[#231916]/95" />
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#231916]/82 via-transparent to-[#231916]/30" />
        </div>

        {/* Badge discret dans un coin sur mobile pour ne pas encombrer la bannière */}
        <a
          href="#catalogue"
          className="animate-hero-1 absolute top-[78px] right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-[#231916]/55 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-amber-100 backdrop-blur-md transition-colors hover:border-amber-200/60 hover:bg-[#231916]/75 md:hidden"
        >
          <span
            className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-amber-300 shadow-[0_0_8px_#f59e0b]"
            aria-hidden="true"
          />
          <span>{t.hero.promoCorner}</span>
        </a>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-3.5 text-center md:mx-0 md:items-start md:gap-5 md:text-left">
            {/* Barre d'accroche Hero marketing Décembre (desktop) */}
            <a
              href="#catalogue"
              className="animate-hero-1 hidden items-center gap-2 rounded-full border border-amber-300/40 bg-primary/40 px-4 py-2 text-sm font-bold tracking-wide text-[#fff3e8] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-primary/65 hover:shadow-[0_0_26px_rgba(217,119,6,0.55)] md:inline-flex"
            >
              <span
                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-300 shadow-[0_0_10px_#f59e0b]"
                aria-hidden="true"
              />
              <span>{t.hero.promoPill}</span>
            </a>

            <h1 className="animate-hero-2 font-serif text-[28px] font-bold leading-[1.18] tracking-tight text-[#fff8f3] drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)] sm:text-5xl lg:text-[56px] lg:leading-[1.12]">
              {t.hero.title}
            </h1>

            <p className="animate-hero-3 max-w-xl text-sm leading-relaxed text-[#f6eae5]/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.25)] sm:max-w-2xl sm:text-xl">
              {t.hero.subtitle}
            </p>

            <div className="animate-hero-4 flex flex-wrap items-center justify-center gap-2.5 pt-1 sm:gap-4 md:justify-start">
              <a
                href="#catalogue"
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground btn-glow sm:min-h-[46px] sm:px-6 sm:py-2.5 sm:text-sm md:min-h-[50px] md:px-8 md:py-3 md:text-base"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </a>

              <a
                href="#selection-phares"
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-white/30 bg-white/12 px-4 py-2 text-xs font-bold text-[#fff8f3] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200/70 hover:bg-white/22 sm:min-h-[46px] sm:px-6 sm:py-2.5 sm:text-sm md:min-h-[50px] md:px-8 md:py-3 md:text-base"
              >
                {t.hero.ctaSecondary}
              </a>
            </div>

            <div className="animate-hero-4 grid w-full max-w-md grid-cols-3 gap-2 pt-2 sm:max-w-lg sm:gap-3 md:mx-0">
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-2 py-2.5 text-center backdrop-blur-md transition-colors hover:border-amber-300/35 hover:bg-white/12 sm:px-3 sm:py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/30 bg-amber-400/15 text-amber-300 sm:h-9 sm:w-9">
                  <Truck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold leading-tight text-[#fff8f3] sm:text-xs">
                  {t.hero.trustShortDelivery}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-2 py-2.5 text-center backdrop-blur-md transition-colors hover:border-amber-300/35 hover:bg-white/12 sm:px-3 sm:py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/30 bg-amber-400/15 text-amber-300 sm:h-9 sm:w-9">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold leading-tight text-[#fff8f3] sm:text-xs">
                  {t.hero.trustShortDispatch}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-2 py-2.5 text-center backdrop-blur-md transition-colors hover:border-emerald-300/35 hover:bg-white/12 sm:px-3 sm:py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-300/30 bg-emerald-400/15 text-emerald-300 sm:h-9 sm:w-9">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold leading-tight text-[#fff8f3] sm:text-xs">
                  {t.hero.trustShortStock}
                </span>
              </div>
            </div>
          </div>

          {/* 2. SÉLECTION PHARE DANS LE HERO (SLIDER MOBILE + GRILLE DESKTOP) */}
          <div id="selection-phares" className="animate-hero-5 mt-10 sm:mt-14 lg:mt-16">
            <div className="mb-5 flex flex-col items-center justify-between gap-2 text-center sm:mb-6 md:flex-row md:items-end md:text-left">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#fff8f3] sm:text-3xl">
                  {t.hero.featuredTitle}
                </h2>
                <p className="mt-1 text-sm text-[#f2ded8]/85 sm:text-base">
                  {t.hero.featuredSubtitle}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-300 sm:text-sm">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {t.hero.humidityBadge}
              </span>
            </div>

            {isLoading ? (
              <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
                {[0, 1, 2].map((i) => (
                  <Card
                    key={i}
                    className="w-[82vw] max-w-[330px] shrink-0 snap-center p-4 sm:p-5 md:w-auto md:max-w-none md:shrink"
                  >
                    <Skeleton className="aspect-[4/3] w-full" />
                    <Skeleton className="mt-4 h-5 w-3/4" />
                    <Skeleton className="mt-4 h-11 w-full" />
                  </Card>
                ))}
              </div>
            ) : featuredProducts.length > 0 ? (
              <>
                <div
                  ref={featuredSliderRef}
                  onScroll={handleFeaturedScroll}
                  className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0"
                >
                  {featuredProducts.map((product, index) => (
                    <div
                      key={product.id}
                      className="w-[82vw] max-w-[330px] shrink-0 snap-center md:w-auto md:max-w-none md:shrink"
                    >
                      <ProductCard
                        product={product}
                        badgeOverride={index === 1 ? t.hero.mostPopularBadge : undefined}
                        featuredBorder={index === 1}
                        isSelected={selectedProductId === product.id}
                        onSelect={() => setSelectedProductId(product.id)}
                      />
                    </div>
                  ))}
                </div>

                {featuredProducts.length > 1 && (
                  <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
                    <button
                      type="button"
                      onClick={() =>
                        scrollToFeaturedSlide(Math.max(0, featuredSlideIndex - 1))
                      }
                      disabled={featuredSlideIndex === 0}
                      aria-label="Produit précédent"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#fff8f3] transition-colors hover:bg-white/20 disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      {featuredProducts.map((product, idx) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => scrollToFeaturedSlide(idx)}
                          aria-label={`Afficher ${product.name}`}
                          aria-current={featuredSlideIndex === idx ? "true" : undefined}
                          className={cn(
                            "h-2 rounded-full transition-all duration-200",
                            featuredSlideIndex === idx
                              ? "w-6 bg-amber-300"
                              : "w-2 bg-white/35 hover:bg-white/55",
                          )}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        scrollToFeaturedSlide(
                          Math.min(featuredProducts.length - 1, featuredSlideIndex + 1),
                        )
                      }
                      disabled={featuredSlideIndex === featuredProducts.length - 1}
                      aria-label="Produit suivant"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#fff8f3] transition-colors hover:bg-white/20 disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      </section>

      {/* 3. FORMATS ET ESSENCES POUR CHAQUE FOYER */}
      <section id="catalogue" className="bg-background py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col items-center justify-between gap-4 text-center sm:mb-8 md:flex-row md:items-end md:text-left">
            <div className="max-w-2xl">
              <h2 className="font-serif text-2xl font-extrabold tracking-tight text-wood sm:text-4xl">
                {t.catalog.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:mt-2.5 sm:text-lg">
                {t.catalog.subtitle}
              </p>
            </div>

            {/* Barre segmentée unique (zéro doublon avec les filtres) */}
            <div
              className="flex w-full items-center gap-1 overflow-x-auto rounded-2xl border border-border/85 bg-secondary/70 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:w-auto"
              role="group"
              aria-label={t.catalog.allCategories}
            >
              {(
                [
                  { key: "all", label: t.catalog.allCategories },
                  { key: "firewood", label: t.catalog.firewoodCategory },
                  { key: "compressed", label: t.catalog.compressedCategory },
                ] as const
              ).map((cat) => {
                const active = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedCategory(cat.key);
                      setSelectedLength("all");
                      setSelectedEssence("all");
                      setSelectedRange("all");
                    }}
                    className={cn(
                      "min-h-[38px] flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition-all duration-200 sm:flex-none sm:px-4 sm:text-sm",
                      active
                        ? "bg-wood text-wood-foreground shadow-sm"
                        : "text-foreground/80 hover:bg-card/80 hover:text-wood",
                    )}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sous-filtres contextuels selon la catégorie sélectionnée */}
          {selectedCategory === "firewood" && (
            <div
              className="mb-4 flex flex-wrap items-center justify-center gap-2 md:justify-start"
              role="group"
              aria-label={t.catalog.allFormats}
            >
              {[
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
                      "min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200",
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
          )}

          {selectedCategory === "compressed" && (
            <div
              className="mb-4 flex flex-wrap items-center justify-center gap-2 md:justify-start"
              role="group"
              aria-label={t.catalog.rangeAll}
            >
              {(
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
                      "min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200",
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
          )}

          <div className="mb-6 grid grid-cols-12 gap-2.5 rounded-2xl border border-border bg-card p-3 shadow-xs sm:mb-8 sm:gap-3 sm:p-4">
            <div
              className={cn(
                "relative col-span-12",
                selectedCategory === "compressed" ? "sm:col-span-10" : "sm:col-span-6",
              )}
            >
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

            {selectedCategory !== "compressed" && (
              <div className="col-span-7 sm:col-span-4">
                <select
                  value={selectedLength}
                  onChange={(e) => {
                    setSelectedCategory("firewood");
                    setSelectedLength(e.target.value);
                  }}
                  aria-label={t.catalog.allLengths}
                  className="h-11 w-full rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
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

            <div
              className={cn(
                selectedCategory === "compressed" ? "col-span-12 sm:col-span-2" : "col-span-5 sm:col-span-2",
              )}
            >
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="h-11 w-full text-xs sm:text-sm"
              >
                {t.catalog.reset}
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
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
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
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

          {/* Liens discrets vers les pages catalogue dédiées */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 border-t border-border/70 pt-6">
            <Link
              to="/catalogue/bois-chauffage"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-wood transition-colors hover:border-primary/40 hover:bg-secondary sm:text-sm"
            >
              {t.nav.firewood}
              <ArrowRight className="h-3.5 w-3.5 text-primary sm:h-4 sm:w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/catalogue/bois-compresse"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-primary/35 bg-secondary px-4 py-2 text-xs font-bold text-wood transition-colors hover:bg-primary hover:text-primary-foreground sm:text-sm"
            >
              {t.nav.compressedWood}
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. LA QUALITÉ AVANT TOUT — Carrousel mobile compact + grille structurée desktop */}
      <section className="relative overflow-hidden border-t border-border bg-gradient-to-b from-secondary/75 to-secondary/35 py-12 sm:py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-primary shadow-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.qualitySection.eyebrow}
            </span>
            <h2 className="mt-4 font-serif text-2xl font-extrabold tracking-tight text-wood sm:text-4xl">
              {t.qualitySection.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:mt-3 sm:text-lg">
              {t.qualitySection.subtitle}
            </p>
          </div>

          <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-12 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:px-0 md:pb-0">
            {t.qualitySection.items.map((essence, idx) => {
              const Icon = idx === 0 ? Disc : idx === 1 ? Flame : Zap;
              const iconToneClass =
                idx === 1
                  ? "bg-primary text-primary-foreground border-primary/40"
                  : idx === 2
                    ? "bg-accent text-accent-foreground border-accent/40"
                    : "bg-wood text-amber-200 border-wood";
              return (
                <div
                  key={essence.name}
                  className="w-[80vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none md:shrink"
                >
                  <TiltCard3D>
                    <article
                      className={cn(
                        "group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-card/95 p-5 shadow-sm transition-all duration-300 hover:border-primary/60 hover:shadow-[0_20px_40px_-14px_rgba(158,95,28,0.22)] sm:p-6",
                        idx === 1 ? "border-primary/45" : "border-border",
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={cn(
                              "inline-flex h-10 w-10 items-center justify-center rounded-xl border shadow-xs transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11",
                              iconToneClass,
                            )}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-wood">
                            {essence.badge}
                          </span>
                        </div>

                        <h3 className="mt-4 font-serif text-lg font-bold text-wood sm:text-xl">
                          {essence.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                          {essence.desc}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-border/80 pt-3.5">
                        <p className="text-xs font-bold tracking-wide text-primary">
                          {essence.footer}
                        </p>
                      </div>
                    </article>
                  </TiltCard3D>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. SIMPLE & SANS EFFORT — Commandez. On s'occupe du reste. */}
      <section className="border-t border-border bg-background py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              {t.stepsSection.eyebrow}
            </span>
            <h2 className="mt-4 font-serif text-3xl font-extrabold tracking-tight text-wood sm:text-4xl">
              {t.stepsSection.title}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-6">
            {t.stepsSection.items.map((item) => (
              <TiltCard3D key={item.num}>
                <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border/85 bg-card p-6 shadow-sm transition-all duration-300 hover:border-primary/60 hover:shadow-[0_20px_40px_-14px_rgba(90,59,40,0.28)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-wood via-primary to-accent opacity-40 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-4xl font-bold text-primary transition-all duration-300 group-hover:scale-105 group-hover:text-wood">
                        {item.num}
                      </span>
                      <span className="h-2.5 w-2.5 rounded-full bg-primary/30 transition-all duration-300 group-hover:bg-amber-400 group-hover:shadow-[0_0_12px_#f59e0b]" />
                    </div>

                    <h3 className="mt-4 font-serif text-xl font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                </article>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SLIDE AVIS CLIENTS */}
      <ReviewsCarousel />

      {/* 7. SECTION RÉASSURANCE SOMBRE */}
      <section className="bg-wood-dark py-12 text-[#fff8f3] sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-semibold text-amber-300">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {t.assuranceSection.badge}
              </div>

              <h2 className="font-serif text-3xl font-extrabold leading-tight text-[#fff8f3] sm:text-4xl">
                {t.assuranceSection.title}
              </h2>

              <p className="text-base leading-relaxed text-[#f2ded8]/85 sm:text-lg">
                {t.assuranceSection.subtitle}
              </p>

              <div className="perspective-1000 pt-1">
                <div className="animate-float-3d overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
                  <img
                    src="/galerie/46-bois-brule-cheminee-800.jpg"
                    alt={t.assuranceSection.title}
                    loading="lazy"
                    decoding="async"
                    className="h-48 w-full object-cover sm:h-52"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:col-span-7">
              {t.assuranceSection.pillars.map((pillar, idx) => {
                const Icon =
                  idx === 0
                    ? Thermometer
                    : idx === 1
                      ? Zap
                      : idx === 2
                        ? PackageCheck
                        : Headphones;
                return (
                  <div
                    key={pillar.title}
                    className="group rounded-2xl border border-white/12 bg-white/5 p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/40 hover:bg-white/10 hover:shadow-[0_18px_36px_-12px_rgba(217,119,6,0.25)] sm:p-6"
                  >
                    <Icon
                      className="h-7 w-7 text-amber-300 transition-transform duration-300 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 font-serif text-xl font-bold text-[#fff8f3]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#f2ded8]/85">
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
