import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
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
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { cn } from "@/lib/utils";
import { fetchPublicProducts } from "@/services/shopService";
import type { Product } from "@/types";

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedLength, setSelectedLength] = useState<string>("all");
  const [selectedEssence, setSelectedEssence] = useState<string>("all");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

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

  // Sélection des 3 palettes phares pour la mise en avant dans la Hero section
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

      const shortLen = p.logLength.split("(")[0].trim();
      const matchesLength = selectedLength === "all" || shortLen === selectedLength;

      const matchesEssence =
        selectedEssence === "all" ||
        (selectedEssence === "hetre" && p.essence.toLowerCase().includes("hêtre")) ||
        (selectedEssence === "melange" &&
          !p.essence.toLowerCase().includes("100 % hêtre"));

      return matchesQuery && matchesLength && matchesEssence;
    });
  }, [products, search, selectedLength, selectedEssence]);

  const resetFilters = () => {
    setSearch("");
    setSelectedLength("all");
    setSelectedEssence("all");
  };

  return (
    <SiteLayout>
      {/* 1. HERO SECTION IMMERSIVE AVEC IMAGE DE BOIS + HOVER INTERACTIF */}
      <section className="group/hero relative overflow-hidden bg-wood-dark pt-28 pb-16 lg:pt-36 lg:pb-24">
        {/* Image de fond haute définition + scrim de contraste */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/hero-bois.jpg"
            alt="Bûches de chêne et de hêtre fendues empilées près d'un poêle à bois allumé"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover/hero:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#231916]/85 via-[#231916]/65 to-[#231916]/95" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#231916]/80 via-transparent to-[#231916]/30" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex max-w-3xl flex-col items-start gap-5">
            {/* Barre d'accroche Hero marketing Décembre avec hover lumineux */}
            <a
              href="#catalogue"
              className="animate-hero-1 inline-flex items-center gap-2.5 rounded-full border border-amber-300/40 bg-primary/35 px-4 py-2 text-xs font-bold tracking-wide text-[#fff3e8] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-primary/65 hover:shadow-[0_0_26px_rgba(217,119,6,0.55)] sm:text-sm"
            >
              <span
                className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-300 shadow-[0_0_10px_#f59e0b]"
                aria-hidden="true"
              />
              <span>
                Offre Spéciale Décembre • Jusqu&apos;à -40 % &amp; Livraison offerte • Stocks limités
              </span>
            </a>

            <h1 className="animate-hero-2 font-serif text-3xl font-bold leading-tight tracking-tight text-[#fff8f3] sm:text-5xl lg:text-[56px] lg:leading-[1.12]">
              La chaleur d&apos;un vrai feu de chêne, livrée prête à brûler.
            </h1>

            <p className="animate-hero-3 max-w-2xl text-base leading-relaxed text-[#f2ded8]/90 sm:text-lg">
              Préparez l&apos;hiver dès maintenant : des bûches de chêne, charme, frêne et
              hêtre séchées à cœur (≤ 18–20 % d&apos;humidité) pour un allumage immédiat et
              une braise durable. Quantités saisonnières limitées, livrées gratuitement
              sous 48 h ouvrées.
            </p>

            <div className="animate-hero-4 flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#catalogue"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-primary-foreground btn-glow sm:text-base"
              >
                <span>Profiter des offres d&apos;hiver</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#selection-phares"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/12 px-7 py-3.5 text-sm font-bold text-[#fff8f3] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200/70 hover:bg-white/22 sm:text-base"
              >
                Découvrir nos palettes phares
              </a>
            </div>

            <div className="animate-hero-4 flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-semibold text-[#f2ded8]/85">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-amber-300" aria-hidden="true" />
                Livraison offerte (0 €)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-amber-300" aria-hidden="true" />
                Expédition sous 48 h ouvrées
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                Stocks de décembre disponibles
              </span>
            </div>
          </div>

          {/* 2. SÉLECTION PHARE DANS LE HERO (3 cartes 3D réelles de la boutique) */}
          <div id="selection-phares" className="animate-hero-5 mt-14 lg:mt-16">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#fff8f3] sm:text-2xl">
                  Nos palettes de bois prêtes à brûler
                </h2>
                <p className="mt-1 text-sm text-[#f2ded8]/80">
                  Palettes filmées, propres et livrées gratuitement au plus près de votre foyer.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Humidité contrôlée &lt; 18–20 %
              </span>
            </div>

            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <Card key={i} className="p-5">
                    <Skeleton className="aspect-[4/3] w-full" />
                    <Skeleton className="mt-4 h-5 w-3/4" />
                    <Skeleton className="mt-4 h-11 w-full" />
                  </Card>
                ))}
              </div>
            ) : featuredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {featuredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    badgeOverride={
                      index === 1 ? "La plus demandée" : undefined
                    }
                    featuredBorder={index === 1}
                    isSelected={selectedProductId === product.id}
                    onSelect={() => setSelectedProductId(product.id)}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 3. FORMATS ET ESSENCES POUR CHAQUE FOYER (Catalogue complet filtrable) */}
      <section id="catalogue" className="bg-background py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h2 className="font-serif text-3xl font-bold tracking-tight text-wood sm:text-4xl">
                Formats et essences pour chaque foyer
              </h2>
              <p className="mt-2 text-base text-muted-foreground">
                Sélectionnez votre format selon votre appareil et votre fréquence
                d&apos;utilisation : bûches de 25 cm à 1 m en mélange de feuillus durs ou
                100 % hêtre séché au four.
              </p>
            </div>

            {/* Filter chips d'essence */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filtrer par essence"
            >
              {[
                { key: "all", label: "Tous les formats" },
                { key: "melange", label: "Mélange feuillus durs" },
                { key: "hetre", label: "100 % Hêtre séché" },
              ].map((chip) => {
                const active = selectedEssence === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedEssence(chip.key)}
                    className={cn(
                      "rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 sm:text-sm",
                      active
                        ? "bg-primary text-primary-foreground btn-glow"
                        : "border border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary",
                    )}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Barre de recherche & filtre longueur */}
          <div className="mb-8 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search
                className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher une longueur, une essence (33cm, hêtre, stères...)"
                aria-label="Rechercher un produit"
                className="pl-10"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                value={selectedLength}
                onChange={(e) => setSelectedLength(e.target.value)}
                aria-label="Filtrer par longueur de bûches"
                className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">Toutes les longueurs de bûches</option>
                {lengthOptions.map((len) => (
                  <option key={len} value={len}>
                    Bûches {len}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2 sm:col-span-2">
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="w-full"
              >
                Réinitialiser
              </Button>
            </div>
          </div>

          {/* Grille produits 3D */}
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
              title="Aucun produit ne correspond à votre recherche"
              description="Modifiez vos filtres ou réinitialisez la recherche pour afficher toutes nos palettes disponibles."
              action={
                <Button type="button" variant="outline" onClick={resetFilters}>
                  Afficher tout le catalogue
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
        </div>
      </section>

      {/* 4. LA QUALITÉ AVANT TOUT — Des feuillus durs, rien d'autre */}
      <section className="relative overflow-hidden border-t border-border bg-gradient-to-b from-secondary/75 to-secondary/35 py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-primary shadow-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              La qualité avant tout
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-wood sm:text-4xl">
              Des feuillus durs, rien d&apos;autre
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              Chêne, hêtre, charme : les seules essences qui garantissent un feu long, une
              belle braise et une chaleur constante tout au long de l&apos;hiver.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
            {[
              {
                name: "Chêne",
                desc: "Le bois de référence. Combustion longue et régulière, belle braise, chaleur constante.",
                footer: "Flambée longue · Forte densité",
                badge: "Essence noble",
                icon: Disc,
                accentClass: "border-primary/25",
              },
              {
                name: "Hêtre",
                desc: "Allumage facile et flamme vive. Parfait pour monter vite en température.",
                footer: "Allumage rapide · Flamme claire",
                badge: "Chaleur immédiate",
                icon: Flame,
                accentClass: "border-primary/60",
              },
              {
                name: "Charme",
                desc: "Le plus dense de nos feuillus. Il tient les braises des heures durant.",
                footer: "Braise durable · Haut pouvoir calorifique",
                badge: "Densité maximale",
                icon: Zap,
                accentClass: "border-accent/40",
              },
            ].map((essence) => {
              const Icon = essence.icon;
              return (
                <TiltCard3D key={essence.name}>
                  <article
                    className={cn(
                      "group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-card/95 p-7 shadow-md transition-all duration-300 hover:border-primary/70 hover:shadow-[0_22px_45px_-14px_rgba(158,95,28,0.28)]",
                      essence.accentClass,
                    )}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 group-hover:bg-amber-400/20"
                    />

                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/20 bg-secondary/75 text-primary shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_20px_rgba(217,119,6,0.45)]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-bold text-wood">
                          {essence.badge}
                        </span>
                      </div>

                      <h3 className="mt-5 font-serif text-2xl font-bold text-wood">
                        {essence.name}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {essence.desc}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-border/80 pt-4">
                      <p className="text-xs font-bold tracking-wide text-primary">
                        {essence.footer}
                      </p>
                    </div>
                  </article>
                </TiltCard3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. SIMPLE & SANS EFFORT — Commandez. On s'occupe du reste. */}
      <section className="border-t border-border bg-background py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              Simple &amp; sans effort
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-wood sm:text-4xl">
              Commandez. On s&apos;occupe du reste.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: "01",
                title: "Vous commandez",
                desc: "En quelques clics, paiement 100 % sécurisé.",
              },
              {
                num: "02",
                title: "On prépare",
                desc: "Votre bois sec est emballé avec soin sous 48 h.",
              },
              {
                num: "03",
                title: "On expédie",
                desc: "Livraison gratuite partout en France, suivi en temps réel.",
              },
              {
                num: "04",
                title: "Vous profitez",
                desc: "Un bois prêt à brûler, une belle flambée immédiate.",
              },
            ].map((item) => (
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

                    <h3 className="mt-4 font-serif text-lg font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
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

      {/* 7. SECTION RÉASSURANCE SOMBRE : L'exigence d'un bois noble */}
      <section className="bg-wood-dark py-16 text-[#fff8f3] lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1 text-xs font-semibold text-amber-300">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                100 % Forêts françaises gérées durablement
              </div>

              <h2 className="font-serif text-3xl font-bold leading-tight text-[#fff8f3] sm:text-4xl">
                L&apos;exigence d&apos;un bois noble, du séchoir jusqu&apos;à votre âtre.
              </h2>

              <p className="text-base leading-relaxed text-[#f2ded8]/80">
                Chaque bûche est issue de forêts françaises gérées durablement, fendue avec
                précision et contrôlée avant mise sur palette filmée.
              </p>

              {/* Photo de la galerie intégrée avec animation 3D */}
              <div className="perspective-1000 pt-2">
                <div className="animate-float-3d overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
                  <img
                    src="/galerie/46-bois-brule-cheminee-800.jpg"
                    alt="Flambée de bois sec Bois Premium dans une cheminée"
                    loading="lazy"
                    className="h-52 w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: Thermometer,
                  title: "Séchage maîtrisé (≤ 18–20 %)",
                  desc: "Séchage contrôlé et étuvage garantissant une flamme vive, zéro goudronnage et des vitres de poêle propres.",
                },
                {
                  icon: Zap,
                  title: "Haut rendement calorifique",
                  desc: "Essences dures (chêne, hêtre, charme, frêne) offrant ≥ 3,9 kWh.kg-1 et une braise généreuse toute la soirée.",
                },
                {
                  icon: PackageCheck,
                  title: "Préparation soignée",
                  desc: "Bois calibré, fendu et conditionné en palettes filmées propres, livrées au plus près de chez vous.",
                },
                {
                  icon: Headphones,
                  title: "Support réactif 6j/7",
                  desc: "Un interlocuteur dédié pour adapter le créneau de livraison et vous conseiller sur la longueur adaptée.",
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="group rounded-2xl border border-white/12 bg-white/5 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/40 hover:bg-white/10 hover:shadow-[0_18px_36px_-12px_rgba(217,119,6,0.25)]"
                  >
                    <Icon
                      className="h-7 w-7 text-amber-300 transition-transform duration-300 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 font-serif text-lg font-bold text-[#fff8f3]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#f2ded8]/80">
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
