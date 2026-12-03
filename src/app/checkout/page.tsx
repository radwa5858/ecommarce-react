"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Banknote, CreditCard, MapPin, ShoppingBag, Check } from "lucide-react";
import Protected from "@/components/Protected";
import { Field, Btn } from "@/components/UI";
import { ordersApi, addressesApi, apiErrorMessage } from "@/lib/api";
import { addressSchema } from "@/lib/schemas";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import type { Address } from "@/lib/types";

type AddressForm = { details: string; city: string; phone: string };
type PayMethod = "cash" | "online";

function CheckoutContent() {
  const { cart, setCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [method, setMethod] = useState<PayMethod>("cash");
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AddressForm>({ resolver: zodResolver(addressSchema) });

  useEffect(() => {
    addressesApi
      .get()
      .then((res) => {
        const list = res.data?.data ?? [];
        setSavedAddresses(list);
        if (list.length > 0) {
          setSelectedAddress(list[list.length - 1]._id);
          const a = list[list.length - 1];
          setValue("details", a.details);
          setValue("city", a.city);
          setValue("phone", a.phone);
        } else if (user?.email) {
          const savedPhone = localStorage.getItem("phone");
          if (savedPhone) setValue("phone", savedPhone);
        }
      })
      .catch(() => setSavedAddresses([]));
  }, [setValue, user]);

  if (!cart || cart.products.length === 0)
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-slate-100">
          <ShoppingBag size={36} className="text-slate-400" />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold text-slate-900">Nothing to checkout</h1>
        <p className="mt-2 text-sm text-slate-500">Add some products to your cart first.</p>
        <Link href="/products" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25">
          Browse Products
        </Link>
      </div>
    );

  const placeOrder = async (data: AddressForm) => {
    setError("");
    setPlacing(true);
    try {
      if (method === "cash") {
        await ordersApi.cashOrder(cart._id, data);
        setCart(null);
        toast.success("Order placed successfully! 💰");
        router.push("/orders");
      } else {
        const res = await ordersApi.onlineOrder(cart._id, data, `${window.location.origin}/orders`);
        setCart(null);
        toast.success("Redirecting to payment gateway...");
        window.location.href = res.data.session.url;
      }
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to place order"));
      setPlacing(false);
    }
  };

  const pickSaved = (addr: Address) => {
    setSelectedAddress(addr._id);
    setValue("details", addr.details);
    setValue("city", addr.city);
    setValue("phone", addr.phone);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Checkout</h1>
      <p className="mt-1 text-sm text-slate-500">Complete your order in a couple of steps</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Shipping address */}
          <section className="animate-fade-up rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <MapPin size={18} />
              </span>
              <h2 className="text-lg font-extrabold text-slate-900">Shipping Address</h2>
            </div>

            {savedAddresses.length > 0 && (
              <div className="mb-5 grid gap-2 sm:grid-cols-2">
                {savedAddresses.map((a) => (
                  <button
                    key={a._id}
                    type="button"
                    onClick={() => pickSaved(a)}
                    className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-left transition-all ${
                      selectedAddress === a._id
                        ? "border-brand-400 bg-brand-50/60 ring-2 ring-brand-100"
                        : "border-slate-200 bg-white hover:border-brand-200"
                    }`}
                  >
                    <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${selectedAddress === a._id ? "border-brand-500 bg-brand-500 text-white" : "border-slate-300"}`}>
                      {selectedAddress === a._id && <Check size={10} />}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-slate-800">{a.city}</span>
                      <span className="block text-xs text-slate-500">{a.details}</span>
                      <span className="block text-xs text-slate-400">{a.phone}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            <form id="checkout-form" onSubmit={handleSubmit(placeOrder)} className="space-y-4" noValidate>
              <Field label="Address details" placeholder="Street, building, apartment..." error={errors.details?.message} {...register("details")} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="City" placeholder="Cairo" error={errors.city?.message} {...register("city")} />
                <Field label="Phone" type="tel" placeholder="01xxxxxxxxx" error={errors.phone?.message} {...register("phone")} />
              </div>
            </form>
          </section>

          {/* Payment method */}
          <section className="animate-fade-up rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-extrabold text-slate-900">Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMethod("cash")}
                className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                  method === "cash" ? "border-brand-400 bg-brand-50/60 ring-2 ring-brand-100" : "border-slate-200 hover:border-brand-200"
                }`}
              >
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${method === "cash" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                  <Banknote size={20} />
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-800">Cash on Delivery</span>
                  <span className="block text-xs text-slate-500">Pay when you receive your order</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMethod("online")}
                className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                  method === "online" ? "border-brand-400 bg-brand-50/60 ring-2 ring-brand-100" : "border-slate-200 hover:border-brand-200"
                }`}
              >
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${method === "online" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                  <CreditCard size={20} />
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-800">Pay Online</span>
                  <span className="block text-xs text-slate-500">Secure card payment via gateway</span>
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Summary */}
        <div className="h-fit animate-fade-up rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-extrabold text-slate-900">Your Order</h2>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {cart.products.map((item) => (
              <div key={item._id} className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                  <img src={item.product.imageCover} alt={item.product.title} className="h-full w-full object-cover" />
                  <span className="absolute -right-0 -top-0 grid h-5 min-w-5 place-items-center rounded-bl-lg bg-brand-600 px-1 text-[10px] font-bold text-white">
                    {item.count}
                  </span>
                </div>
                <p className="line-clamp-1 flex-1 text-xs font-semibold text-slate-700">{item.product.title}</p>
                <p className="text-xs font-bold text-slate-900">EGP {item.price * item.count}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t border-dashed border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Shipping</span>
              <span className="font-semibold text-emerald-600">Free</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900">
              <span>Total</span>
              <span className="text-brand-600">EGP {cart.totalCartPrice}</span>
            </div>
          </div>
          {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-600">{error}</div>}
          <Btn type="submit" form="checkout-form" loading={placing || isSubmitting} size="lg" className="mt-5 w-full">
            {!placing && (method === "cash" ? <Banknote size={16} /> : <CreditCard size={16} />)}
            {method === "cash" ? "Place Order" : "Pay Now"}
          </Btn>
          <p className="mt-3 text-center text-[11px] text-slate-400">By placing this order you agree to our terms of service.</p>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Protected>
      <CheckoutContent />
    </Protected>
  );
}
