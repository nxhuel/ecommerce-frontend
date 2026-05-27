import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useProduct, useProducts, useDiscounts, useReviews, useUsers, useCategories } from "@/hooks/use-data";
import { services } from "@/lib/services";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { formatARS, priceWithDiscount } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Heart, ShoppingCart, Star, Truck, ShieldCheck, RotateCcw, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { useFavoritesStore } from "@/store/favorites";
import { toast } from "sonner";
import { ProductGrid } from "@/components/ProductGrid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/producto/$slug")({ component: ProductDetail });

function ProductDetail() {
  const { slug } = useParams({ from: "/producto/$slug" });
  const { data: product } = useProduct(slug);
  const { data: discounts } = useDiscounts();
  const { data: allProducts } = useProducts();
  const { data: reviews } = useReviews(product?.id);
  const { data: users } = useUsers();
  const { data: categories } = useCategories();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const add = useCartStore((s) => s.add);
  const { has, toggle } = useFavoritesStore();

  const reviewMutation = useMutation({
    mutationFn: () => services.createReview({
      productId: product!.id,
      userId: user!.id,
      rating: reviewRating,
      comment: reviewComment,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", product!.id] });
      toast.success("Reseña publicada");
      setReviewRating(0);
      setReviewComment("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!product) {
    return <div className="container mx-auto p-10 text-center text-muted-foreground">Producto no encontrado</div>;
  }

  const discount = discounts?.find((d) => d.id === product.discountId);
  const finalPrice = priceWithDiscount(product.price, discount?.percentage);
  const cat = categories?.find((c) => c.id === product.categoryId);
  const related = allProducts?.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4);
  const isFav = has(product.id);

  return (
    <ShopLayout>
<div className="container mx-auto px-4 py-8">
      <nav className="mb-4 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-primary">Inicio</Link> /{" "}
        <Link to="/catalogo" className="hover:text-primary">Catálogo</Link> /{" "}
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl bg-muted shadow-card">
            <img src={product.images[activeImg]} alt={product.name} className="h-full w-full object-cover" />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${i === activeImg ? "border-primary" : "border-transparent"}`}>
                  <img src={img} className="h-full w-full object-cover" alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="secondary">{cat?.name}</Badge>
            <span className="text-muted-foreground">SKU: {product.sku}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <Star className="h-4 w-4 fill-warning text-warning" />
            <span className="font-medium">{product.rating}</span>
            <span className="text-muted-foreground">({product.reviews} reseñas)</span>
            <span className="text-muted-foreground">· {product.brand}</span>
          </div>

          <div className="mt-6 flex items-end gap-3">
            <div className="text-4xl font-bold">{formatARS(finalPrice)}</div>
            {discount && (
              <>
                <div className="text-lg text-muted-foreground line-through">{formatARS(product.price)}</div>
                <Badge className="bg-primary">-{discount.percentage}%</Badge>
              </>
            )}
          </div>
          {discount && <p className="mt-1 text-sm text-success">¡Ahorrás {formatARS(product.price - finalPrice)}!</p>}

          <p className="mt-6 text-muted-foreground">{product.description}</p>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-md border">
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></Button>
              <span className="w-10 text-center">{qty}</span>
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.min(product.stock, q + 1))}><Plus className="h-4 w-4" /></Button>
            </div>
            <span className="text-sm text-muted-foreground">{product.stock} disponibles</span>
          </div>

          <div className="mt-6 flex gap-3">
            <Button size="lg" className="flex-1 shadow-elegant"
              disabled={product.stock === 0}
              onClick={() => { add(product.id, qty); toast.success(`Agregado al carrito (${qty})`); }}>
              <ShoppingCart className="mr-2 h-4 w-4" /> Agregar al carrito
            </Button>
            <Button size="lg" variant="outline" onClick={() => toggle(product.id)}>
              <Heart className={`h-5 w-5 ${isFav ? "fill-primary text-primary" : ""}`} />
            </Button>
          </div>

          <Card className="mt-6 grid grid-cols-3 gap-4 p-4 text-center">
            <div><Truck className="mx-auto mb-1 h-5 w-5 text-primary" /><div className="text-xs">Envío gratis +$50.000</div></div>
            <div><RotateCcw className="mx-auto mb-1 h-5 w-5 text-primary" /><div className="text-xs">Devolución 15 días</div></div>
            <div><ShieldCheck className="mx-auto mb-1 h-5 w-5 text-primary" /><div className="text-xs">Compra protegida</div></div>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="desc" className="mt-12">
        <TabsList>
          <TabsTrigger value="desc">Descripción</TabsTrigger>
          <TabsTrigger value="reviews">Reseñas ({reviews?.length ?? 0})</TabsTrigger>
        </TabsList>
        <TabsContent value="desc" className="prose max-w-none pt-4 text-muted-foreground">
          <p>{product.description}</p>
          <p className="mt-3">Marca: <strong className="text-foreground">{product.brand}</strong></p>
        </TabsContent>
        <TabsContent value="reviews" className="space-y-4 pt-4">
          {user && (
            <Card className="p-4">
              <h4 className="mb-3 text-sm font-semibold">Dejá tu reseña</h4>
              <div className="mb-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => setReviewRating(s)}>
                    <Star className={cn("h-5 w-5 transition-colors", s <= reviewRating ? "fill-warning text-warning" : "text-muted-foreground")} />
                  </button>
                ))}
              </div>
              <Textarea placeholder="Contá tu experiencia..." value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} className="mb-3" />
              <Button size="sm" disabled={!reviewRating || !reviewComment.trim() || reviewMutation.isPending}
                onClick={() => reviewMutation.mutate()}>
                {reviewMutation.isPending ? "Publicando..." : "Publicar reseña"}
              </Button>
            </Card>
          )}
          {reviews?.length ? reviews.map((r) => {
            const u = users?.find((x) => x.id === r.userId);
            return (
              <Card key={r.id} className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar><AvatarImage src={u?.avatar} /><AvatarFallback>{u?.name.slice(0,2)}</AvatarFallback></Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{u?.name}</div>
                      <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-warning text-warning" />)}</div>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{r.comment}</p>
                  </div>
                </div>
              </Card>
            );
          }) : !user && <p className="text-sm text-muted-foreground">Iniciá sesión para dejar una reseña.</p>}
          {(!reviews?.length && user) && <p className="text-sm text-muted-foreground">Aún no hay reseñas. ¡Sé el primero!</p>}
        </TabsContent>
      </Tabs>

      {related && related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 text-2xl font-bold">También te puede gustar</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  </ShopLayout>
  );
}
