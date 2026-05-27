import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { useProducts, useDiscounts } from "@/hooks/use-data";
import { services } from "@/lib/services";
import { formatARS, priceWithDiscount } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, CreditCard, Wallet, Building2 } from "lucide-react";

export const Route = createFileRoute("/checkout")({ component: Checkout });

function Checkout() {
  const navigate = useNavigate();
  const { items, clear } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const { data: products } = useProducts();
  const { data: discounts } = useDiscounts();

  const [step, setStep] = useState<"form" | "done">("form");
  const [payment, setPayment] = useState("mercadopago");
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    city: "CABA",
    zip: "1414",
  });
  const [orderId, setOrderId] = useState("");

  const detailed = items.map((it) => {
    const p = products?.find((x) => x.id === it.productId);
    const d = discounts?.find((dd) => dd.id === p?.discountId);
    const unit = p ? priceWithDiscount(p.price, d?.percentage) : 0;
    return { ...it, product: p, unit, subtotal: unit * it.qty };
  }).filter((x) => x.product);
  const subtotal = detailed.reduce((a, x) => a + x.subtotal, 0);
  const shipping = subtotal > 50000 ? 0 : 4500;
  const total = subtotal + shipping;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) { toast.error("Tu carrito está vacío"); return; }
    try {
      const order = await services.createOrder({
        userId: user?.id,
        paymentMethod: payment === "mercadopago" ? "Mercado Pago" : payment === "card" ? "Visa" : "Transferencia",
        shippingAddress: `${form.address}, ${form.city}`,
        items: detailed.map((d) => ({ productId: d.productId, quantity: d.qty })),
      });
      clear();
      setOrderId(order.id);
      setStep("done");
      toast.success("¡Compra realizada con éxito!");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (step === "done") {
    return (
      <ShopLayout>
<div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <CheckCircle2 className="mb-4 h-20 w-20 text-success" />
        <h1 className="text-3xl font-bold">¡Gracias por tu compra!</h1>
        <p className="mt-2 text-muted-foreground">Tu pedido <strong>{orderId}</strong> está siendo procesado.</p>
        <div className="mt-6 flex gap-3">
          <Button onClick={() => navigate({ to: "/" })}>Volver al inicio</Button>
          {isAuthenticated && <Button variant="outline" onClick={() => navigate({ to: "/perfil" })}>Ver mis órdenes</Button>}
        </div>
      </div>
    </ShopLayout>
    );
  }

  return (
    <ShopLayout>
<div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">Datos de contacto</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Nombre completo</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>Email</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div><Label>Teléfono</Label><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div><Label>Código postal</Label><Input required value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} /></div>
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">Dirección de envío</h2>
            <div className="grid gap-4">
              <div><Label>Dirección</Label><Input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Calle, número, piso, depto" /></div>
              <div><Label>Ciudad</Label><Input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">Método de pago</h2>
            <RadioGroup value={payment} onValueChange={setPayment} className="space-y-2">
              {[
                { v: "mercadopago", icon: Wallet, t: "Mercado Pago", s: "Hasta 12 cuotas sin interés" },
                { v: "card", icon: CreditCard, t: "Tarjeta de crédito/débito", s: "Visa, Mastercard, Amex" },
                { v: "transfer", icon: Building2, t: "Transferencia bancaria", s: "10% de descuento adicional" },
              ].map((opt) => (
                <label key={opt.v} className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:bg-accent">
                  <RadioGroupItem value={opt.v} />
                  <opt.icon className="h-5 w-5 text-primary" />
                  <div className="flex-1"><div className="font-medium">{opt.t}</div><div className="text-xs text-muted-foreground">{opt.s}</div></div>
                </label>
              ))}
            </RadioGroup>
          </Card>
        </div>

        <aside>
          <Card className="sticky top-20 space-y-3 p-6">
            <h2 className="text-lg font-semibold">Tu pedido</h2>
            <div className="max-h-60 space-y-2 overflow-auto">
              {detailed.map((d) => (
                <div key={d.productId} className="flex gap-2 text-sm">
                  <img src={d.product!.images[0]} className="h-12 w-12 rounded object-cover" alt="" />
                  <div className="flex-1"><div className="line-clamp-1">{d.product!.name}</div><div className="text-xs text-muted-foreground">x{d.qty}</div></div>
                  <div className="font-medium">{formatARS(d.subtotal)}</div>
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatARS(subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span>Envío</span><span>{shipping === 0 ? "Gratis" : formatARS(shipping)}</span></div>
            <Separator />
            <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{formatARS(total)}</span></div>
            <Button type="submit" size="lg" className="w-full shadow-elegant">Confirmar compra</Button>
          </Card>
        </aside>
      </form>
    </div>
  </ShopLayout>
  );
}
