import { createFileRoute } from "@tanstack/react-router";
import { useUsers, useOrders } from "@/hooks/use-data";
import { services } from "@/lib/services";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, Shield, UserX, UserCheck, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { User, RoleName } from "@/types";

export const Route = createFileRoute("/admin/empleados")({ component: AdminEmpleados });

const ROLE_OPTIONS: { value: RoleName; label: string }[] = [
  { value: "staff", label: "Empleado" },
  { value: "customer", label: "Cliente" },
];

function AdminEmpleados() {
  const queryClient = useQueryClient();
  const { data: users } = useUsers();
  const { data: orders } = useOrders();
  const employees = users?.filter((u) => u.role === "staff" || u.role === "owner") ?? [];

  const [createOpen, setCreateOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<User | null>(null);
  const [newRole, setNewRole] = useState<RoleName>("staff");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["users"] });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => services.createUser({ ...data, roleName: "STAFF" }),
    onSuccess: () => { invalidate(); toast.success("Empleado creado"); setCreateOpen(false); setForm({ name: "", email: "", password: "" }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, roleName }: { id: string; roleName: string }) => services.updateUser(id, { role: roleName as RoleName }),
    onSuccess: () => { invalidate(); toast.success("Rol actualizado"); setRoleOpen(false); setSelected(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => services.deleteUser(id),
    onSuccess: () => { invalidate(); toast.success("Empleado eliminado"); setDeleteOpen(false); setSelected(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const openRoleDialog = (u: User) => {
    setSelected(u);
    setNewRole(u.role === "staff" ? "customer" : "staff");
    setRoleOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Empleados</h2>
          <p className="text-sm text-muted-foreground">Gestioná los empleados y sus roles en la tienda</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setForm({ name: "", email: "", password: "" })}>
              <Plus className="mr-2 h-4 w-4" />Nuevo empleado
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nuevo empleado</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Nombre</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre completo" /></div>
              <div><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="correo@ejemplo.com" type="email" /></div>
              <div><Label>Contraseña</Label><Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" placeholder="••••••" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancelar</Button>
              <Button onClick={() => { if (!form.name || !form.email || !form.password) { toast.error("Completá todos los campos"); return; } createMutation.mutate(form); }} disabled={createMutation.isPending}>
                {createMutation.isPending ? "Creando..." : "Crear empleado"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Role change dialog */}
      <Dialog open={roleOpen} onOpenChange={setRoleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cambiar rol de {selected?.name}</DialogTitle>
            <DialogDescription>
              {selected?.role === "staff"
                ? "Al cambiar a Cliente, esta persona perderá acceso al panel de administración."
                : "Al cambiar a Empleado, esta persona obtendrá acceso al panel de administración."}
            </DialogDescription>
          </DialogHeader>
          <div className="py-3">
            <Label>Nuevo rol</Label>
            <Select value={newRole} onValueChange={(v) => setNewRole(v as RoleName)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleOpen(false)}>Cancelar</Button>
            <Button onClick={() => { if (selected) updateRoleMutation.mutate({ id: selected.id, roleName: newRole }); }} disabled={updateRoleMutation.isPending}>
              {updateRoleMutation.isPending ? "Guardando..." : "Guardar cambio"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar empleado</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de eliminar a <strong>{selected?.name}</strong>? Esta acción no se puede deshacer y eliminará todos sus datos.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Se eliminarán también sus pedidos, reseñas y favoritos.</span>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={() => { if (selected) deleteMutation.mutate(selected.id); }} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Employees table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Empleado</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Pedidos gestionados</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  No hay empleados registrados
                </TableCell>
              </TableRow>
            )}
            {employees.map((u) => {
              const userOrders = orders?.filter((o) => o.userId === u.id) ?? [];
              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={u.avatar} />
                        <AvatarFallback className="text-xs">{u.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{u.name}</div>
                        <div className="text-xs text-muted-foreground">{u.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={u.role === "owner" ? "default" : "secondary"} className="capitalize">
                      {u.role === "staff" ? "Empleado" : "Dueño"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>
                    <span className="tabular-nums">{userOrders.length}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    {u.role !== "owner" && (
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openRoleDialog(u)}>
                          <Shield className="mr-1 h-3.5 w-3.5" />
                          {u.role === "staff" ? "Dar de baja" : "Ascender"}
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { setSelected(u); setDeleteOpen(true); }} className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    {u.role === "owner" && (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
