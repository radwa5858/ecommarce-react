"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, LayoutGrid, PackageX } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { PageLoader } from "@/components/Loader";
import { categoriesApi, productsApi } from "@/lib/api";
import type { Category, Product } from "@/lib/types";

export default function CategoryDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    (async () => {
      try {
        const [catRes, subsRes, prodsRes] = await Promise.all([
          categoriesApi.byId(id),
          categoriesApi.specificCategory(id, { limit: 20 }).catch(() => null),
          productsApi.list({ limit: 100 }),
        ]);
        if (!alive) return;
        setCategory(catRes.data.data);
        setSubCategories(subsRes?.data?.data ?? []);
        setProducts(prodsRes.data.data.filter((p) => p.category?._id === id));
      } catch {
        if (alive) {
          setCategory(null);
          setProducts([]);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link href="/categories" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-brand-600">
        <ArrowLeft size={15} /> All categories
      </Link>

      <div className="mb-8 flex flex-col items-center gap-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:flex-row sm:p-8">
        {category?.image && (
          <img src={category.image} alt={category.name} className="h-36 w-36 shrink-0 rounded-2xl object-cover shadow-md" />
        )}
        <div className="text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
            <LayoutGrid size={12} /> Category
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{category?.name ?? "Category"}</h1>
          <p className="mt-1 text-sm text-slate-500">{products.length} product{products.length === 1 ? "" : "s"} in this category</p>
          {subCategories.length > 0 && (
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {subCategories.map((s) => (
                <span key={s._id} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                  {s.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-200 bg-white py-20 text-center">
          <PackageX size={44} className="text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">No products in this category yet</p>
        </div>
      )}
    </div>
  );
}
