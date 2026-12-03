"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import Rating from "./Rating";
import toast from "react-hot-toast";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isLoggedIn } = useAuth();
  const router = useRouter();

  const inWishlist = isInWishlist(product._id);
  const discounted = product.priceAfterDiscount && product.priceAfterDiscount < product.price;

  const requireAuth = () => {
    toast.error("Please log in first");
    router.push("/login");
    return false;
  };

  return (
    <div className="group relative animate-fade-up overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10">
      <Link href={`/products/${product._id}`} className="relative block overflow-hidden">
        <img
          src={product.imageCover}
          alt={product.title}
          loading="lazy"
          className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {discounted && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
            -{Math.round(((product.price - (product.priceAfterDiscount ?? product.price)) / product.price) * 100)}%
          </span>
        )}
      </Link>

      <button
        onClick={() => (isLoggedIn ? toggleWishlist(product._id) : requireAuth())}
        aria-label="Toggle wishlist"
        className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-md backdrop-blur transition-all hover:scale-110 ${
          inWishlist ? "text-red-500" : "text-slate-400 hover:text-red-400"
        }`}
      >
        <Heart size={17} className={inWishlist ? "fill-red-500 animate-pop" : ""} />
      </button>

      <div className="p-3.5">
        {product.brand?.name && (
          <Link href={`/brands/${product.brand._id}`} className="text-[11px] font-semibold uppercase tracking-wide text-brand-600 hover:underline">
            {product.brand.name}
          </Link>
        )}
        <Link href={`/products/${product._id}`}>
          <h3 className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-slate-800 transition-colors group-hover:text-brand-600">
            {product.title}
          </h3>
        </Link>
        <div className="mt-1.5">
          <Rating value={product.ratingsAverage ?? 0} count={product.ratingsQuantity} />
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-slate-900">
              EGP {discounted ? product.priceAfterDiscount : product.price}
            </span>
            {discounted && <span className="text-xs text-slate-400 line-through">{product.price}</span>}
          </div>
          <button
            onClick={() => (isLoggedIn ? addToCart(product._id) : requireAuth())}
            aria-label="Add to cart"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-all hover:bg-brand-600 hover:text-white active:scale-90"
          >
            <ShoppingCart size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
