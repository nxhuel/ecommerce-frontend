import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { useState } from "react";
import { useAuthStore } from "@/store/auth";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Store } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/registro")({ component: Register });

function Register() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success("¡Cuenta creada!");
      navigate({ to: "/" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally { setLoading(false); }
  };

  return (
    <ShopLayout>
<div className="container mx-auto grid min-h-[80vh] place-items-center px-4 py-10">
      <Card className="w-full max-w-md p-8 shadow-elegant">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-gradient-hero"><Store className="h-5 w-5 text-primary-foreground" /></div>
          <div><h1 className="text-2xl font-bold">Crear cuenta</h1><p className="text-sm text-muted-foreground">Sumate a Bazar Porteño</p></div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Nombre completo</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Email</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><Label>Contraseña</Label><Input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading ? "Creando..." : "Crear cuenta"}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          ¿Ya tenés cuenta? <Link to="/login" className="font-medium text-primary hover:underline">Ingresá</Link>
        </p>
      </Card>
    </div>
  </ShopLayout>
  );
}
