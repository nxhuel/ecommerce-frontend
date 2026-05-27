import { createFileRoute } from "@tanstack/react-router";
import { useCategories, useProducts } from "@/hooks/use-data";
import { services } from "@/lib/services";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Category } from "@/types";

export const Route = createFileRoute("/admin/categorias")({ component: AdminCategories });

const empty: Category = { id: "", name: "", slug: "", icon: "Sparkles", description: "" };

function AdminCategories() {
  const queryClient = useQueryClient();
  const { data: cats } = useCategories();
  const { data: products } = useProducts();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category>(empty);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["categories"] });

  const createMutation = useMutation({
    mutationFn: (data: typeof empty) => services.createCategory({
      name: data.name, slug: data.slug, icon: data.icon, description: data.description,
    }),
    onSuccess: () => { invalidate(); toast.success("Categoría creada"); setOpen(false); setEditing(empty); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: (data: Category) => services.updateCategory(data.id, {
      name: data.name, slug: data.slug, icon: data.icon, description: data.description,
    }),
    onSuccess: () => { invalidate(); toast.success("Categoría actualizada"); setOpen(false); setEditing(empty); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => services.deleteCategory(id),
    onSuccess: () => { invalidate(); toast.success("Categoría eliminada"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const save = () => {
    if (!editing.name) { toast.error("Falta el nombre"); return; }
    const c: Category = { ...editing, id: editing.id || `c-${Date.now()}`, slug: editing.slug || editing.name.toLowerCase().replace(/\s+/g, "-") };
    if (editing.id) {
      updateMutation.mutate(c);
    } else {
      createMutation.mutate(c);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Categorías</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button onClick={() => setEditing(empty)}><Plus className="mr-2 h-4 w-4" />Nueva</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing.id ? "Editar" : "Nueva"} categoría</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Nombre</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
              <div><Label>Slug</Label><Input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></div>
              <div><Label>Descripción</Label><Input value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {cats?.map((c) => (
          <Card key={c.id} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.description}</div>
                <div className="mt-2 text-sm">{products?.filter((p) => p.categoryId === c.id).length ?? 0} productos</div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => { setEditing(c); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
