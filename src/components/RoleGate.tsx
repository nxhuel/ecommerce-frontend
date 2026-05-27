import { useAuthStore } from "@/store/auth";
import { Navigate } from "@tanstack/react-router";
import type { RoleName } from "@/types";
import { useEffect, useState, type ReactNode } from "react";

export function RoleGate({ roles, children, redirect = "/login" }: { roles: RoleName[]; children: ReactNode; redirect?: string }) {
  const { user, isAuthenticated } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Wait until zustand/persist has rehydrated from localStorage on the client
    if (useAuthStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    return () => unsub();
  }, []);

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
        Cargando…
      </div>
    );
  }

  if (!isAuthenticated || !user) return <Navigate to={redirect} />;
  if (!roles.includes(user.role)) return <Navigate to="/" />;
  return <>{children}</>;
}
