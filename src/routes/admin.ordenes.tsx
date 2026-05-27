import { createFileRoute } from "@tanstack/react-router";
import { useOrders, useUsers, useProducts } from "@/hooks/use-data";
import { services } from "@/lib/services";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatARS } from "@/lib/api";
import type { OrderStatus } from "@/types";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { ArrowUpDown } from "lucide-react";

export const Route = createFileRoute("/admin/ordenes")({ component: AdminOrders });

const statuses: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "cancelled"];

const statusLabels: Record<string, string> = {
  pending: "Pendiente", processing: "En proceso", shipped: "Enviado", delivered: "Entregado", cancelled: "Cancelado",
};

function AdminOrders() {
  const queryClient = useQueryClient();
  const { data: orders } = useOrders();
  const { data: users } = useUsers();
  const { data: products } = useProducts();

  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) => services.updateOrderStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = useMemo(() => {
    if (!orders) return [];
    let list = [...orders];

    if (statusFilter !== "all") {
      list = list.filter((o) => o.status === statusFilter);
    }

    switch (sortBy) {
      case "date-asc": list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()); break;
      case "date-desc": list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); break;
      case "total-asc": list.sort((a, b) => a.total - b.total); break;
      case "total-desc": list.sort((a, b) => b.total - a.total); break;
    }

    return list;
  }, [orders, statusFilter, sortBy]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Órdenes</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} de {orders?.length ?? 0} órdenes</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-44"><ArrowUpDown className="mr-2 h-4 w-4 inline" />Ordenar</SelectTrigger>
          <SelectContent>
            <SelectItem value="date-desc">Más recientes</SelectItem>
            <SelectItem value="date-asc">Más antiguas</SelectItem>
            <SelectItem value="total-desc">Mayor total</SelectItem>
            <SelectItem value="total-asc">Menor total</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {filtered.map((o) => {
          const u = users?.find((x) => x.id === o.userId);
          return (
            <Card key={o.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-muted-foreground">Pedido</div>
                  <div className="font-bold">#{o.id}</div>
                </div>
                <div className="text-sm"><div className="text-xs text-muted-foreground">Cliente</div><div>{u?.name ?? "Invitado"}</div></div>
                <div className="text-sm"><div className="text-xs text-muted-foreground">Fecha</div><div>{o.createdAt}</div></div>
                <div className="text-sm"><div className="text-xs text-muted-foreground">Pago</div><Badge variant="secondary">{o.paymentMethod}</Badge></div>
                <div className="text-sm"><div className="text-xs text-muted-foreground">Total</div><div className="font-bold">{formatARS(o.total)}</div></div>
                <Select value={o.status} onValueChange={(v) => updateMutation.mutate({ id: o.id, status: v as OrderStatus })}>
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {statuses.map((s) => <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {o.items.map((it) => {
                  const p = products?.find((x) => x.id === it.productId);
                  return p ? <div key={it.productId} className="flex items-center gap-2 rounded-md border bg-muted/30 p-2 text-xs"><img src={p.images[0]} className="h-8 w-8 rounded object-cover" alt="" /><span>{p.name} ×{it.qty}</span></div> : null;
                })}
              </div>
            </Card>
          );
        })}
        {!filtered.length && (
          <Card className="p-10 text-center text-sm text-muted-foreground">No se encontraron órdenes</Card>
        )}
      </div>
    </div>
  );
}
