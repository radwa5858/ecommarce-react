"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import Protected from "@/components/Protected";
import Rating from "@/components/Rating";
import { Btn } from "@/components/UI";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

function WishlistContent() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (wishlist.length === 0)
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-red-50">
          <Heart size={36} className="text-red-300" />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold text-slate-900">Your wishlist is empty</h1>
        <p className="mt-2 text-sm text-slate-500">Save products you love and find them here anytime.</p>
        <Link href="/products" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-105">
          Explore Products
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-red-500">
          <Heart size={22} className="fill-red-500" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">My Wishlist</h1>
          <p className="text-sm text-slate-500">{wishlist.length} saved item{wishlist.length === 1 ? "" : "s"}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {wishlist.map((p) => (
          <div key={p._id} className="flex animate-fade-up gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
            <Link href={`/products/${p._id}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-xl">
              <img src={p.imageCover} alt={p.title} className="h-full w-full object-cover" />
            </Link>
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <Link href={`/products/${p._id}`} className="line-clamp-2 text-sm font-bold text-slate-800 hover:text-brand-600">
                  {p.title}
                </Link>
                <div className="mt-1">
                  <Rating value={p.ratingsAverage ?? 0} />
                </div>
                <p className="mt-1 text-sm font-extrabold text-slate-900">
                  EGP {p.priceAfterDiscount && p.priceAfterDiscount < p.price ? p.priceAfterDiscount : p.price}
                </p>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Btn
                  size="sm"
                  onClick={async () => {
                    await addToCart(p._id, true);
                    await toggleWishlist(p._id);
                    toast.success("Moved to cart");
                  }}
                >
                  <ShoppingCart size={13} /> Move to Cart
                </Btn>
                <button
                  onClick={() => toggleWishlist(p._id)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline">
          Go to cart <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

export default function WishlistPage() {
  return (
    <Protected>
      <WishlistContent />
    </Protected>
  );
}
