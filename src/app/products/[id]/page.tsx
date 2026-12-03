"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Heart, Minus, Plus, ShoppingCart, Truck, ShieldCheck, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import Rating from "@/components/Rating";
import ProductCard from "@/components/ProductCard";
import Reviews from "@/components/Reviews";
import { PageLoader } from "@/components/Loader";
import { Btn } from "@/components/UI";
import { productsApi } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isLoggedIn } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [count, setCount] = useState(1);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setActiveImg(0);
    setCount(1);
    (async () => {
      try {
        const res = await productsApi.byId(id);
        if (!alive) return;
        setProduct(res.data.data);
        const all = await productsApi.list({ limit: 40 });
        if (!alive) return;
        setRelated(all.data.data.filter((p) => p.category?._id === res.data.data.category?._id && p._id !== id).slice(0, 5));
      } catch {
        if (alive) setProduct(null);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  const requireAuth = () => {
    toast.error("Please log in first");
    router.push("/login");
  };

  if (loading) return <PageLoader />;

  if (!product)
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="text-lg font-bold text-slate-700">Product not found</p>
        <Link href="/products" className="mt-4 inline-block font-semibold text-brand-600 hover:underline">
          ← Back to products
        </Link>
      </div>
    );

  const images = product.images?.length ? product.images : [product.imageCover];
  const discounted = product.priceAfterDiscount && product.priceAfterDiscount < product.price;
  const inWishlist = isInWishlist(product._id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-brand-600">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="animate-fade-up">
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <img src={images[activeImg]} alt={product.title} className="aspect-square w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setActiveImg(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition-all ${
                    i === activeImg ? "border-brand-500 shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="animate-fade-up">
          <div className="flex flex-wrap items-center gap-2">
            {product.category?.name && (
              <Link href={`/categories/${product.category._id}`} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 hover:bg-brand-100">
                {product.category.name}
              </Link>
            )}
            {product.brand?.name && (
              <Link href={`/brands/${product.brand._id}`} className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 hover:bg-violet-100">
                {product.brand.name}
              </Link>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">{product.title}</h1>

          <div className="mt-3 flex items-center gap-4">
            <Rating value={product.ratingsAverage ?? 0} count={product.ratingsQuantity} />
            {product.sold !== undefined && <span className="text-xs text-slate-400">{product.sold} sold</span>}
          </div>

          <p className="mt-4 leading-relaxed text-slate-600">{product.description}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">EGP {discounted ? product.priceAfterDiscount : product.price}</span>
            {discounted && <span className="text-lg text-slate-400 line-through">EGP {product.price}</span>}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
              <button
                onClick={() => setCount((c) => Math.max(1, c - 1))}
                className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="w-10 text-center text-sm font-bold">{count}</span>
              <button
                onClick={() => setCount((c) => Math.min(product.quantity || 99, c + 1))}
                className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>

            <Btn
              size="lg"
              className="flex-1 sm:flex-none"
              onClick={() => {
                if (!isLoggedIn) return requireAuth();
                (async () => {
                  for (let i = 0; i < count; i++) await addToCart(product._id, true);
                  toast.success(`${count} item(s) added to cart`);
                })();
              }}
            >
              <ShoppingCart size={17} /> Add to Cart
            </Btn>

            <button
              onClick={() => (isLoggedIn ? toggleWishlist(product._id) : requireAuth())}
              className={`grid h-12 w-12 place-items-center rounded-xl border transition-all active:scale-90 ${
                inWishlist ? "border-red-200 bg-red-50 text-red-500" : "border-slate-200 bg-white text-slate-400 hover:text-red-400"
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart size={20} className={inWishlist ? "fill-red-500" : ""} />
            </button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4">
              <Truck size={20} className="text-brand-600" />
              <div>
                <p className="text-sm font-bold text-slate-800">Fast Delivery</p>
                <p className="text-xs text-slate-500">Shipping across Egypt</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4">
              <ShieldCheck size={20} className="text-emerald-600" />
              <div>
                <p className="text-sm font-bold text-slate-800">Secure Checkout</p>
                <p className="text-xs text-slate-500">Cash or online payment</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Reviews productId={product._id} />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-extrabold tracking-tight text-slate-900">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
