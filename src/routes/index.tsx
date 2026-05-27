import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useProducts, useCategories } from "@/hooks/use-data";
import { ProductGrid } from "@/components/ProductGrid";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ArrowRight, Truck, ShieldCheck, Headphones, ChefHat, Home, GlassWater, Flower2, Bath, Lightbulb, Sparkles, Package, Store } from "lucide-react";

export const Route = createFileRoute("/")({ component: Index });

const categoryIcons: Record<string, { icon: typeof Sparkles; bg: string; ring: string }> = {
  cocina: { icon: ChefHat, bg: "bg-amber-50", ring: "ring-amber-200/50" },
  hogar: { icon: Home, bg: "bg-rose-50", ring: "ring-rose-200/50" },
  vajilla: { icon: GlassWater, bg: "bg-sky-50", ring: "ring-sky-200/50" },
  jardin: { icon: Flower2, bg: "bg-emerald-50", ring: "ring-emerald-200/50" },
  bano: { icon: Bath, bg: "bg-indigo-50", ring: "ring-indigo-200/50" },
  iluminacion: { icon: Lightbulb, bg: "bg-orange-50", ring: "ring-orange-200/50" },
};

function CategoryIcon({ slug }: { slug: string }) {
  const def = categoryIcons[slug] ?? { icon: Package, bg: "bg-muted", ring: "ring-border" };
  const Icon = def.icon;
  return (
    <div className={`grid h-12 w-12 place-items-center rounded-full ${def.bg} ring-2 ${def.ring}`}>
      <Icon className="h-5 w-5 text-foreground/70" />
    </div>
  );
}

function Index() {
  const { data: products, isLoading } = useProducts();
  const { data: categories } = useCategories();
  const featured = products?.filter((p) => p.featured).slice(0, 8);

  return (
    <ShopLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-soft">
        <div className="container mx-auto grid items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-28">
          <div className="relative z-10">
            <Badge className="mb-5 border-0 bg-primary/10 text-primary hover:bg-primary/15">
              <Sparkles className="mr-1 h-3 w-3" /> Nueva temporada otoño
            </Badge>
            <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">
              Tu bazar de confianza en el{" "}
              <span className="text-primary">corazón de Buenos Aires</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
              Cocina, hogar, vajilla, jardín y más. Productos seleccionados con la calidad que merecés.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/catalogo">
                <Button size="lg" className="shadow-elegant">
                  Ver catálogo <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/catalogo" search={{ q: "" } as never}>
                <Button size="lg" variant="outline" className="border-muted-foreground/20">
                  Ofertas del día
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-hero opacity-10 blur-3xl" />
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 row-span-2 overflow-hidden rounded-2xl">
                <img
                  className="h-full w-full object-cover shadow-elegant"
                  src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80"
                  alt="Cocina equipada"
                  loading="eager"
                />
              </div>
              <div className="overflow-hidden rounded-2xl">
                <img
                  className="h-full w-full object-cover shadow-card"
                  src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&q=80"
                  alt="Vajilla elegante"
                  loading="eager"
                />
              </div>
              <div className="overflow-hidden rounded-2xl">
                <img
                  className="h-full w-full object-cover shadow-card"
                  src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=400&q=80"
                  alt="Decoración hogar"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-y border-border/60 bg-secondary/30">
        <div className="container mx-auto grid grid-cols-2 gap-6 px-4 py-6 md:grid-cols-4">
          {[
            { icon: Truck, t: "Envíos a todo el país", s: "Gratis desde $50.000" },
            { icon: ShieldCheck, t: "Compra protegida", s: "Devolución en 15 días" },
            { icon: Store, t: "Marcas líderes", s: "Essen, Tramontina y más" },
            { icon: Headphones, t: "Atención local", s: "Lun a Sáb 9-19hs" },
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <b.icon className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-semibold">{b.t}</div>
                <div className="text-xs text-muted-foreground">{b.s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-16">
        <div className="mb-8 text-center md:text-left">
          <h2 className="text-2xl font-bold md:text-3xl">Explorá por categoría</h2>
          <p className="mt-1 text-muted-foreground">Encontrá lo que buscás en pocos clics</p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories?.map((c) => (
            <Link key={c.id} to="/catalogo" search={{ cat: c.slug } as never}>
              <Card className="group flex flex-col items-center gap-3 border-0 bg-card/70 p-6 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant">
                <CategoryIcon slug={c.slug} />
                <div>
                  <div className="text-sm font-semibold">{c.name}</div>
                  <div className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{c.description}</div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-1 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">Destacados</h2>
            <p className="text-muted-foreground">Lo más elegido por nuestros clientes</p>
          </div>
          <Link to="/catalogo" className="group inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80">
            Ver todo <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <ProductGrid products={featured} loading={isLoading} />
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-hero p-10 text-primary-foreground shadow-elegant md:p-16">
          <div className="relative z-10 max-w-2xl">
            <h3 className="text-3xl font-bold md:text-4xl">¿Tenés un comercio?</h3>
            <p className="mt-3 text-primary-foreground/85">Sumate al programa mayorista y accedé a precios especiales y atención dedicada.</p>
            <Link to="/registro">
              <Button variant="secondary" size="lg" className="mt-6 bg-white/20 text-white ring-1 ring-white/30 backdrop-blur hover:bg-white/30">
                Crear cuenta mayorista
              </Button>
            </Link>
          </div>
          <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        </div>
      </section>
    </ShopLayout>
  );
}
