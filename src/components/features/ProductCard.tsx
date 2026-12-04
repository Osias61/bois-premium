import { Link, useNavigate } from "react-router-dom";
import { Check, Flame, Ruler, ShoppingBag, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const outOfStock = product.stock <= 0;

  const handleAddAndRedirect = () => {
    addToCart(product, 1);
    showToast(`"${product.name}" ajouté au panier.`);
    navigate("/panier");
  };

  return (
    <Card className="group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        to={`/produit/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.discountPercent ? (
            <Badge className="border-wood bg-wood text-wood-foreground">
              -{product.discountPercent} %
            </Badge>
          ) : null}
          {product.moistureLevel && (
            <Badge variant="success" className="bg-card/95 backdrop-blur">
              Humidité {product.moistureLevel}
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-semibold text-wood">
            <Ruler className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {product.logLength}
          </span>
          {product.volume && (
            <span className="font-medium">{product.volume}</span>
          )}
        </div>

        <Link
          to={`/produit/${product.slug}`}
          className="mt-2 block text-base font-semibold leading-snug text-foreground hover:text-primary"
        >
          {product.name}
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {product.shortSummary}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {product.rating ? (
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              {product.rating}/5
              {product.reviewsCount ? ` (${product.reviewsCount})` : ""}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1 font-medium text-accent">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {outOfStock ? "Rupture temporaire" : "Livraison offerte"}
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl font-bold text-foreground">
              {formatPrice(product.priceCents)}
            </span>
            {product.compareAtPriceCents &&
            product.compareAtPriceCents > product.priceCents ? (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.compareAtPriceCents)}
              </span>
            ) : null}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="primary"
              disabled={outOfStock}
              onClick={handleAddAndRedirect}
              className="w-full"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {outOfStock ? "Indisponible" : "Ajouter au panier"}
            </Button>
            <Link
              to={`/produit/${product.slug}`}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Flame className="mr-1.5 h-4 w-4 text-accent" aria-hidden="true" />
              Détails
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
