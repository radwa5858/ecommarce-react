"use client";

import { Star } from "lucide-react";

export default function Rating({ value, count }: { value: number; count?: number }) {
  const full = Math.round(value);
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={14}
            className={i < full ? "fill-amber-400 text-amber-400" : "text-slate-300"}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-slate-500">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-xs text-slate-400">({count})</span>}
    </div>
  );
}
