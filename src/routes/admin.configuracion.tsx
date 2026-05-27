import { createFileRoute } from "@tanstack/react-router";
import { useSettings } from "@/hooks/use-data";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/configuracion")({ component: Conf });
function Conf() {
  const { data: s } = useSettings();
  if (!s) return null;
  return (
    <div className="max-w-2xl space-y-4">
      <h2 className="text-2xl font-bold">Configuración</h2>
      <Card className="space-y-4 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div><Label>Nombre de la tienda</Label><Input defaultValue={s.storeName} /></div>
          <div><Label>Moneda</Label><Input defaultValue={s.currency} /></div>
          <div><Label>Email</Label><Input defaultValue={s.email} /></div>
          <div><Label>Teléfono</Label><Input defaultValue={s.phone} /></div>
          <div className="sm:col-span-2"><Label>Dirección</Label><Input defaultValue={s.address} /></div>
        </div>
        <Button onClick={() => toast.success("Configuración guardada")}>Guardar</Button>
      </Card>
    </div>
  );
}
