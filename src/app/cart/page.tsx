"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ShoppingCart, ArrowRight, Ticket, BadgeCheck } from "lucide-react";
import toast from "react-hot-toast";
import Protected from "@/components/Protected";
import { Btn } from "@/components/UI";
import { cartApi, apiErrorMessage } from "@/lib/api";
import { useCart } from "@/context/CartContext";

function CartContent() {
  const { cart, updateCount, removeItem, clearCart, fetchCart } = useCart();
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coupon.trim()) return;
    setApplying(true);
    try {
      await cartApi.applyCoupon(coupon.trim());
      setAppliedCoupon(coupon.trim());
      toast.success("Coupon applied! 🎟️");
      await fetchCart();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Invalid coupon"));
    } finally {
      setApplying(false);
    }
  };

  if (!cart || cart.products.length === 0)
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-slate-100">
          <ShoppingCart size={36} className="text-slate-400" />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500">Looks like you haven&apos;t added anything yet. Let&apos;s fix that!</p>
        <Link href="/products" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-105">
          <ShoppingBag size={16} /> Start Shopping
        </Link>
      </div>
    );

  const itemsCount = cart.products.reduce((a, i) => a + i.count, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Shopping Cart</h1>
          <p className="mt-1 text-sm text-slate-500">{itemsCount} item{itemsCount === 1 ? "" : "s"} in your cart</p>
        </div>
        <Btn variant="danger" size="sm" onClick={clearCart}>
          <Trash2 size={14} /> Clear Cart
        </Btn>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {cart.products.map((item) => (
            <div key={item._id} className="flex animate-fade-up gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <Link href={`/products/${item.product._id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-28">
                <img src={item.product.imageCover} alt={item.product.title} className="h-full w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {item.product.brand?.name && <p className="text-[11px] font-semibold uppercase text-brand-600">{item.product.brand.name}</p>}
                    <Link href={`/products/${item.product._id}`} className="line-clamp-2 text-sm font-bold text-slate-800 hover:text-brand-600">
                      {item.product.title}
                    </Link>
                  </div>
                  <button
                    onClick={() => removeItem(item.product._id)}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-0.5">
                    <button
                      onClick={() => updateCount(item.product._id, item.count - 1)}
                      className="grid h-7 w-7 place-items-center rounded-md text-slate-600 hover:bg-slate-100"
                      aria-label="Decrease"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{item.count}</span>
                    <button
                      onClick={() => updateCount(item.product._id, item.count + 1)}
                      className="grid h-7 w-7 place-items-center rounded-md text-slate-600 hover:bg-slate-100"
                      aria-label="Increase"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900">EGP {item.price * item.count}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit animate-fade-up rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>

          <form onSubmit={applyCoupon} className="mt-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Ticket size={13} /> Coupon Code
            </label>
            {appliedCoupon ? (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-bold text-emerald-700">
                <span className="flex items-center gap-1.5">
                  <BadgeCheck size={15} /> {appliedCoupon}
                </span>
                <button type="button" onClick={() => { setAppliedCoupon(null); setCoupon(""); }} className="text-xs text-emerald-600 hover:underline">
                  remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="e.g. AHMED"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                />
                <Btn type="submit" variant="outline" loading={applying} className="shrink-0">
                  Apply
                </Btn>
              </div>
            )}
          </form>

          <div className="mt-4 space-y-3 border-b border-dashed border-slate-200 pb-4 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal ({itemsCount} items)</span>
              <span className="font-semibold text-slate-800">EGP {cart.totalCartPrice}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Shipping</span>
              <span className="font-semibold text-emerald-600">Free</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-base font-extrabold text-slate-900">
            <span>Total</span>
            <span className="text-brand-600">EGP {cart.totalCartPrice}</span>
          </div>
          <Link href="/checkout" className="mt-6 block">
            <Btn size="lg" className="w-full">
              Proceed to Checkout <ArrowRight size={16} />
            </Btn>
          </Link>
          <Link href="/products" className="mt-3 block text-center text-sm font-medium text-slate-500 hover:text-brand-600">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <Protected>
      <CartContent />
    </Protected>
  );
}
