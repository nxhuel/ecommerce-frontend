import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useCartStore } from "@/store/cart";
import { useProducts, useDiscounts } from "@/hooks/use-data";
import { formatARS, priceWithDiscount } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/carrito")({ component: Cart });

function Cart() {
  const { items, update, remove } = useCartStore();
  const { data: products } = useProducts();
  const { data: discounts } = useDiscounts();

  const detailed = items.map((it) => {
    const p = products?.find((x) => x.id === it.productId);
    const d = discounts?.find((dd) => dd.id === p?.discountId);
    const unit = p ? priceWithDiscount(p.price, d?.percentage) : 0;
    return { ...it, product: p, unit, subtotal: unit * it.qty };
  }).filter((x) => x.product);

  const subtotal = detailed.reduce((acc, x) => acc + x.subtotal, 0);
  const shipping = subtotal > 50000 ? 0 : subtotal === 0 ? 0 : 4500;
  const total = subtotal + shipping;

  if (!items.length) {
    return (
      <ShopLayout>
        <div className="container mx-auto flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
          <ShoppingBag className="mb-4 h-16 w-16 text-muted-foreground" />
          <h1 className="text-2xl font-bold">Tu carrito está vacío</h1>
          <p className="mt-2 text-muted-foreground">¡Sumá productos para empezar tu compra!</p>
          <Link to="/catalogo"><Button className="mt-6">Explorar catálogo</Button></Link>
        </div>
      </ShopLayout>
    );
  }

  return (
    <ShopLayout>
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Tu carrito</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {detailed.map((it) => (
            <Card key={it.productId} className="flex gap-4 p-4">
              <img src={it.product!.images[0]} alt={it.product!.name} className="h-24 w-24 rounded-lg object-cover" />
              <div className="flex-1">
                <Link to="/producto/$slug" params={{ slug: it.product!.slug }} className="font-medium hover:text-primary">
                  {it.product!.name}
                </Link>
                <div className="text-sm text-muted-foreground">{it.product!.brand}</div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-md border">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => update(it.productId, it.qty - 1)}><Minus className="h-3 w-3" /></Button>
                    <span className="w-8 text-center text-sm">{it.qty}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => update(it.productId, it.qty + 1)}><Plus className="h-3 w-3" /></Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => remove(it.productId)}>
                    <Trash2 className="mr-1 h-3 w-3" /> Eliminar
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold">{formatARS(it.subtotal)}</div>
                <div className="text-xs text-muted-foreground">{formatARS(it.unit)} c/u</div>
              </div>
            </Card>
          ))}
        </div>
        <aside>
          <Card className="sticky top-20 space-y-3 p-6">
            <h2 className="text-lg font-semibold">Resumen</h2>
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatARS(subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span>Envío</span><span>{shipping === 0 ? <span className="text-success">Gratis</span> : formatARS(shipping)}</span></div>
            <Separator />
            <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{formatARS(total)}</span></div>
            <Link to="/checkout"><Button className="w-full shadow-elegant" size="lg">Ir al checkout</Button></Link>
          </Card>
        </aside>
      </div>
    </div>
    </ShopLayout>
  );
}
