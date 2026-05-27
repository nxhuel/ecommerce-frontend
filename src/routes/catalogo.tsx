import { createFileRoute, useSearch } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useProducts, useCategories, useDiscounts } from "@/hooks/use-data";
import { ProductGrid } from "@/components/ProductGrid";
import { useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { priceWithDiscount } from "@/lib/api";

interface CatalogSearch { q?: string; cat?: string }

export const Route = createFileRoute("/catalogo")({
  validateSearch: (s: Record<string, unknown>): CatalogSearch => ({
    q: typeof s.q === "string" ? s.q : undefined,
    cat: typeof s.cat === "string" ? s.cat : undefined,
  }),
  component: Catalog,
});

function Catalog() {
  const search = useSearch({ from: "/catalogo" });
  const { data: products, isLoading } = useProducts();
  const { data: categories } = useCategories();
  const { data: discounts } = useDiscounts();

  const [query, setQuery] = useState(search.q ?? "");
  const [selectedCats, setSelectedCats] = useState<string[]>(search.cat ? [search.cat] : []);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200000]);
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [sort, setSort] = useState("featured");

  const filtered = useMemo(() => {
    if (!products) return [];
    const cats = categories ?? [];
    let list = [...products];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.tags.some((t) => t.includes(q)));
    }
    if (selectedCats.length) {
      const ids = cats.filter((c) => selectedCats.includes(c.slug)).map((c) => c.id);
      list = list.filter((p) => ids.includes(p.categoryId));
    }
    list = list.filter((p) => {
      const disc = discounts?.find((d) => d.id === p.discountId);
      const finalP = priceWithDiscount(p.price, disc?.percentage);
      return finalP >= priceRange[0] && finalP <= priceRange[1];
    });
    if (onlyOffers) list = list.filter((p) => !!p.discountId);
    switch (sort) {
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "rating": list.sort((a, b) => b.rating - a.rating); break;
      case "newest": list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
      default: list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return list;
  }, [products, categories, discounts, query, selectedCats, priceRange, onlyOffers, sort]);

  const Filters = (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 text-sm font-semibold">Categorías</h4>
        <div className="space-y-2">
          {categories?.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <Checkbox id={`cat-${c.id}`} checked={selectedCats.includes(c.slug)}
                onCheckedChange={(v) => setSelectedCats((prev) => v ? [...prev, c.slug] : prev.filter((x) => x !== c.slug))} />
              <Label htmlFor={`cat-${c.id}`} className="text-sm font-normal">{c.name}</Label>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-3 text-sm font-semibold">Precio</h4>
        <Slider min={0} max={200000} step={5000} value={priceRange} onValueChange={(v) => setPriceRange([v[0], v[1]] as [number, number])} />
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>${priceRange[0].toLocaleString("es-AR")}</span>
          <span>${priceRange[1].toLocaleString("es-AR")}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="offers" checked={onlyOffers} onCheckedChange={(v) => setOnlyOffers(!!v)} />
        <Label htmlFor="offers" className="text-sm font-normal">Solo ofertas</Label>
      </div>
    </div>
  );

  return (
    <ShopLayout>
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Catálogo</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} productos disponibles</p>
        </div>
        <div className="flex flex-1 gap-2 md:max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar..." className="pl-9" />
          </div>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Destacados</SelectItem>
              <SelectItem value="newest">Más nuevos</SelectItem>
              <SelectItem value="price-asc">Precio: menor a mayor</SelectItem>
              <SelectItem value="price-desc">Precio: mayor a menor</SelectItem>
              <SelectItem value="rating">Mejor puntuados</SelectItem>
            </SelectContent>
          </Select>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden"><SlidersHorizontal className="h-4 w-4" /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader><SheetTitle>Filtros</SheetTitle></SheetHeader>
              <div className="mt-6">{Filters}</div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        <aside className="hidden md:block">
          <div className="sticky top-20 rounded-xl border bg-card p-5 shadow-card">{Filters}</div>
        </aside>
        <div>
          <ProductGrid products={filtered} loading={isLoading} />
        </div>
      </div>
    </div>
    </ShopLayout>
  );
}
