"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Paginated } from "@/lib/types";

interface Props {
  metadata: Paginated<unknown>["metadata"];
  onChange: (page: number) => void;
}

export default function Pagination({ metadata, onChange }: Props) {
  const { currentPage, numberOfPages } = metadata;
  if (numberOfPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(numberOfPages, start + 4);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="mt-10 flex items-center justify-center gap-2">
      <button
        onClick={() => onChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-brand-300 hover:text-brand-600 disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft size={18} />
      </button>
      {start > 1 && <span className="px-1 text-slate-400">…</span>}
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`h-10 min-w-10 rounded-xl px-2 text-sm font-bold transition-all ${
            p === currentPage
              ? "bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-lg shadow-brand-500/25"
              : "border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-600"
          }`}
        >
          {p}
        </button>
      ))}
      {end < numberOfPages && <span className="px-1 text-slate-400">…</span>}
      <button
        onClick={() => onChange(currentPage + 1)}
        disabled={currentPage >= numberOfPages}
        className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-brand-300 hover:text-brand-600 disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
