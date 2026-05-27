import { Link, useRouterState } from "@tanstack/react-router";
import { ShoppingCart, Heart, User, Menu, Search, Store, Sun, Moon, LayoutDashboard, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/store/cart";
import { useFavoritesStore } from "@/store/favorites";
import { useAuthStore } from "@/store/auth";
import { useThemeStore } from "@/store/theme";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navLinks = [
  { to: "/", label: "Inicio" },
  { to: "/catalogo", label: "Catálogo" },
  { to: "/favoritos", label: "Favoritos" },
];

export function Navbar() {
  const cartCount = useCartStore((s) => s.items.reduce((a, i) => a + i.qty, 0));
  const favCount = useFavoritesStore((s) => s.ids.length);
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggle } = useThemeStore();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center gap-4 px-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden text-muted-foreground"><Menu className="h-5 w-5" /></Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <div className="mt-8 flex items-center gap-2 border-b pb-4">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-hero">
                <Store className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-sm font-bold">Bazar</span>
            </div>
            <nav className="mt-4 flex flex-col gap-1">
              {navLinks.map((l) => {
                const active = pathname === l.to;
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-hero shadow-elegant">
            <Store className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-base font-bold tracking-tight">Bazar</span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">CABA · Argentina</span>
          </div>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {navLinks.map((l) => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <form
          className="ml-auto hidden flex-1 max-w-md md:flex"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) window.location.href = `/catalogo?q=${encodeURIComponent(q.trim())}`; }}
        >
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar productos, marcas..." className="pl-9 border-border/60 bg-muted/50 focus-visible:bg-background" />
          </div>
        </form>

        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Cambiar tema" className="text-muted-foreground hover:text-foreground">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          <Link to="/favoritos">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <Heart className="h-5 w-5" />
              {favCount > 0 && <Badge className="absolute -right-1 -top-1 h-5 min-w-5 justify-center rounded-full bg-primary/10 px-1 text-[10px] text-primary">{favCount}</Badge>}
            </Button>
          </Link>

          <Link to="/carrito">
            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && <Badge className="absolute -right-1 -top-1 h-5 min-w-5 justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{cartCount}</Badge>}
            </Button>
          </Link>

          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="ml-1 rounded-full">
                  <Avatar className="h-8 w-8 ring-2 ring-primary/20">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{user.name.slice(0,2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="font-semibold">{user.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link to="/perfil"><User className="mr-2 h-4 w-4" />Mi perfil</Link></DropdownMenuItem>
                {(user.role === "owner" || user.role === "staff") && (
                  <DropdownMenuItem asChild><Link to="/admin"><LayoutDashboard className="mr-2 h-4 w-4" />Dashboard</Link></DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}><LogOut className="mr-2 h-4 w-4" />Cerrar sesión</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login"><Button size="sm" className="ml-2 bg-primary/90 hover:bg-primary">Ingresar</Button></Link>
          )}
        </div>
      </div>
    </header>
  );
}
