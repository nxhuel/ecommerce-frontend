import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RoleName, User } from "@/types";
import { services } from "@/lib/services";
import { normalizeUser } from "@/lib/normalize";
import { useCartStore } from "@/store/cart";
import { useFavoritesStore } from "@/store/favorites";

function saveUserSession(userId: string) {
  const cart = useCartStore.getState().items;
  const favs = useFavoritesStore.getState().ids;
  if (cart.length) localStorage.setItem(`bazar-cart-${userId}`, JSON.stringify(cart));
  if (favs.length) localStorage.setItem(`bazar-favs-${userId}`, JSON.stringify(favs));
}

function restoreUserSession(userId: string) {
  try {
    const cart = localStorage.getItem(`bazar-cart-${userId}`);
    const favs = localStorage.getItem(`bazar-favs-${userId}`);
    if (cart) useCartStore.setState({ items: JSON.parse(cart) });
    if (favs) useFavoritesStore.setState({ ids: JSON.parse(favs) });
  } catch { /* ignore corrupt data */ }
}

function clearActiveSession() {
  useCartStore.setState({ items: [] });
  useFavoritesStore.setState({ ids: [] });
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { name: string; email: string; password: string }) => Promise<User>;
  logout: () => void;
  hasRole: (role: RoleName | RoleName[]) => boolean;
  hasPermission: (key: string) => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      login: async (email, password) => {
        const user = await services.getUserByEmail(email);
        if (!user || !user.id) throw new Error("Credenciales inválidas");
        if (user.password && user.password !== password) {
          throw new Error("Credenciales inválidas");
        }
        saveUserSession(get().user?.id ?? "");
        clearActiveSession();
        restoreUserSession(user.id);
        set({ user: { ...user, password }, isAuthenticated: true });
        return { ...user, password };
      },
      register: async ({ name, email, password }) => {
        const user = await services.createUser({
          name, email, password, roleName: "customer",
        });
        clearActiveSession();
        set({ user: { ...user, password }, isAuthenticated: true });
        return { ...user, password };
      },
      logout: () => {
        saveUserSession(get().user?.id ?? "");
        clearActiveSession();
        set({ user: null, isAuthenticated: false });
      },
      hasRole: (role) => {
        const u = get().user;
        if (!u) return false;
        return Array.isArray(role) ? role.includes(u.role) : u.role === role;
      },
      hasPermission: async (key) => {
        const u = get().user;
        if (!u) return false;
        const perms = await services.getPermissions();
        const p = perms.find((x) => x.key === key);
        return !!p && p.roles.includes(u.role);
      },
    }),
    {
      name: "bazar-auth",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
      merge: (persisted, current) => {
        const p = persisted as Partial<AuthState>;
        if (p.user) {
          return { ...current, ...p, user: normalizeUser(p.user as unknown as Record<string, unknown>) };
        }
        return { ...current, ...p };
      },
    }
  )
);
