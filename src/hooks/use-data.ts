import { useQuery } from "@tanstack/react-query";
import { services } from "@/lib/services";

export function useProducts() {
  return useQuery({ queryKey: ["products"], queryFn: services.getProducts });
}

export function useProduct(id?: string) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => {
      if (!id) return undefined;
      return services.getProductBySlug(id).catch(() => services.getProduct(id));
    },
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: services.getCategories });
}

export function useDiscounts() {
  return useQuery({ queryKey: ["discounts"], queryFn: services.getDiscounts });
}

export function useUsers() {
  return useQuery({ queryKey: ["users"], queryFn: services.getUsers });
}

export function useReviews(productId?: string) {
  return useQuery({
    queryKey: ["reviews", productId],
    queryFn: () => (productId ? services.getReviewsByProduct(productId) : []),
    enabled: !!productId,
  });
}

export function useOrders() {
  return useQuery({ queryKey: ["orders"], queryFn: services.getOrders });
}

export function useSettings() {
  return useQuery({ queryKey: ["settings"], queryFn: services.getSettings });
}

export function useNotifications(userId?: string) {
  return useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => (userId ? services.getNotificationsByUser(userId) : []),
    enabled: !!userId,
  });
}
