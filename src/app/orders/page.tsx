"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PackageSearch, Banknote, CreditCard, CheckCircle2, Clock, MapPin, CalendarDays, ShoppingBag, RefreshCw } from "lucide-react";
import Protected from "@/components/Protected";
import { PageLoader } from "@/components/Loader";
import { Btn } from "@/components/UI";
import { ordersApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Order } from "@/lib/types";

function statusBadge(ok: boolean, okLabel: string, pendingLabel: string) {
  return ok ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600">
      <CheckCircle2 size={12} /> {okLabel}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-600">
      <Clock size={12} /> {pendingLabel}
    </span>
  );
}

function OrdersContent() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await ordersApi.userOrders(user.id);
      const list = Array.isArray(res.data) ? res.data : [];
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(list);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  if (loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <PackageSearch size={22} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">My Orders</h1>
            <p className="text-sm text-slate-500">{orders?.length ?? 0} order{orders?.length === 1 ? "" : "s"}</p>
          </div>
        </div>
        <Btn variant="outline" size="sm" onClick={loadOrders}>
          <RefreshCw size={14} /> Refresh
        </Btn>
      </div>

      {!orders || orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-24 text-center">
          <PackageSearch size={48} className="mx-auto text-slate-300" />
          <p className="mt-4 text-lg font-bold text-slate-700">No orders yet</p>
          <p className="mt-1 text-sm text-slate-500">Your placed orders will show up here.</p>
          <Link href="/products" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25">
            <ShoppingBag size={16} /> Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order._id} className="animate-fade-up overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700">#{order._id.slice(-8)}</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={12} /> {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  {order.shippingAddress && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} /> {order.shippingAddress.city}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${order.paymentMethodType === "card" ? "bg-violet-50 text-violet-600" : "bg-slate-100 text-slate-600"}`}>
                    {order.paymentMethodType === "card" ? <CreditCard size={12} /> : <Banknote size={12} />}
                    {order.paymentMethodType === "card" ? "Online" : "Cash"}
                  </span>
                  {statusBadge(order.isPaid, "Paid", "Unpaid")}
                  {statusBadge(order.isDelivered, "Delivered", "In Transit")}
                </div>
              </div>

              <div className="p-5">
                <div className="space-y-3">
                  {order.cartItems.map((item) => (
                    <div key={item._id} className="flex items-center gap-3">
                      <img src={item.product.imageCover} alt={item.product.title} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <Link href={`/products/${item.product._id}`} className="line-clamp-1 text-sm font-bold text-slate-800 hover:text-brand-600">
                          {item.product.title}
                        </Link>
                        <p className="text-xs text-slate-500">Qty: {item.count}</p>
                      </div>
                      <p className="text-sm font-extrabold text-slate-900">EGP {item.price * item.count}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
                  <span className="text-sm text-slate-500">
                    Total <span className="text-xs">(incl. EGP {order.taxPrice ?? 0} tax)</span>
                  </span>
                  <span className="text-lg font-extrabold text-brand-600">EGP {order.totalOrderPrice}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Protected>
      <OrdersContent />
    </Protected>
  );
}
