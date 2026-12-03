"use client";

import { useEffect, useState } from "react";
import { MessageSquarePlus, Star } from "lucide-react";
import toast from "react-hot-toast";
import Rating from "./Rating";
import { Btn } from "./UI";
import { reviewsApi, apiErrorMessage } from "@/lib/api";
import type { Review } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function Reviews({ productId }: { productId: string }) {
  const { isLoggedIn } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    reviewsApi
      .list(productId)
      .then((res) => {
        const d = res.data;
        setReviews(Array.isArray(d) ? d : (d.data ?? []));
      })
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, [productId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 3) {
      toast.error("Review is too short");
      return;
    }
    setSubmitting(true);
    try {
      await reviewsApi.create(productId, text.trim(), rating);
      toast.success("Review posted! ⭐");
      setText("");
      setRating(5);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to post review"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-14">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
          Customer Reviews <span className="text-sm font-semibold text-slate-400">({reviews.length})</span>
        </h2>
        {isLoggedIn && !showForm && (
          <Btn variant="outline" size="sm" onClick={() => setShowForm(true)}>
            <MessageSquarePlus size={14} /> Write a Review
          </Btn>
        )}
      </div>

      {showForm && (
        <form onSubmit={submit} className="mb-6 animate-fade-up rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-1.5">
            <span className="mr-2 text-sm font-semibold text-slate-700">Your rating:</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                <Star size={20} className={n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Share your thoughts about this product..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
          <div className="mt-3 flex gap-2">
            <Btn type="submit" loading={submitting} size="sm">
              Post Review
            </Btn>
            <Btn type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </Btn>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="skeleton h-16 w-full" />
          <div className="skeleton h-16 w-full" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
          No reviews yet — be the first to share your thoughts!
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="animate-fade-up rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                    {(r.user?.name ?? "A").charAt(0).toUpperCase()}
                  </span>
                  <span className="text-sm font-bold text-slate-800">{r.user?.name ?? "Anonymous"}</span>
                </div>
                <Rating value={r.rating} />
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{r.review}</p>
              {r.createdAt && (
                <p className="mt-2 text-[11px] text-slate-400">
                  {new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
