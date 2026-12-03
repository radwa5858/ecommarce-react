"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LayoutGrid, ChevronRight } from "lucide-react";
import Pagination from "@/components/Pagination";
import { PageLoader } from "@/components/Loader";
import { categoriesApi } from "@/lib/api";
import type { Category, Paginated } from "@/lib/types";

export default function CategoriesPage() {
  const [data, setData] = useState<Paginated<Category> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    categoriesApi
      .list({ page, limit: 12 })
      .then((res) => alive && setData(res.data))
      .catch(() => alive && setData(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [page]);

  if (loading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <LayoutGrid size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Categories</h1>
          <p className="text-sm text-slate-500">Browse all shopping categories</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {data?.data.map((c) => (
          <Link
            key={c._id}
            href={`/categories/${c._id}`}
            className="group relative animate-fade-up overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="aspect-[4/3] overflow-hidden">
              <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
              <div className="flex items-center justify-between text-white">
                <span className="truncate font-bold">{c.name}</span>
                <ChevronRight size={16} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {data && <Pagination metadata={data.metadata} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />}
    </div>
  );
}
