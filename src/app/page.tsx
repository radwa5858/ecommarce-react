"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutGrid, Tag } from "lucide-react";
import HeroSlider from "@/components/HeroSlider";
import Features from "@/components/Features";
import ProductCard from "@/components/ProductCard";
import { GridSkeleton } from "@/components/Loader";
import { categoriesApi, brandsApi, productsApi } from "@/lib/api";
import type { Brand, Category, Product } from "@/lib/types";

function SectionHeader({ icon: Icon, title, subtitle, href }: { icon: typeof Tag; title: string; subtitle: string; href: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <Icon size={20} />
        </span>
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
      </div>
      <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-600 transition-all hover:gap-2">
        View all <ArrowRight size={15} />
      </Link>
    </div>
  );
}

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [cats, brnds, prods] = await Promise.all([
          categoriesApi.list({ limit: 12 }),
          brandsApi.list({ limit: 12 }),
          productsApi.list({ limit: 10 }),
        ]);
        if (!alive) return;
        setCategories(cats.data.data);
        setBrands(brnds.data.data);
        setProducts(prods.data.data);
      } catch {
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <HeroSlider />

      <Features />

      <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
        <section className="mt-4">
          <SectionHeader icon={LayoutGrid} title="Shop by Category" subtitle="Find exactly what you're looking for" href="/categories" />
          {loading ? (
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton aspect-square rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {categories.map((c) => (
                <Link
                  key={c._id}
                  href={`/categories/${c._id}`}
                  className="group animate-fade-up overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="aspect-square overflow-hidden">
                    <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  </div>
                  <p className="truncate p-2.5 text-center text-xs font-bold text-slate-700 group-hover:text-brand-600 sm:text-sm">{c.name}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-14">
          <SectionHeader icon={Tag} title="Fresh Picks For You" subtitle="Handpicked products to get you started" href="/products" />
          {loading ? (
            <GridSkeleton count={10} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </section>

        <section className="mt-14">
          <SectionHeader icon={Tag} title="Top Brands" subtitle="Shop from brands you know and trust" href="/brands" />
          {loading ? (
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton aspect-square rounded-full" />)}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {brands.map((b) => (
                <Link
                  key={b._id}
                  href={`/brands/${b._id}`}
                  className="group animate-fade-up flex flex-col items-center gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg"
                >
                  <img
                    src={b.image}
                    alt={b.name}
                    loading="lazy"
                    className="h-20 w-20 rounded-full border border-slate-100 object-contain p-2 transition-transform duration-300 group-hover:scale-110"
                  />
                  <span className="text-center text-xs font-bold text-slate-700 group-hover:text-brand-600 sm:text-sm">{b.name}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}