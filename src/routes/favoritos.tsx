import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useFavoritesStore } from "@/store/favorites";
import { useProducts } from "@/hooks/use-data";
import { ProductGrid } from "@/components/ProductGrid";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/favoritos")({ component: Favorites });

function Favorites() {
  const ids = useFavoritesStore((s) => s.ids);
  const { data: products, isLoading } = useProducts();
  const favs = products?.filter((p) => ids.includes(p.id));

  if (!ids.length) {
    return (
      <ShopLayout>
<div className="container mx-auto flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <Heart className="mb-4 h-16 w-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Aún no tenés favoritos</h1>
        <p className="mt-2 text-muted-foreground">Tocá el corazón en cualquier producto para guardarlo acá.</p>
        <Link to="/catalogo"><Button className="mt-6">Explorar catálogo</Button></Link>
      </div>
    </ShopLayout>
    );
  }

  return (
    <ShopLayout>
<div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Mis favoritos</h1>
      <ProductGrid products={favs} loading={isLoading} />
    </div>
  </ShopLayout>
  );
}
