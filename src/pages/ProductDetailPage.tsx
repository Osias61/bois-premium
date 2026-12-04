import { useCallback, useEffect, useState } from "react";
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
  Star,
  Truck,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { formatPrice } from "@/lib/utils";
import { fetchProductBySlug } from "@/services/shopService";
import type { Product } from "@/types";

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!slug) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProductBySlug(slug);
      setProduct(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de charger ce produit.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleAddToCart = () => {
    if (!product || justAdded) return;
    addToCart(product, quantity);
    setJustAdded(true);
    showToast(`${quantity} × "${product.name}" ajouté au panier — redirection...`);
    window.setTimeout(() => {
      navigate("/panier");
    }, 520);
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour au catalogue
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
        ) : !product ? (
          <div className="mt-6">
            <EmptyState
              icon={<Flame className="h-6 w-6" aria-hidden="true" />}
              title="Produit introuvable"
              description="Ce produit n'existe pas ou n'est plus proposé à la vente."
              action={
                <Link
                  to="/"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Revenir au catalogue
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-10 lg:grid-cols-12">
            {/* Visuel */}
            <div className="lg:col-span-6">
              <Card className="overflow-hidden border-2 border-primary/20 shadow-lg">
                <div className="relative aspect-[4/3] bg-muted">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    {product.discountPercent ? (
                      <Badge className="border-wood bg-wood text-sm text-wood-foreground shadow-md">
                        Offre Hiver -{product.discountPercent} %
                      </Badge>
                    ) : null}
                    {product.stock > 0 && product.stock <= 30 && (
                      <Badge className="border-amber-300 bg-amber-100 text-xs text-amber-950 shadow-sm">
                        Stock limité : {product.stock} restantes
                      </Badge>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* Détails et achat */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{product.category}</Badge>
                <Badge variant="success">{product.availability}</Badge>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
                {product.name}
              </h1>

              {product.rating ? (
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                    {product.rating}/5
                  </span>
                  {product.reviewsCount ? (
                    <span>({product.reviewsCount} avis clients)</span>
                  ) : null}
                </div>
              ) : null}

              {/* Encart Offre Spéciale Décembre & Économies */}
              {product.compareAtPriceCents &&
              product.compareAtPriceCents > product.priceCents ? (
                <div className="mt-4 rounded-xl border border-primary/35 bg-gradient-to-r from-amber-50 via-secondary/60 to-amber-50 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-primary uppercase tracking-wide">
                      <Flame className="h-4 w-4" aria-hidden="true" />
                      Promotion Spéciale Décembre (-{product.discountPercent ?? Math.round(((product.compareAtPriceCents - product.priceCents) / product.compareAtPriceCents) * 100)} %)
                    </span>
                    <span className="rounded-full bg-accent px-2.5 py-0.5 text-accent-foreground">
                      Économisez {formatPrice(product.compareAtPriceCents - product.priceCents)}
                    </span>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-3xl font-bold text-foreground tabular-nums">
                  {formatPrice(product.priceCents)}
                </span>
                {product.compareAtPriceCents &&
                product.compareAtPriceCents > product.priceCents ? (
                  <span className="font-mono text-lg text-muted-foreground line-through tabular-nums">
                    {formatPrice(product.compareAtPriceCents)}
                  </span>
                ) : null}
                <span className="text-xs font-bold text-accent">TTC • Livraison offerte</span>
              </div>

              {/* Jauge réelle de stock limité */}
              {product.stock > 0 && (
                <div className="mt-4 rounded-xl border border-amber-300/70 bg-amber-50/75 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2 font-bold text-wood">
                    <span>
                      Stock saisonnier limité : plus que {product.stock} palette
                      {product.stock > 1 ? "s" : ""} disponible
                      {product.stock > 1 ? "s" : ""}
                    </span>
                    <span className="text-primary">Expédition 48 h</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-amber-200/80">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-wood via-primary to-amber-500 transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.max(15, Math.round((product.stock / 35) * 100)))}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <p className="mt-4 leading-relaxed text-muted-foreground">
                {product.shortSummary}
              </p>

              {/* Sélecteur quantité + CTA */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center rounded-lg border border-border bg-card">
                  <button
                    type="button"
                    aria-label="Diminuer la quantité"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-11 w-11 items-center justify-center text-foreground hover:bg-muted disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-10 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Augmenter la quantité"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock || 99, q + 1))
                    }
                    disabled={quantity >= (product.stock || 99)}
                    className="flex h-11 w-11 items-center justify-center text-foreground hover:bg-muted disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <Button
                  type="button"
                  size="lg"
                  variant={justAdded ? "accent" : "primary"}
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                  className="flex-1"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-5 w-5" aria-hidden="true" />
                      Ajouté ! Redirection...
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                      {product.stock <= 0 ? "Rupture de stock" : "Ajouter au panier"}
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-5 grid gap-3 rounded-xl border border-border bg-secondary/40 p-4 text-sm">
                <div className="flex items-center gap-2.5 text-foreground">
                  <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                  Livraison offerte en palette filmée sous 48 h ouvrées
                </div>
                <div className="flex items-center gap-2.5 text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  Paiement par lien Stripe envoyé par email après validation
                </div>
                <div className="flex items-center gap-2.5 text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  Stock disponible : {product.stock} palette{product.stock > 1 ? "s" : ""}
                </div>
              </div>

              {/* Caractéristiques techniques */}
              <div className="mt-8">
                <h2 className="text-lg font-semibold text-foreground">
                  Caractéristiques techniques
                </h2>
                <dl className="mt-3 divide-y divide-border rounded-xl border border-border bg-card text-sm">
                  {[
                    ["Essence", product.essence],
                    ["Longueur des bûches", product.logLength],
                    ["Volume / Stères", product.volume],
                    ["Poids approximatif", product.weightApprox],
                    ["Taux d'humidité", product.moistureLevel],
                    ["Séchage", product.drying],
                    ["Pouvoir calorifique (PCI)", product.pci],
                    ["Taux de cendre", product.ashRate],
                    ["Qualité", product.quality],
                    ["Origine", product.origin],
                    ["Conditionnement", product.conditioning],
                    ["Utilisation", product.usageTiming],
                  ]
                    .filter(([, value]) => Boolean(value))
                    .map(([label, value]) => (
                      <div
                        key={label}
                        className="flex flex-col justify-between gap-1 px-4 py-2.5 sm:flex-row sm:items-center"
                      >
                        <dt className="font-medium text-muted-foreground">{label}</dt>
                        <dd className="font-semibold text-foreground">{value}</dd>
                      </div>
                    ))}
                </dl>
              </div>

              {/* Description complète */}
              {product.description && (
                <div className="mt-8">
                  <h2 className="text-lg font-semibold text-foreground">
                    Description complète
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {product.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
