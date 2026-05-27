import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Package, FolderTree, Users, ShoppingBag, BarChart3, UserCog, Settings, Store, LogOut, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

import type { RoleName } from "@/types";

interface NavItem { to: string; label: string; icon: typeof LayoutDashboard; roles: RoleName[]; exact?: boolean }

const items: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ["owner", "staff"], exact: true },
  { to: "/admin/productos", label: "Productos", icon: Package, roles: ["owner", "staff"] },
  { to: "/admin/categorias", label: "Categorías", icon: FolderTree, roles: ["owner", "staff"] },
  { to: "/admin/ordenes", label: "Órdenes", icon: ShoppingBag, roles: ["owner", "staff"] },
  { to: "/admin/clientes", label: "Clientes", icon: Users, roles: ["owner", "staff"] },
  { to: "/admin/empleados", label: "Empleados", icon: UserCog, roles: ["owner"] },
  { to: "/admin/metricas", label: "Métricas", icon: BarChart3, roles: ["owner"] },
  { to: "/admin/configuracion", label: "Configuración", icon: Settings, roles: ["owner"] },
];

export function AdminLayout() {
  const { user, logout } = useAuthStore();
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  if (!user) return null;

  return (
    <div className="grid min-h-screen grid-cols-[260px_1fr] bg-muted/30">
      <aside className="sticky top-0 hidden h-screen flex-col border-r bg-sidebar md:flex">
        <div className="flex h-16 items-center gap-2 border-b px-5">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-hero">
            <Store className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold">Bazar Porteño</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Admin</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {items.filter((i) => i.roles.includes(user.role)).map((i) => {
            const active = i.exact ? pathname === i.to : pathname.startsWith(i.to);
            const Icon = i.icon;
            return (
              <Link key={i.to} to={i.to as string}
                className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-primary text-primary-foreground shadow-elegant" : "text-sidebar-foreground hover:bg-sidebar-accent")}>
                <Icon className="h-4 w-4" />
                {i.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t p-3">
          <div className="flex items-center gap-3 rounded-md p-2">
            <Avatar className="h-9 w-9">
              <AvatarImage src={user.avatar} />
              <AvatarFallback>{user.name.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-sm font-medium">{user.name}</div>
              <Badge variant="secondary" className="mt-0.5 capitalize">{user.role}</Badge>
            </div>
          </div>
          <div className="mt-2 flex gap-2">
            <Link to="/" className="flex-1"><Button variant="outline" size="sm" className="w-full"><ArrowLeft className="mr-1 h-3 w-3" />Tienda</Button></Link>
            <Button variant="ghost" size="icon" onClick={logout}><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
      </aside>

      <div className="flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/80 px-6 backdrop-blur">
          <div>
            <h1 className="text-lg font-semibold">Panel de Administración</h1>
            <p className="text-xs text-muted-foreground">{user.role === "owner" ? "Gestión completa de la tienda" : "Panel de gestión"}</p>
          </div>
          <Link to="/"><Button variant="outline" size="sm" className="md:hidden"><ArrowLeft className="mr-1 h-3 w-3" />Tienda</Button></Link>
        </header>
        <main className="flex-1 p-6"><Outlet /></main>
      </div>
    </div>
  );
}
