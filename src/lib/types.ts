export const API_BASE = "https://ecommerce.routemisr.com";

export interface User {
  id: string;
  name: string;
  email?: string;
  role?: string;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  category: { _id: string; name: string; slug: string; image?: string };
  subcategory?: { _id: string; name: string; slug: string }[];
  brand?: { _id: string; name: string; slug: string; image?: string };
  ratingsAverage: number;
  ratingsQuantity: number;
  sold?: number;
  createdAt?: string;
  id?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface CartItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface CartData {
  _id: string;
  cartOwner: string;
  products: CartItem[];
  totalCartPrice: number;
}

export interface Address {
  _id: string;
  details: string;
  phone: string;
  city: string;
}

export interface Order {
  _id: string;
  user: { _id: string; name: string; email: string; phone: string };
  cartItems: (CartItem & { price: number; _id: string })[];
  shippingAddress: Address;
  taxPrice: number;
  totalOrderPrice: number;
  paymentMethodType: "cash" | "card";
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Paginated<T> {
  results: number;
  metadata: { currentPage: number; numberOfPages: number; limit: number; nextPage?: number; previousPage?: number };
  data: T[];
}
