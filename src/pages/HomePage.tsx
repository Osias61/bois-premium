import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Flame,
  Headphones,
  MailCheck,
  PackageCheck,
  Search,
  ShoppingBag,
  Sparkles,
  Thermometer,
  Truck,
  Zap,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductCard } from "@/components/features/ProductCard";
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
            {/* Barre d'accroche Hero avec hover lumineux */}
            <a
              href="#catalogue"
              className="animate-hero-1 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/12 px-4 py-2 text-xs font-bold tracking-wide text-[#fff3e8] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/70 hover:bg-primary/45 hover:shadow-[0_0_24px_rgba(217,119,6,0.45)] sm:text-sm"
            >
              <span
                className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#f59e0b]"
                aria-hidden="true"
              />
              <span>
                Bois sec prêt à l&apos;emploi (≤ 20 %) • Livraison offerte partout en France
              </span>
            </a>

            <h1 className="animate-hero-2 font-serif text-3xl font-bold leading-tight tracking-tight text-[#fff8f3] sm:text-5xl lg:text-[56px] lg:leading-[1.12]">
              La chaleur d&apos;un vrai feu de chêne, livrée prête à brûler.
            </h1>

            <p className="animate-hero-3 max-w-2xl text-base leading-relaxed text-[#f2ded8]/90 sm:text-lg">
              Des bûches de chêne, charme, frêne et hêtre séchées à cœur (≤ 18–20 %
              d&apos;humidité) pour un allumage immédiat, une braise durable et zéro corvée
              de stockage. Commandez sans paiement immédiat : recevez votre lien Stripe par
              e-mail après validation.
            </p>

            <div className="animate-hero-4 flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#catalogue"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-primary-foreground btn-glow sm:text-base"
              >
                <span>Commander mon bois</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#selection-phares"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/12 px-7 py-3.5 text-sm font-bold text-[#fff8f3] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200/70 hover:bg-white/22 sm:text-base"
              >
                Découvrir nos palettes phares
              </a>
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

      {/* 4. COMMENT ÇA MARCHE : COMMANDE & LIVRAISON (4 étapes) */}
      <section
        id="comment-ca-marche"
        className="border-y border-border bg-secondary/45 py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-serif text-3xl font-bold text-wood sm:text-4xl">
              Comment ça marche : commande &amp; livraison
            </h2>
            <p className="mt-2 text-base text-muted-foreground">
              Un parcours simple et humain : vous préparez votre panier en ligne, et nous
              validons chaque livraison avant l&apos;envoi de votre lien de paiement sécurisé.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: PackageCheck,
                title: "1. Choix du bois",
                subtitle: "Palettes de 1,7 à 3,3 stères",
                desc: "Sélectionnez vos bûches (25 cm à 1 m) ou votre palette 100 % hêtre adaptée à votre appareil.",
                tone: "bg-wood/12 text-wood",
              },
              {
                icon: ShoppingBag,
                title: "2. Ajout au panier",
                subtitle: "Redirection directe, sans compte",
                desc: "Ajoutez votre bois en un clic : vous êtes dirigé immédiatement vers votre panier.",
                tone: "bg-primary/12 text-primary",
              },
              {
                icon: Truck,
                title: "3. Coordonnées",
                subtitle: "Livraison offerte en France",
                desc: "Renseignez votre adresse et vos instructions d'accès en toute simplicité.",
                tone: "bg-accent/12 text-accent",
              },
              {
                icon: MailCheck,
                title: "4. Paiement Stripe",
                subtitle: "Lien envoyé par e-mail",
                desc: "Vous recevez votre récapitulatif, puis notre équipe vous envoie votre lien Stripe par e-mail après validation.",
                tone: "bg-primary/12 text-primary",
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <TiltCard3D key={step.title}>
                  <article className="flex h-full flex-col gap-4 rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
                    <div
                      className={cn(
                        "inline-flex h-12 w-12 items-center justify-center rounded-full",
                        step.tone,
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-foreground">
                        {step.title}
                      </h3>
                      <p className="text-xs font-semibold text-primary">
                        {step.subtitle}
                      </p>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {step.desc}
                    </p>
                  </article>
                </TiltCard3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. SECTION RÉASSURANCE SOMBRE : L'exigence d'un bois noble */}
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
