import type { User, RoleName, Order, OrderStatus, Permission, Role } from "@/types";

export function normalizeUser(data: Record<string, unknown>): User {
  const role = (String(data.role ?? data.roleName ?? "")).toLowerCase() as RoleName;
  return {
    id: String(data.id ?? ""),
    name: String(data.name ?? ""),
    email: String(data.email ?? ""),
    password: String(data.password ?? ""),
    role,
    avatar: String(data.avatar ?? ""),
    phone: String(data.phone ?? ""),
    address: String(data.address ?? ""),
    createdAt: String(data.createdAt ?? ""),
  };
}

export function normalizeOrder(data: Record<string, unknown>): Order {
  const rawItems = Array.isArray(data.items) ? data.items : [];
  return {
    id: String(data.id ?? ""),
    userId: String(data.userId ?? ""),
    status: (String(data.status ?? "")).toLowerCase() as OrderStatus,
    total: Number(data.total ?? 0),
    paymentMethod: String(data.paymentMethod ?? ""),
    createdAt: String(data.createdAt ?? ""),
    shippingAddress: String(data.shippingAddress ?? ""),
    items: rawItems.map((it: Record<string, unknown>) => ({
      productId: String(it.productId ?? ""),
      qty: Number(it.qty ?? it.quantity ?? 0),
      price: Number(it.price ?? 0),
    })),
  };
}

export function normalizePermission(data: Record<string, unknown>): Permission {
  const rawRoles = data.roles;
  let roles: RoleName[];
  if (Array.isArray(rawRoles)) {
    roles = rawRoles.map((r: unknown) => {
      if (typeof r === "string") return r.toLowerCase() as RoleName;
      if (r && typeof r === "object" && "name" in (r as Record<string, unknown>)) {
        return String((r as Record<string, unknown>).name).toLowerCase() as RoleName;
      }
      return String(r).toLowerCase() as RoleName;
    });
  } else {
    roles = [];
  }
  return {
    id: String(data.id ?? ""),
    key: String(data.key ?? ""),
    roles,
  };
}

export function normalizeRole(data: Record<string, unknown>): Role {
  return {
    id: String(data.id ?? ""),
    name: (String(data.name ?? "")).toLowerCase() as RoleName,
    label: String(data.label ?? ""),
  };
}
