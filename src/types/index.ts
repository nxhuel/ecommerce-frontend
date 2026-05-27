export type RoleName = "owner" | "staff" | "customer";

export interface Role { id: string; name: RoleName; label: string; }
export interface Permission { id: string; key: string; roles: RoleName[]; }

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: RoleName;
  avatar: string;
  phone: string;
  address: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
}

export interface Discount {
  id: string;
  code: string;
  percentage: number;
  active: boolean;
  validUntil: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  price: number;
  discountId: string | null;
  stock: number;
  rating: number;
  reviews: number;
  brand: string;
  sku: string;
  description: string;
  images: string[];
  tags: string[];
  featured: boolean;
  createdAt: string;
}

export interface CartItem { productId: string; qty: number; }

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export interface OrderItem { productId: string; qty: number; price: number; }
export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  paymentMethod: string;
  createdAt: string;
  shippingAddress: string;
  items: OrderItem[];
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Favorite { id: string; userId: string; productId: string; }

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog { id: string; userId: string; action: string; entity: string; createdAt: string; }

export interface Settings {
  storeName: string;
  currency: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  address: string;
}

export interface Database {
  roles: Role[];
  permissions: Permission[];
  users: User[];
  categories: Category[];
  discounts: Discount[];
  products: Product[];
  orders: Order[];
  reviews: Review[];
  favorites: Favorite[];
  notifications: Notification[];
  auditLog: AuditLog[];
  settings: Settings;
}
