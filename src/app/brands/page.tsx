"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Tag, ChevronRight } from "lucide-react";
import Pagination from "@/components/Pagination";
import { PageLoader } from "@/components/Loader";
import { brandsApi } from "@/lib/api";
import type { Brand, Paginated } from "@/lib/types";

export default function BrandsPage() {
  const [data, setData] = useState<Paginated<Brand> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    brandsApi
      .list({ page, limit: 20 })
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
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-violet-600">
          <Tag size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Brands</h1>
          <p className="text-sm text-slate-500">Shop your favorite brands</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {data?.data.map((b) => (
          <Link
            key={b._id}
            href={`/brands/${b._id}`}
            className="group flex animate-fade-up flex-col items-center gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl"
          >
            <img
              src={b.image}
              alt={b.name}
              loading="lazy"
              className="h-24 w-24 rounded-full border border-slate-100 object-contain p-3 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
            />
            <div className="flex items-center gap-1 text-sm font-bold text-slate-700 group-hover:text-brand-600">
              {b.name}
              <ChevronRight size={14} className="opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </Link>
        ))}
      </div>

      {data && <Pagination metadata={data.metadata} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />}
    </div>
  );
}
