import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useProducts, useCategories } from "@/hooks/use-data";
import { ProductGrid } from "@/components/ProductGrid";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Truck, ShieldCheck, Headphones } from "lucide-react";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/")({ component: Index });

function Index() {
  const { data: products, isLoading } = useProducts();
  const { data: categories } = useCategories();
  const featured = products?.filter((p) => p.featured).slice(0, 8);

  return (
    <ShopLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-soft">
        <div className="container mx-auto grid items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <Badge className="mb-4 bg-accent text-accent-foreground" variant="secondary">
              <Sparkles className="mr-1 h-3 w-3" /> Nueva temporada otoño
            </Badge>
            <h1 className="text-balance text-4xl font-bold tracking-tight md:text-6xl">
              Tu bazar de confianza en el corazón de <span className="text-primary">Buenos Aires</span>
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Cocina, hogar, vajilla, jardín y más. Productos seleccionados con la calidad que merecés.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/catalogo"><Button size="lg" className="shadow-elegant">Ver catálogo <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
              <Link to="/catalogo" search={{ q: "" } as never}><Button size="lg" variant="outline">Ofertas del día</Button></Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-hero opacity-20 blur-3xl" />
            <div className="grid grid-cols-2 gap-3">
              <img className="aspect-[3/4] w-full rounded-2xl object-cover shadow-elegant" src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600" alt="" />
              <div className="space-y-3">
                <img className="aspect-square w-full rounded-2xl object-cover shadow-card" src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400" alt="" />
                <img className="aspect-square w-full rounded-2xl object-cover shadow-card" src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=400" alt="" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-y bg-muted/30">
        <div className="container mx-auto grid grid-cols-2 gap-6 px-4 py-6 md:grid-cols-4">
          {[
            { icon: Truck, t: "Envíos a todo el país", s: "Gratis desde $50.000" },
            { icon: ShieldCheck, t: "Compra protegida", s: "Devolución en 15 días" },
            { icon: Sparkles, t: "Marcas líderes", s: "Essen, Tramontina y más" },
            { icon: Headphones, t: "Atención local", s: "Lun a Sáb 9-19hs" },
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><b.icon className="h-5 w-5" /></div>
              <div className="leading-tight">
                <div className="text-sm font-semibold">{b.t}</div>
                <div className="text-xs text-muted-foreground">{b.s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">Explorá por categoría</h2>
            <p className="text-muted-foreground">Encontrá lo que buscás en pocos clics</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categories?.map((c) => (
            <Link key={c.id} to="/catalogo" search={{ cat: c.slug } as never}>
              <Card className="group flex flex-col items-center justify-center gap-2 border bg-card p-5 text-center transition-all hover:-translate-y-1 hover:shadow-elegant">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-hero text-primary-foreground">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="text-sm font-medium">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.description}</div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container mx-auto px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">Destacados</h2>
            <p className="text-muted-foreground">Lo más elegido por nuestros clientes</p>
          </div>
          <Link to="/catalogo" className="text-sm font-medium text-primary hover:underline">Ver todo →</Link>
        </div>
        <ProductGrid products={featured} loading={isLoading} />
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-14">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-hero p-10 text-primary-foreground shadow-elegant md:p-16">
          <div className="relative z-10 max-w-2xl">
            <h3 className="text-3xl font-bold md:text-4xl">¿Tenés un comercio?</h3>
            <p className="mt-3 text-primary-foreground/90">Sumate al programa mayorista y accedé a precios especiales y atención dedicada.</p>
            <Link to="/registro"><Button variant="secondary" size="lg" className="mt-6">Crear cuenta mayorista</Button></Link>
          </div>
          <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        </div>
      </section>
    </ShopLayout>
  );
}
