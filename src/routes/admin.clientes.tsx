import { createFileRoute } from "@tanstack/react-router";
import { useUsers, useOrders } from "@/hooks/use-data";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatARS } from "@/lib/api";

export const Route = createFileRoute("/admin/clientes")({ component: () => Users("customer") });
export function Users(role: "customer" | "staff" | "owner") {
  const { data: users } = useUsers();
  const { data: orders } = useOrders();
  const list = users?.filter((u) => u.role === role) ?? [];
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold capitalize">{role === "customer" ? "Clientes" : role === "staff" ? "Empleados" : "Dueños"}</h2>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.map((u) => {
          const userOrders = orders?.filter((o) => o.userId === u.id) ?? [];
          const total = userOrders.reduce((a, o) => a + o.total, 0);
          return (
            <Card key={u.id} className="p-5">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12"><AvatarImage src={u.avatar} /><AvatarFallback>{u.name.slice(0,2)}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{u.name}</div>
                  <div className="truncate text-xs text-muted-foreground">{u.email}</div>
                </div>
                <Badge variant="secondary" className="capitalize">{u.role}</Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div><div className="text-xs text-muted-foreground">Pedidos</div><div className="font-semibold">{userOrders.length}</div></div>
                <div><div className="text-xs text-muted-foreground">Total comprado</div><div className="font-semibold">{formatARS(total)}</div></div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
