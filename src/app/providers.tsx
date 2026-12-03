"use client";

import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 2500,
              style: { borderRadius: "12px", fontSize: "14px", fontWeight: 500 },
            }}
          />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
