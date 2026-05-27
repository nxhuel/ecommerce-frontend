import { createFileRoute } from "@tanstack/react-router";
import { useOrders, useProducts, useUsers, useCategories } from "@/hooks/use-data";
import { useAuthStore } from "@/store/auth";
import { Card } from "@/components/ui/card";
import { formatARS } from "@/lib/api";
import { Package, Users, ShoppingBag, DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";
import { Badge } from "@/components/ui/badge";
import { useMemo } from "react";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

const COLORS = ["#e85d3a", "#2d3748", "#16a34a", "#eab308", "#7c3aed", "#06b6d4"];
const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

const statusVariants: Record<string, "default" | "secondary" | "outline"> = {
  pending: "secondary", processing: "outline", shipped: "default", delivered: "default", cancelled: "outline",
};

function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: users } = useUsers();
  const { data: categories } = useCategories();

  const loading = ordersLoading || productsLoading;

  const revenue = orders?.reduce((a, o) => a + o.total, 0) ?? 0;
  const customers = users?.filter((u) => u.role === "customer").length ?? 0;
  const totalOrders = orders?.length ?? 0;

  const salesByMonth = useMemo(() => {
    if (!orders) return [];
    const grouped: Record<number, number> = {};
    orders.forEach((o) => {
      const m = new Date(o.createdAt).getMonth();
      grouped[m] = (grouped[m] || 0) + o.total;
    });
    return MONTHS.map((m, i) => ({ m, v: grouped[i] || 0 }));
  }, [orders]);

  const avgOrderValue = totalOrders > 0 ? Math.round(revenue / totalOrders) : 0;

  const byCategory = categories?.map((c) => ({
    name: c.name,
    value: products?.filter((p) => p.categoryId === c.id).length ?? 0,
  })) ?? [];

  const recentOrders = (orders ?? []).slice(0, 5);

  const stats = [
    { icon: DollarSign, label: "Ingresos totales", value: formatARS(revenue), trend: "+12%", up: true },
    { icon: ShoppingBag, label: "Órdenes", value: totalOrders, trend: totalOrders > 0 ? "+" + totalOrders : "0", up: totalOrders > 0 },
    { icon: Package, label: "Productos", value: products?.length ?? 0, trend: "", up: true },
    { icon: Users, label: "Clientes", value: customers, trend: "", up: true },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-5"><div className="h-24 animate-pulse rounded bg-muted" /></Card>
          ))}
        </div>
        <Card className="p-5"><div className="h-72 animate-pulse rounded bg-muted" /></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="text-sm text-muted-foreground">Bienvenido/a {user?.name}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <Card key={i} className="p-5">
            <div className="flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><s.icon className="h-5 w-5" /></div>
              {s.trend && (
                <span className={`flex items-center text-xs font-medium ${s.up ? "text-success" : "text-destructive"}`}>
                  {s.up ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}{s.trend}
                </span>
              )}
            </div>
            <div className="mt-3 text-2xl font-bold">{s.value}</div>
            <div className="text-sm text-muted-foreground">{s.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-4 font-semibold">Ventas por mes</h3>
          {salesByMonth.some((m) => m.v > 0) ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={salesByMonth}>
                <XAxis dataKey="m" stroke="currentColor" fontSize={12} />
                <YAxis stroke="currentColor" fontSize={12} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => formatARS(v)} />
                <Bar dataKey="v" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
              Sin ventas registradas
            </div>
          )}
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 font-semibold">Productos por categoría</h3>
          {byCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" outerRadius={80} label={({ name }) => name}>
                  {byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
              Sin categorías
            </div>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="mb-4 font-semibold">Órdenes recientes</h3>
        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr><th className="py-2">ID</th><th>Cliente</th><th>Estado</th><th>Fecha</th><th className="text-right">Total</th></tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => {
                  const u = users?.find((x) => x.id === o.userId);
                  return (
                    <tr key={o.id} className="border-t">
                      <td className="py-2 font-mono text-xs">#{o.id}</td>
                      <td>{u?.name ?? "Invitado"}</td>
                      <td><Badge variant={statusVariants[o.status]}>{o.status}</Badge></td>
                      <td>{o.createdAt}</td>
                      <td className="text-right font-medium">{formatARS(o.total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            No hay órdenes aún
          </div>
        )}
      </Card>
    </div>
  );
}
