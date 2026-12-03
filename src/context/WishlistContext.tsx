"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { wishlistApi, apiErrorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

interface WishlistContextValue {
  wishlist: Product[];
  wishlistIds: string[];
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  fetchWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useAuth();
  const [wishlist, setWishlist] = useState<Product[]>([]);

  const fetchWishlist = useCallback(async () => {
    if (!isLoggedIn) {
      setWishlist([]);
      return;
    }
    try {
      const res = await wishlistApi.get();
      setWishlist(res.data.data ?? []);
    } catch {
      setWishlist([]);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const wishlistIds = wishlist.map((p) => p._id ?? (p as Product & { id?: string }).id ?? "");

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wishlist]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      try {
        if (wishlistIds.includes(productId)) {
          await wishlistApi.remove(productId);
          setWishlist((prev) => prev.filter((p) => (p._id ?? (p as Product & { id?: string }).id) !== productId));
          toast.success("Removed from wishlist");
        } else {
          await wishlistApi.add(productId);
          toast.success("Added to wishlist");
          await fetchWishlist();
        }
      } catch (err) {
        toast.error(apiErrorMessage(err));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wishlist, fetchWishlist]
  );

  return (
    <WishlistContext.Provider
      value={{ wishlist, wishlistIds, isInWishlist, toggleWishlist, fetchWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
