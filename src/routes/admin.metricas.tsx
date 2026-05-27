import { createFileRoute } from "@tanstack/react-router";
import { useOrders, useProducts } from "@/hooks/use-data";
import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, AreaChart, Area } from "recharts";
import { formatARS } from "@/lib/api";
import { useMemo } from "react";
import { TrendingUp, Package } from "lucide-react";

export const Route = createFileRoute("/admin/metricas")({ component: Metrics });

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function Metrics() {
  const { data: orders, isLoading } = useOrders();
  const { data: products } = useProducts();

  const weeklyRevenue = useMemo(() => {
    if (!orders) return DAYS.map((d) => ({ d, v: 0 }));
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekOrders = orders.filter((o) => new Date(o.createdAt) >= weekAgo);
    const grouped: Record<number, number> = {};
    weekOrders.forEach((o) => {
      const day = new Date(o.createdAt).getDay();
      grouped[day] = (grouped[day] || 0) + o.total;
    });
    return DAYS.map((d, i) => ({ d, v: grouped[i] || 0 }));
  }, [orders]);

  const cumulativeOrders = useMemo(() => {
    if (!orders) return [];
    const sorted = [...orders].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    const grouped: Record<string, number> = {};
    const months: string[] = [];
    sorted.forEach((o) => {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!grouped[key]) {
        grouped[key] = 0;
        months.push(key);
      }
      grouped[key]++;
    });
    let acc = 0;
    return months.map((m) => {
      acc += grouped[m];
      const [y, mo] = m.split("-");
      return { m: `${MONTHS[+mo]} ${y.slice(2)}`, v: acc };
    });
  }, [orders]);

  const topProducts = useMemo(() => {
    if (!orders || !products) return [];
    const sold: Record<string, number> = {};
    orders.forEach((o) => o.items.forEach((it) => {
      sold[it.productId] = (sold[it.productId] || 0) + it.qty;
    }));
    return products
      .filter((p) => sold[p.id])
      .sort((a, b) => (sold[b.id] || 0) - (sold[a.id] || 0))
      .slice(0, 5)
      .map((p) => ({ ...p, sold: sold[p.id] || 0 }));
  }, [orders, products]);

  const totalRevenue = orders?.reduce((a, o) => a + o.total, 0) ?? 0;
  const avgTicket = orders?.length ? Math.round(totalRevenue / orders.length) : 0;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2].map((i) => <Card key={i} className="p-5"><div className="h-72 animate-pulse rounded bg-muted" /></Card>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Métricas</h2>
          <p className="text-sm text-muted-foreground">{orders?.length ?? 0} órdenes · Ticket promedio {formatARS(avgTicket)}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-3 font-semibold">Ingresos (últimos 7 días)</h3>
          {weeklyRevenue.some((d) => d.v > 0) ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={weeklyRevenue}>
                <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} /><stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} /></linearGradient></defs>
                <XAxis dataKey="d" fontSize={12} /><YAxis fontSize={12} tickFormatter={(v) => `$${v/1000}k`} />
                <Tooltip formatter={(v: number) => formatARS(v)} />
                <Area dataKey="v" stroke="var(--color-primary)" fill="url(#g)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
              Sin ingresos esta semana
            </div>
          )}
        </Card>
        <Card className="p-5">
          <h3 className="mb-3 font-semibold">Órdenes acumuladas</h3>
          {cumulativeOrders.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={cumulativeOrders}>
                <XAxis dataKey="m" fontSize={12} /><YAxis fontSize={12} /><Tooltip />
                <Line dataKey="v" stroke="var(--color-primary)" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
              Sin órdenes registradas
            </div>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="mb-3 font-semibold">Top productos más vendidos</h3>
        {topProducts.length > 0 ? (
          <div className="space-y-2">
            {topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 rounded-md border p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </div>
                <img src={p.images[0]} alt="" className="h-12 w-12 rounded object-cover" />
                <div className="flex-1">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.sold} unidades vendidas · ⭐ {p.rating}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{formatARS(p.price)}</div>
                  <div className="text-xs text-muted-foreground">{p.sold > 0 ? formatARS(p.price * p.sold) : "-"}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-20 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Package className="h-4 w-4" /> Sin ventas aún
          </div>
        )}
      </Card>
    </div>
  );
}

const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
