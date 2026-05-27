import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFavoritesStore } from "@/store/favorites";
import { useCartStore } from "@/store/cart";
import { useDiscounts } from "@/hooks/use-data";
import { formatARS, priceWithDiscount } from "@/lib/api";
import type { Product } from "@/types";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const { has, toggle } = useFavoritesStore();
  const addToCart = useCartStore((s) => s.add);
  const { data: discounts } = useDiscounts();
  const discount = discounts?.find((d) => d.id === product.discountId);
  const finalPrice = priceWithDiscount(product.price, discount?.percentage);
  const isFav = has(product.id);

  return (
    <Card className="group relative overflow-hidden border-0 bg-card shadow-card transition-all duration-300 hover:shadow-elegant">
      <Link to="/producto/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {discount && (
            <Badge className="absolute left-3 top-3 border-0 bg-primary text-primary-foreground shadow-md">
              -{discount.percentage}%
            </Badge>
          )}
          {product.stock < 10 && product.stock > 0 && (
            <Badge variant="secondary" className="absolute right-3 top-3 border-0 bg-warning/90 text-warning-foreground backdrop-blur">
              Últimas {product.stock}
            </Badge>
          )}
        </div>
      </Link>
      <button
        onClick={(e) => { e.preventDefault(); toggle(product.id); }}
        className={cn(
          "absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-background/80 shadow-sm backdrop-blur transition-all hover:scale-110",
          discount && "top-12"
        )}
        aria-label="Favorito"
      >
        <Heart className={cn("h-4 w-4 transition-colors", isFav ? "fill-primary text-primary" : "text-muted-foreground")} />
      </button>

      <div className="space-y-2 p-4">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-foreground">{product.rating}</span>
          <span>({product.reviews})</span>
          <span className="mx-1">·</span>
          <span className="truncate">{product.brand}</span>
        </div>
        <Link to="/producto/$slug" params={{ slug: product.slug }}>
          <h3 className="line-clamp-2 text-sm font-medium leading-snug hover:text-primary">{product.name}</h3>
        </Link>
        <div className="flex items-end justify-between pt-2">
          <div>
            {discount && (
              <div className="text-xs text-muted-foreground line-through">{formatARS(product.price)}</div>
            )}
            <div className="text-lg font-bold tracking-tight">{formatARS(finalPrice)}</div>
          </div>
          <Button
            size="icon"
            variant="default"
            disabled={product.stock === 0}
            onClick={(e) => { e.preventDefault(); addToCart(product.id); toast.success("Agregado al carrito"); }}
            className="shrink-0 shadow-sm"
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
