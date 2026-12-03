"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { cartApi, apiErrorMessage } from "@/lib/api";
import type { CartData } from "@/lib/types";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

interface CartContextValue {
  cart: CartData | null;
  cartItemsCount: number;
  loading: boolean;
  addToCart: (productId: string, silent?: boolean) => Promise<void>;
  updateCount: (productId: string, count: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  fetchCart: () => Promise<void>;
  setCart: (cart: CartData | null) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useAuth();
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(false);
  // Serialize mutations: each API call returns the full cart, so parallel
  // responses can arrive out of order and clobber newer state.
  const queue = useRef<Promise<void>>(Promise.resolve());

  const fetchCart = useCallback(async () => {
    if (!isLoggedIn) {
      setCart(null);
      return;
    }
    try {
      const res = await cartApi.get();
      setCart(res.data.data);
    } catch {
      setCart(null);
    }
  }, [isLoggedIn]);

  // Mutation responses (POST/PUT/DELETE /cart) can return items whose `product`
  // is a bare id string instead of a populated object. Rendering those would
  // make `item.product._id` undefined and break subsequent update/remove calls,
  // so re-fetch the populated cart whenever that happens.
  const resolveCart = useCallback(async (data: CartData): Promise<CartData> => {
    const unpopulated = data?.products?.some(
      (item) => typeof (item.product as unknown) === "string" || !item.product?._id
    );
    if (!unpopulated) return data;
    const fresh = await cartApi.get();
    return fresh.data.data;
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback((productId: string, silent = false) => {
    queue.current = queue.current.then(async () => {
      setLoading(true);
      try {
        const res = await cartApi.add(productId);
        setCart(await resolveCart(res.data.data));
        if (!silent) toast.success(res.data.message || "Product added to cart");
      } catch (err) {
        if (!silent) toast.error(apiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    });
    return queue.current;
  }, [resolveCart]);

  const updateCount = useCallback((productId: string, count: number) => {
    if (count <= 0) return Promise.resolve();
    queue.current = queue.current.then(async () => {
      try {
        const res = await cartApi.updateCount(productId, count);
        setCart(await resolveCart(res.data.data));
      } catch (err) {
        toast.error(apiErrorMessage(err));
      }
    });
    return queue.current;
  }, [resolveCart]);

  const removeItem = useCallback((productId: string) => {
    queue.current = queue.current.then(async () => {
      try {
        const res = await cartApi.removeItem(productId);
        setCart(await resolveCart(res.data.data));
        toast.success("Product removed");
      } catch (err) {
        toast.error(apiErrorMessage(err));
      }
    });
    return queue.current;
  }, [resolveCart]);

  const clearCart = useCallback(async () => {
    try {
      await cartApi.clear();
      setCart(null);
      toast.success("Cart cleared");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  }, []);

  const cartItemsCount = cart?.products?.reduce((acc, item) => acc + item.count, 0) ?? 0;

  return (
    <CartContext.Provider
      value={{ cart, cartItemsCount, loading, addToCart, updateCount, removeItem, clearCart, fetchCart, setCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
