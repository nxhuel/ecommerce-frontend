import { createFileRoute } from "@tanstack/react-router";
import { useProducts, useCategories, useDiscounts } from "@/hooks/use-data";
import { services } from "@/lib/services";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Search, AlertTriangle, X } from "lucide-react";
import { useState, useMemo } from "react";
import type { Product } from "@/types";
import { formatARS } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/productos")({ component: AdminProducts });

const empty: Product = {
  id: "", name: "", slug: "", categoryId: "", price: 0, discountId: null, stock: 0,
  rating: 5, reviews: 0, brand: "", sku: "", description: "",
  images: ["https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800"], tags: [], featured: false,
  createdAt: new Date().toISOString().slice(0,10),
};

function AdminProducts() {
  const queryClient = useQueryClient();
  const { data: products } = useProducts();
  const { data: categories } = useCategories();
  const { data: discounts } = useDiscounts();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product>(empty);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priceSort, setPriceSort] = useState("none");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["products"] });

  const createMutation = useMutation({
    mutationFn: (data: typeof empty) => services.createProduct({
      name: data.name, slug: data.slug, categoryId: data.categoryId,
      price: data.price, discountId: data.discountId, stock: data.stock,
      brand: data.brand, sku: data.sku, description: data.description,
      featured: data.featured, images: data.images, tags: data.tags,
    }),
    onSuccess: () => { invalidate(); toast.success("Producto creado"); setOpen(false); setEditing(empty); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: (data: Product) => services.updateProduct(data.id, {
      name: data.name, slug: data.slug, categoryId: data.categoryId,
      price: data.price, discountId: data.discountId, stock: data.stock,
      brand: data.brand, sku: data.sku, description: data.description,
      featured: data.featured, images: data.images, tags: data.tags,
    }),
    onSuccess: () => { invalidate(); toast.success("Producto actualizado"); setOpen(false); setEditing(empty); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => services.deleteProduct(id),
    onSuccess: () => { invalidate(); toast.success("Producto eliminado"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const save = () => {
    const p: Product = { ...editing, id: editing.id || `p-${Date.now()}`, slug: editing.slug || editing.name.toLowerCase().replace(/\s+/g, "-") };
    if (!p.name || !p.categoryId || p.price <= 0) { toast.error("Completá los campos requeridos"); return; }
    if (editing.id) updateMutation.mutate(p);
    else createMutation.mutate(p);
  };

  const filtered = useMemo(() => {
    if (!products) return [];
    let list = [...products];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    }

    if (categoryFilter !== "all") {
      list = list.filter((p) => p.categoryId === categoryFilter);
    }

    if (lowStockOnly) {
      list = list.filter((p) => p.stock < 10);
    }

    if (priceSort === "asc") list.sort((a, b) => a.price - b.price);
    else if (priceSort === "desc") list.sort((a, b) => b.price - a.price);

    return list;
  }, [products, search, categoryFilter, priceSort, lowStockOnly]);

  const lowStockCount = products?.filter((p) => p.stock < 10).length ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Productos</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} de {products?.length ?? 0} productos</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditing(empty)}><Plus className="mr-2 h-4 w-4" />Nuevo</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{editing.id ? "Editar" : "Nuevo"} producto</DialogTitle></DialogHeader>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><Label>Nombre</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
              <div><Label>Marca</Label><Input value={editing.brand} onChange={(e) => setEditing({ ...editing, brand: e.target.value })} /></div>
              <div><Label>SKU</Label><Input value={editing.sku} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} /></div>
              <div><Label>Categoría</Label>
                <Select value={editing.categoryId} onValueChange={(v) => setEditing({ ...editing, categoryId: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  <SelectContent>{categories?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Descuento</Label>
                <Select value={editing.discountId ?? "none"} onValueChange={(v) => setEditing({ ...editing, discountId: v === "none" ? null : v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="none">Sin descuento</SelectItem>{discounts?.map((d) => <SelectItem key={d.id} value={d.id}>{d.code} ({d.percentage}%)</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Precio</Label><Input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: +e.target.value })} /></div>
              <div><Label>Stock</Label><Input type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: +e.target.value })} /></div>
              <div className="sm:col-span-2"><Label>Descripción</Label><Textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
              <div className="sm:col-span-2"><Label>URL imagen</Label><Input value={editing.images[0]} onChange={(e) => setEditing({ ...editing, images: [e.target.value] })} /></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre, marca o SKU..." className="pl-9" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {categories?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={priceSort} onValueChange={setPriceSort}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Precio" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Sin orden</SelectItem>
            <SelectItem value="asc">Precio: menor a mayor</SelectItem>
            <SelectItem value="desc">Precio: mayor a menor</SelectItem>
          </SelectContent>
        </Select>
        <Button variant={lowStockOnly ? "default" : "outline"} size="sm" onClick={() => setLowStockOnly(!lowStockOnly)} className="gap-1">
          <AlertTriangle className="h-4 w-4" />
          Stock bajo
          {lowStockCount > 0 && !lowStockOnly && <Badge variant="secondary" className="ml-1">{lowStockCount}</Badge>}
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-muted-foreground"><tr><th className="p-3">Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {filtered.map((p) => {
                const c = categories?.find((x) => x.id === p.categoryId);
                return (
                  <tr key={p.id} className="border-t">
                    <td className="flex items-center gap-3 p-3"><img src={p.images[0]} className="h-10 w-10 rounded object-cover" alt="" /><div><div className="font-medium">{p.name}</div><div className="text-xs text-muted-foreground">{p.brand} · {p.sku}</div></div></td>
                    <td>{c?.name}</td>
                    <td>{formatARS(p.price)}</td>
                    <td>{p.stock}</td>
                    <td>{p.stock === 0 ? <Badge variant="outline">Sin stock</Badge> : p.stock < 10 ? <Badge className="bg-warning text-warning-foreground">Bajo</Badge> : <Badge variant="secondary">OK</Badge>}</td>
                    <td className="text-right pr-3">
                      <Button variant="ghost" size="icon" onClick={() => { setEditing(p); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </td>
                  </tr>
                );
              })}
              {!filtered.length && (
                <tr><td colSpan={6} className="p-10 text-center text-sm text-muted-foreground">No se encontraron productos</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
