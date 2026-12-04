import { useCallback, useEffect, useMemo, useState } from "react";
import { Flame, Mail, PackageCheck, Search, ShieldCheck, Truck } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductCard } from "@/components/features/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { fetchPublicProducts } from "@/services/shopService";
import type { Product } from "@/types";

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedLength, setSelectedLength] = useState<string>("all");
  const [selectedEssence, setSelectedEssence] = useState<string>("all");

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
        (selectedEssence === "melange" && !p.essence.toLowerCase().includes("100 % hêtre"));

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
      {/* Hero section */}
      <section className="border-b border-border bg-gradient-to-b from-secondary/80 to-background">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <Badge variant="success" className="mb-4">
              100 % Bois français • Prêt à brûler
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-wood sm:text-5xl">
              Du bois de chauffage sec, livré gratuitement chez vous.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Palettes de feuillus durs (chêne, charme, hêtre, frêne) et 100 % hêtre séché au four.
              Commandez en quelques clics sans paiement immédiat : recevez votre récapitulatif puis
              réglez via notre lien sécurisé Stripe.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#catalogue"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-6 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                Voir nos palettes
              </a>
              <a
                href="#comment-ca-marche"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-border bg-card px-6 text-base font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Comment commander ?
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="overflow-hidden border-border bg-card shadow-md">
              <div className="bg-wood px-6 py-3.5 text-wood-foreground">
                <h2 className="text-base font-semibold">
                  Les garanties Bois Premium
                </h2>
              </div>
              <ul className="space-y-4 p-6 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
                    <Flame className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">Allumage immédiat (≤ 20 %)</p>
                    <p className="text-muted-foreground">
                      Séchage contrôlé pour un rendement maximal et sans encrassement.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-accent">
                    <Truck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">Livraison offerte sur palette</p>
                    <p className="text-muted-foreground">
                      Palette filmée et expédiée sous 48 h ouvrées partout en France métropolitaine.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-wood/12 text-wood">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">Paiement Stripe vérifié par email</p>
                    <p className="text-muted-foreground">
                      Validez d&apos;abord votre livraison ; nous vous envoyons votre lien Stripe par mail.
                    </p>
                  </div>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section id="catalogue" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Notre catalogue de bois de chauffe
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choisissez la longueur adaptée à votre poêle, insert ou cheminée.
            </p>
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            {filteredProducts.length} produit{filteredProducts.length > 1 ? "s" : ""} disponible
            {filteredProducts.length > 1 ? "s" : ""}
          </p>
        </div>

        {/* Barre de filtres */}
        <div className="mt-6 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <Search
              className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher (33cm, hêtre, palette...)"
              aria-label="Rechercher un produit"
              className="pl-10"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedEssence}
              onChange={(e) => setSelectedEssence(e.target.value)}
              aria-label="Filtrer par essence"
              className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">Toutes les essences</option>
              <option value="melange">Mélange feuillus durs</option>
              <option value="hetre">100 % Hêtre séché au four</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedLength}
              onChange={(e) => setSelectedLength(e.target.value)}
              aria-label="Filtrer par longueur de bûches"
              className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">Toutes les longueurs</option>
              {lengthOptions.map((len) => (
                <option key={len} value={len}>
                  Bûches {len}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-1">
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="w-full px-2"
              title="Réinitialiser les filtres"
            >
              Reset
            </Button>
          </div>
        </div>

        {/* États */}
        <div className="mt-8">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Card key={idx} className="overflow-hidden p-4">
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
              description="Essayez de modifier vos filtres ou réinitialisez la recherche pour voir toutes nos palettes disponibles."
              action={
                <Button type="button" variant="outline" onClick={resetFilters}>
                  Afficher tout le catalogue
                </Button>
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Comment ça marche */}
      <section
        id="comment-ca-marche"
        className="border-t border-border bg-secondary/40 py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Comment se déroule votre commande ?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Un processus simple, humain et sans mauvaise surprise avant expédition.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <Card className="p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-wood text-sm font-bold text-wood-foreground">
                1
              </span>
              <h3 className="mt-4 text-lg font-semibold">Ajoutez votre palette au panier</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                En cliquant sur « Ajouter au panier », vous êtes dirigé directement vers votre panier pour finaliser.
              </p>
            </Card>

            <Card className="p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                2
              </span>
              <h3 className="mt-4 text-lg font-semibold">Renseignez votre adresse de livraison</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Validez vos coordonnées : vous recevez immédiatement le récapitulatif complet par email.
              </p>
            </Card>

            <Card className="p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">Recevez votre lien de paiement Stripe</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Notre équipe vérifie les modalités de livraison et vous envoie par email votre lien sécurisé Stripe.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
