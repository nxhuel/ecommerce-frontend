import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useAuthStore } from "@/store/auth";
import { useOrders, useProducts } from "@/hooks/use-data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatARS } from "@/lib/api";

import { Package, MapPin, Mail, Phone, Calendar } from "lucide-react";

export const Route = createFileRoute("/perfil")({ component: Profile });

const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  pending: { label: "Pendiente", variant: "secondary" },
  processing: { label: "En preparación", variant: "outline" },
  shipped: { label: "Enviado", variant: "default" },
  delivered: { label: "Entregado", variant: "default" },
  cancelled: { label: "Cancelado", variant: "outline" },
};

function Profile() {
  const { user, isAuthenticated } = useAuthStore();
  const { data: orders } = useOrders();
  const { data: products } = useProducts();

  if (!isAuthenticated || !user) return <Navigate to="/login" />;
  const myOrders = orders?.filter((o) => o.userId === user.id) ?? [];

  return (
    <ShopLayout>
<div className="container mx-auto px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit p-6 text-center">
          <Avatar className="mx-auto h-24 w-24"><AvatarImage src={user.avatar} /><AvatarFallback>{user.name.slice(0,2)}</AvatarFallback></Avatar>
          <h1 className="mt-4 text-xl font-bold">{user.name}</h1>
          <Badge variant="secondary" className="mt-1 capitalize">{user.role}</Badge>
          <div className="mt-6 space-y-2 text-left text-sm">
            <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /> {user.email}</div>
            {user.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> {user.phone}</div>}
            {user.address && <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /> {user.address}</div>}
            <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground" /> Cliente desde {user.createdAt}</div>
          </div>
          {(user.role === "owner" || user.role === "staff") && (
            <Link to="/admin"><Button className="mt-6 w-full">Ir al dashboard</Button></Link>
          )}
        </Card>

        <div>
          <h2 className="mb-4 text-2xl font-bold">Historial de compras</h2>
          {myOrders.length === 0 ? (
            <Card className="p-10 text-center text-muted-foreground">
              <Package className="mx-auto mb-2 h-10 w-10" />
              <p>Aún no hiciste ninguna compra.</p>
              <Link to="/catalogo"><Button className="mt-4">Explorar catálogo</Button></Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {myOrders.map((o) => {
                const s = statusMap[o.status];
                return (
                  <Card key={o.id} className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm text-muted-foreground">Pedido</div>
                        <div className="font-bold">#{o.id}</div>
                      </div>
                      <Badge variant={s.variant}>{s.label}</Badge>
                      <div className="text-sm text-muted-foreground">{o.createdAt}</div>
                      <div className="font-bold">{formatARS(o.total)}</div>
                    </div>
                    <div className="mt-3 flex gap-2 overflow-x-auto">
                      {o.items.map((it) => {
                        const p = products?.find((x) => x.id === it.productId);
                        return p ? (
                          <img key={it.productId} src={p.images[0]} alt={p.name} className="h-14 w-14 shrink-0 rounded-md object-cover" />
                        ) : null;
                      })}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  </ShopLayout>
  );
}
