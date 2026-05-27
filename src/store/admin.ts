import { create } from "zustand";
import type { Order, OrderItem } from "@/types";

interface AdminState {
  orders: Order[];

  setOrders: (orders: Order[]) => void;
  addOrder: (o: Order) => void;
  updateOrderStatus: (id: string, status: Order["status"]) => void;
}

export const useAdminStore = create<AdminState>()(
  (set) => ({
    orders: [],

    setOrders: (orders) => set({ orders }),
    addOrder: (o) => set((s) => ({ orders: [o, ...s.orders] })),
    updateOrderStatus: (id, status) => set((s) => ({
      orders: s.orders.map((o) => o.id === id ? { ...o, status } : o),
    })),
  })
);

export function orderItemsTotal(items: OrderItem[]): number {
  return items.reduce((acc, it) => acc + it.price * it.qty, 0);
}
