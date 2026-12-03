"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Tag, PackageX } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { PageLoader } from "@/components/Loader";
import { brandsApi, productsApi } from "@/lib/api";
import type { Brand, Product } from "@/lib/types";

export default function BrandDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [brand, setBrand] = useState<Brand | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    (async () => {
      try {
        const [brandRes, prodsRes] = await Promise.all([
          brandsApi.byId(id),
          productsApi.list({ limit: 100 }),
        ]);
        if (!alive) return;
        setBrand(brandRes.data.data);
        setProducts(prodsRes.data.data.filter((p) => p.brand?._id === id));
      } catch {
        if (alive) {
          setBrand(null);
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
      <Link href="/brands" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-brand-600">
        <ArrowLeft size={15} /> All brands
      </Link>

      <div className="mb-8 flex flex-col items-center gap-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:flex-row sm:p-8">
        {brand?.image && (
          <img src={brand.image} alt={brand.name} className="h-32 w-32 shrink-0 rounded-full border border-slate-100 object-contain p-4 shadow-md" />
        )}
        <div className="text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
            <Tag size={12} /> Brand
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{brand?.name ?? "Brand"}</h1>
          <p className="mt-1 text-sm text-slate-500">{products.length} product{products.length === 1 ? "" : "s"} from this brand</p>
        </div>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-200 bg-white py-20 text-center">
          <PackageX size={44} className="text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">No products for this brand yet</p>
        </div>
      )}
    </div>
  );
}
