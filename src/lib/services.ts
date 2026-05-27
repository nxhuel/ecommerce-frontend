import { http } from "@/lib/http";
import { normalizeUser, normalizeOrder, normalizePermission, normalizeRole } from "@/lib/normalize";
import type { Role, Permission, User, Category, Discount, Product, Order, Review, Favorite, Notification, Settings, OrderStatus } from "@/types";

const norm = {
  user: (d: unknown) => normalizeUser(d as Record<string, unknown>),
  users: (d: unknown) => (d as Record<string, unknown>[]).map(normalizeUser),
  order: (d: unknown) => normalizeOrder(d as Record<string, unknown>),
  orders: (d: unknown) => (d as Record<string, unknown>[]).map(normalizeOrder),
  permission: (d: unknown) => normalizePermission(d as Record<string, unknown>),
  permissions: (d: unknown) => (d as Record<string, unknown>[]).map(normalizePermission),
  role: (d: unknown) => normalizeRole(d as Record<string, unknown>),
  roles: (d: unknown) => (d as Record<string, unknown>[]).map(normalizeRole),
};

export const services = {
  // --- Roles ---
  getRoles: () => http.get<Role[]>("/api/roles").then(norm.roles),
  getRole: (id: string) => http.get<Role>(`/api/roles/${id}`).then(norm.role),
  createRole: (data: { name: string; label: string }) => http.post<Role>("/api/roles", data).then(norm.role),
  updateRole: (id: string, data: { name: string; label: string }) => http.put<Role>(`/api/roles/${id}`, data).then(norm.role),
  deleteRole: (id: string) => http.delete<void>(`/api/roles/${id}`),

  // --- Permissions ---
  getPermissions: () => http.get<Permission[]>("/api/permissions").then(norm.permissions),
  getPermission: (id: string) => http.get<Permission>(`/api/permissions/${id}`).then(norm.permission),
  createPermission: (data: { key: string }) => http.post<Permission>("/api/permissions", data).then(norm.permission),
  assignRolesToPermission: (id: string, data: { key: string; roleIds: string[] }) =>
    http.put<Permission>(`/api/permissions/${id}/roles`, data).then(norm.permission),
  deletePermission: (id: string) => http.delete<void>(`/api/permissions/${id}`),

  // --- Users ---
  getUsers: () => http.get<User[]>("/api/users").then(norm.users),
  getUser: (id: string) => http.get<User>(`/api/users/${id}`).then(norm.user),
  getUserByEmail: (email: string) => http.get<User>(`/api/users/email/${encodeURIComponent(email)}`).then(norm.user),
  createUser: (data: { name: string; email: string; password: string; roleName: string; avatar?: string; phone?: string; address?: string }) =>
    http.post<User>("/api/users", data).then(norm.user),
  updateUser: (id: string, data: Partial<User>) => http.put<User>(`/api/users/${id}`, data).then(norm.user),
  deleteUser: (id: string) => http.delete<void>(`/api/users/${id}`),

  // --- Categories ---
  getCategories: () => http.get<Category[]>("/api/categories"),
  getCategory: (id: string) => http.get<Category>(`/api/categories/${id}`),
  getCategoryBySlug: (slug: string) => http.get<Category>(`/api/categories/slug/${encodeURIComponent(slug)}`),
  createCategory: (data: { name: string; slug: string; icon?: string; description?: string }) =>
    http.post<Category>("/api/categories", data),
  updateCategory: (id: string, data: Partial<Category>) => http.put<Category>(`/api/categories/${id}`, data),
  deleteCategory: (id: string) => http.delete<void>(`/api/categories/${id}`),

  // --- Discounts ---
  getDiscounts: () => http.get<Discount[]>("/api/discounts"),
  getDiscount: (id: string) => http.get<Discount>(`/api/discounts/${id}`),
  getDiscountByCode: (code: string) => http.get<Discount>(`/api/discounts/code/${encodeURIComponent(code)}`),
  createDiscount: (data: { code: string; percentage: number; active: boolean; validUntil: string; description?: string }) =>
    http.post<Discount>("/api/discounts", data),
  updateDiscount: (id: string, data: Partial<Discount>) => http.put<Discount>(`/api/discounts/${id}`, data),
  deleteDiscount: (id: string) => http.delete<void>(`/api/discounts/${id}`),

  // --- Products ---
  getProducts: () => http.get<Product[]>("/api/products"),
  getProduct: (id: string) => http.get<Product>(`/api/products/${id}`),
  getProductBySlug: (slug: string) => http.get<Product>(`/api/products/slug/${encodeURIComponent(slug)}`),
  getProductsByCategory: (categoryId: string) => http.get<Product[]>(`/api/products/category/${categoryId}`),
  getFeaturedProducts: () => http.get<Product[]>("/api/products/featured"),
  searchProducts: (q: string) => http.get<Product[]>(`/api/products/search?q=${encodeURIComponent(q)}`),
  createProduct: (data: {
    name: string; slug: string; categoryId: string; price: number; discountId?: string | null;
    stock: number; brand: string; sku: string; description: string; featured?: boolean;
    images?: string[]; tags?: string[];
  }) => http.post<Product>("/api/products", data),
  updateProduct: (id: string, data: Partial<Product>) => http.put<Product>(`/api/products/${id}`, data),
  deleteProduct: (id: string) => http.delete<void>(`/api/products/${id}`),

  // --- Orders ---
  getOrders: () => http.get<Order[]>("/api/orders").then(norm.orders),
  getOrder: (id: string) => http.get<Order>(`/api/orders/${id}`).then(norm.order),
  getOrdersByUser: (userId: string) => http.get<Order[]>(`/api/orders/user/${userId}`).then(norm.orders),
  createOrder: (data: { userId?: string; paymentMethod: string; shippingAddress: string; items: { productId: string; quantity: number }[] }) =>
    http.post<Order>("/api/orders", data).then(norm.order),
  updateOrderStatus: (id: string, status: OrderStatus) =>
    http.put<Order>(`/api/orders/${id}/status`, { status }).then(norm.order),
  deleteOrder: (id: string) => http.delete<void>(`/api/orders/${id}`),

  // --- Reviews ---
  getReviewsByProduct: (productId: string) => http.get<Review[]>(`/api/reviews/product/${productId}`),
  getReviewsByUser: (userId: string) => http.get<Review[]>(`/api/reviews/user/${userId}`),
  createReview: (data: { productId: string; userId: string; rating: number; comment: string }) =>
    http.post<Review>("/api/reviews", data),
  deleteReview: (id: string) => http.delete<void>(`/api/reviews/${id}`),

  // --- Favorites ---
  getFavoritesByUser: (userId: string) => http.get<Favorite[]>(`/api/favorites/user/${userId}`),
  toggleFavorite: (data: { userId: string; productId: string }) => http.post<Favorite | void>("/api/favorites/toggle", data),

  // --- Notifications ---
  getNotificationsByUser: (userId: string) => http.get<Notification[]>(`/api/notifications/user/${userId}`),
  getUnreadNotifications: (userId: string) => http.get<Notification[]>(`/api/notifications/user/${userId}/unread`),
  getUnreadCount: (userId: string) => http.get<number>(`/api/notifications/user/${userId}/unread/count`),
  createNotification: (data: { userId: string; title: string; message: string }) =>
    http.post<Notification>("/api/notifications", data),
  markAsRead: (id: string) => http.put<void>(`/api/notifications/${id}/read`, {}),
  markAllAsRead: (userId: string) => http.put<void>(`/api/notifications/user/${userId}/read-all`, {}),

  // --- Audit Logs ---
  getAuditLogs: () => http.get<any[]>("/api/audit-logs"),
  getAuditLogsByUser: (userId: string) => http.get<any[]>(`/api/audit-logs/user/${userId}`),

  // --- Settings ---
  getSettings: () => http.get<Settings>("/api/settings"),
  updateSettings: (data: Partial<Settings>) => http.put<Settings>("/api/settings", data),
};
