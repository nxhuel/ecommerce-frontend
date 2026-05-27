import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  add: (productId: string, qty?: number) => void;
  remove: (productId: string) => void;
  update: (productId: string, qty: number) => void;
  clear: () => void;
  count: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (productId, qty = 1) => set((s) => {
        const existing = s.items.find((i) => i.productId === productId);
        if (existing) return { items: s.items.map((i) => i.productId === productId ? { ...i, qty: i.qty + qty } : i) };
        return { items: [...s.items, { productId, qty }] };
      }),
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      update: (productId, qty) => set((s) => ({
        items: qty <= 0 ? s.items.filter((i) => i.productId !== productId)
          : s.items.map((i) => i.productId === productId ? { ...i, qty } : i),
      })),
      clear: () => set({ items: [] }),
      count: () => get().items.reduce((acc, i) => acc + i.qty, 0),
    }),
    { name: "bazar-cart" }
  )
);
