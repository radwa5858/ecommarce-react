import { Truck, ShieldCheck, RotateCcw, Headphones } from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Free Shipping",
    text: "On orders over 500 EGP",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    text: "100% secure transactions",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    text: "14-day return policy",
    color: "bg-orange-50 text-orange-500",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    text: "Dedicated support team",
    color: "bg-purple-50 text-purple-600",
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <div
            key={f.title}
            className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
          >
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${f.color}`}>
              <f.icon size={20} />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-800">{f.title}</h3>
              <p className="text-xs text-slate-500">{f.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}