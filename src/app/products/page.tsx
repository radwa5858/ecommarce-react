"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, PackageX, SlidersHorizontal } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import { GridSkeleton, PageLoader } from "@/components/Loader";
import { productsApi } from "@/lib/api";
import type { Product } from "@/lib/types";

const PER_PAGE = 20;

const sorts = [
  { value: "", label: "Featured" },
  { value: "price", label: "Price: Low → High" },
  { value: "-price", label: "Price: High → Low" },
  { value: "-ratingsAverage", label: "Top Rated" },
  { value: "-sold", label: "Best Selling" },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchQ = searchParams.get("search") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));

  const [all, setAll] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState(searchQ);
  const [sort, setSort] = useState("");

  useEffect(() => setInput(searchQ), [searchQ]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // The API's search param is unreliable, so the full catalog is
        // fetched once and searched/filtered client-side.
        const pages: Product[] = [];
        let current = 1;
        for (;;) {
          const res = await productsApi.list({ page: current, limit: 100 });
          if (!alive) return;
          pages.push(...res.data.data);
          if (current >= res.data.metadata.numberOfPages) break;
          current++;
        }
        setAll(pages);
      } catch {
        if (alive) setAll([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    let list = q
      ? all.filter(
          (p) =>
            p.title?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.brand?.name?.toLowerCase().includes(q) ||
            p.category?.name?.toLowerCase().includes(q)
        )
      : [...all];
    if (sort === "price") list.sort((a, b) => (a.priceAfterDiscount ?? a.price) - (b.priceAfterDiscount ?? b.price));
    else if (sort === "-price") list.sort((a, b) => (b.priceAfterDiscount ?? b.price) - (a.priceAfterDiscount ?? a.price));
    else if (sort === "-ratingsAverage") list.sort((a, b) => (b.ratingsAverage ?? 0) - (a.ratingsAverage ?? 0));
    else if (sort === "-sold") list.sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0));
    return list;
  }, [all, searchQ, sort]);

  const numberOfPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, numberOfPages);
  const pageItems = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const updateQuery = (params: { search?: string; page?: number }) => {
    const sp = new URLSearchParams(searchParams.toString());
    if (params.search !== undefined) {
      if (params.search) sp.set("search", params.search);
      else sp.delete("search");
      sp.delete("page");
    }
    if (params.page !== undefined) sp.set("page", String(params.page));
    router.push(`/products?${sp.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">All Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            {loading ? "Loading catalog..." : `${filtered.length} product${filtered.length === 1 ? "" : "s"} found`}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                updateQuery({ search: e.target.value.trim() });
              }}
              placeholder="Search products..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div className="relative">
            <SlidersHorizontal size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-8 text-sm font-medium text-slate-700 outline-none transition-all focus:border-brand-400 focus:ring-4 focus:ring-brand-100 sm:w-48"
            >
              {sorts.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <GridSkeleton count={10} />
      ) : pageItems.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {pageItems.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
          <Pagination
            metadata={{ currentPage: safePage, numberOfPages, limit: PER_PAGE }}
            onChange={(p) => {
              updateQuery({ page: p });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-24 text-center">
          <PackageX size={48} className="text-slate-300" />
          <p className="mt-4 font-bold text-slate-700">No products found</p>
          <p className="mt-1 text-sm text-slate-500">Try a different search term</p>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ProductsContent />
    </Suspense>
  );
}
