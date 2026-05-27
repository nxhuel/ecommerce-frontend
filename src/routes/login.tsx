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

export const Route = createFileRoute("/login")({ component: Login });

const demo = [
  { role: "Dueño", email: "owner@bazar.com.ar", pass: "owner123" },
  { role: "Empleado", email: "staff@bazar.com.ar", pass: "staff123" },
  { role: "Cliente", email: "cliente@bazar.com.ar", pass: "cliente123" },
];

function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(email, password);
      toast.success(`Bienvenido/a ${u.name}`);
      navigate({ to: u.role === "customer" ? "/" : "/admin" });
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
          <div><h1 className="text-2xl font-bold">Ingresar</h1><p className="text-sm text-muted-foreground">A tu cuenta de Bazar Porteño</p></div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><Label>Contraseña</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading ? "Ingresando..." : "Ingresar"}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          ¿No tenés cuenta? <Link to="/registro" className="font-medium text-primary hover:underline">Registrate</Link>
        </p>
        <div className="mt-6 rounded-lg border border-dashed bg-muted/40 p-4 text-xs">
          <div className="mb-2 font-semibold">Usuarios demo:</div>
          {demo.map((d) => (
            <button key={d.email} type="button" onClick={() => { setEmail(d.email); setPassword(d.pass); }}
              className="block w-full rounded px-2 py-1 text-left hover:bg-accent">
              <strong>{d.role}:</strong> {d.email} / {d.pass}
            </button>
          ))}
        </div>
      </Card>
    </div>
  </ShopLayout>
  );
}
