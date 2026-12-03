import axios from "axios";
import { API_BASE } from "./types";
import type { Address, Brand, CartData, Category, Order, Paginated, Product, User } from "./types";

export const api = axios.create({ baseURL: `${API_BASE}/api/v1` });

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.token = token;
  }
  return config;
});

/* ---------------- Auth ---------------- */

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export const authApi = {
  signup: (data: SignupPayload) =>
    api.post<{ message: string; token: string; user: User }>("/auth/signup", data),
  signin: (data: { email: string; password: string }) =>
    api.post<{ message: string; token: string; user: User }>("/auth/signin", data),
  changePassword: (data: { currentPassword: string; password: string; rePassword: string }) =>
    api.put<{ message: string; token: string }>("/users/changeMyPassword", data),
  verifyToken: () => api.get<{ message: string }>("/auth/verifyToken"),
  forgotPasswords: (email: string) =>
    api.post<{ status: string; message: string }>("/auth/forgotPasswords", { email }),
  verifyResetCode: (resetCode: string) =>
    api.post<{ status: string }>("/auth/verifyResetCode", { resetCode }),
  resetPassword: (data: { email: string; newPassword: string }) =>
    api.put<{ token: string }>("/auth/resetPassword", data),
};

/* ---------------- Products / Categories / Brands ---------------- */

export interface ListParams {
  page?: number;
  limit?: number;
  sort?: string;
  search?: string;
}

export const productsApi = {
  list: (params: ListParams = {}) => api.get<Paginated<Product>>("/products", { params }),
  byId: (id: string) => api.get<{ data: Product }>(`/products/${id}`),
  byCategory: (categoryId: string, params: ListParams = {}) =>
    api.get<Paginated<Product>>("/products", { params: { ...params, category: categoryId } }),
  byBrand: (brandId: string, params: ListParams = {}) =>
    api.get<Paginated<Product>>("/products", { params: { ...params, brand: brandId } }),
};

export const categoriesApi = {
  list: (params: ListParams = {}) => api.get<Paginated<Category>>("/categories", { params }),
  byId: (id: string) => api.get<{ data: Category }>(`/categories/${id}`),
  specificCategory: (id: string, params: ListParams = {}) =>
    api.get<Paginated<Category>>(`/categories/${id}/subcategories`, { params }),
};

export const brandsApi = {
  list: (params: ListParams = {}) => api.get<Paginated<Brand>>("/brands", { params }),
  byId: (id: string) => api.get<{ data: Brand }>(`/brands/${id}`),
  specificBrand: (id: string, params: ListParams = {}) =>
    api.get<Paginated<Brand>>(`/brands/${id}/subcategories`, { params }),
};

/* ---------------- Cart ---------------- */

export const cartApi = {
  add: (productId: string) =>
    api.post<{ status: string; numOfWorks: number; message: string; data: CartData }>("/cart", { productId }),
  get: () => api.get<{ status: string; numOfWorks: number; data: CartData }>("/cart"),
  updateCount: (productId: string, count: number) =>
    api.put<{ status: string; numOfWorks: number; data: CartData }>(`/cart/${productId}`, { count }),
  removeItem: (productId: string) =>
    api.delete<{ status: string; numOfWorks: number; data: CartData }>(`/cart/${productId}`),
  clear: () => api.delete<{ status: string; message: string }>("/cart"),
  applyCoupon: (couponName: string) =>
    axios.put<{ status: string; data: CartData }>(`${API_BASE}/api/v2/cart/applyCoupon`, { couponName }, {
      headers: {
        ...(getToken() ? { Authorization: `Bearer ${getToken()}`, token: getToken()! } : {}),
        "Content-Type": "application/json",
      },
    }),
};

/* ---------------- Wishlist ---------------- */

export const wishlistApi = {
  add: (productId: string) =>
    api.post<{ status: string; message: string; data: string[] }>("/wishlist", { productId }),
  remove: (productId: string) =>
    api.delete<{ status: string; message: string; data: string[] }>(`/wishlist/${productId}`),
  get: () => api.get<{ status: string; count: number; data: Product[] }>("/wishlist"),
};

/* ---------------- Addresses ---------------- */

export interface AddressPayload {
  details: string;
  phone: string;
  city: string;
}

export const addressesApi = {
  add: (data: AddressPayload) =>
    api.post<{ status: string; message: string; data: Address[] }>("/addresses", data),
  get: () => api.get<{ status: string; results: number; data: Address[] }>("/addresses"),
  byId: (id: string) => api.get<{ status: string; data: Address }>(`/addresses/${id}`),
  update: (id: string, data: AddressPayload) =>
    api.put<{ status: string; message: string; data: Address[] }>(`/addresses/${id}`, data),
  remove: (id: string) =>
    api.delete<{ status: string; message: string; data: Address[] }>(`/addresses/${id}`),
};

/* ---------------- Reviews ---------------- */

export interface Review {
  _id: string;
  review: string;
  rating: number;
  user?: { _id: string; name: string };
  createdAt?: string;
}

export const reviewsApi = {
  list: (productId: string) =>
    api.get<{ results?: number; data: Review[] } | Review[]>(`/products/${productId}/reviews`),
  create: (productId: string, review: string, rating: number) =>
    api.post<{ data: Review }>(`/products/${productId}/reviews`, { review, rating }),
};

/* ---------------- Orders ---------------- */

export const ordersApi = {
  cashOrder: (cartId: string, shippingAddress: AddressPayload) =>
    api.post<{ status: string; session?: unknown; data: Order }>(`/orders/${cartId}`, { shippingAddress }),
  onlineOrder: (cartId: string, shippingAddress: AddressPayload, url: string) =>
    api.post<{ status: string; session: { url: string } }>(
      `/orders/checkout-session/${cartId}?url=${encodeURIComponent(url)}`,
      { shippingAddress }
    ),
  userOrders: (userId: string) => api.get<Order[]>(`/orders/user/${userId}`),
};

export function apiErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || err.message || fallback;
  }
  return fallback;
}
