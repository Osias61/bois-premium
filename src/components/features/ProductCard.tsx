import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Flame, Ruler, ShoppingBag, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TiltCard3D } from "@/components/features/TiltCard3D";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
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
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleAddAndRedirect = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock || justAdded) return;

    addToCart(product, 1);
    setJustAdded(true);
    showToast(`"${product.name}" ajouté au panier — redirection...`);

    window.setTimeout(() => {
      navigate("/panier");
    }, 520);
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
          className="relative block aspect-[4/3] overflow-hidden bg-muted"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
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
                Humidité {product.moistureLevel}
              </Badge>
            )}
          </div>
          <span className="absolute top-3 right-3 rounded-full bg-card/95 px-2.5 py-1 font-mono text-xs font-semibold text-foreground shadow-xs backdrop-blur-sm">
            {product.logLength.split("(")[0].trim()}
          </span>
        </Link>

        <div className="relative z-20 flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-semibold text-wood">
              <Ruler className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {product.logLength}
            </span>
            {product.volume && (
              <span className="font-mono font-semibold text-foreground/80">
                {product.volume}
              </span>
            )}
          </div>

          <Link
            to={`/produit/${product.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="mt-2 block font-serif text-lg font-bold leading-snug text-foreground transition-colors hover:text-primary"
          >
            {product.name}
          </Link>

          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {product.shortSummary}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {product.rating ? (
              <span className="inline-flex items-center gap-1 font-medium text-foreground">
                <Star
                  className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                  aria-hidden="true"
                />
                {product.rating}/5
                {product.reviewsCount ? ` (${product.reviewsCount})` : ""}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1 font-semibold text-accent">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {outOfStock ? "Rupture temporaire" : "Livraison offerte"}
            </span>
          </div>

          <div className="mt-auto pt-5">
            <div className="flex items-baseline justify-between gap-2 border-t border-border/60 pt-4">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Prix TTC
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
                    {formatPrice(product.priceCents)}
                  </span>
                  {product.compareAtPriceCents &&
                  product.compareAtPriceCents > product.priceCents ? (
                    <span className="font-mono text-xs text-muted-foreground line-through tabular-nums">
                      {formatPrice(product.compareAtPriceCents)}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button
                type="button"
                variant={justAdded ? "accent" : "primary"}
                disabled={outOfStock}
                onClick={handleAddAndRedirect}
                className={cn(
                  "w-full",
                  justAdded && "scale-[1.02] transition-all duration-200",
                )}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Ajouté !
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    {outOfStock ? "Indisponible" : "Ajouter au panier"}
                  </>
                )}
              </Button>

              <Link
                to={`/produit/${product.slug}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-bold text-foreground transition-all duration-200 hover:border-primary/40 hover:bg-secondary"
              >
                <Flame className="mr-1.5 h-4 w-4 text-primary" aria-hidden="true" />
                Détails
              </Link>
            </div>
          </div>
        </div>
      </article>
    </TiltCard3D>
  );
}
