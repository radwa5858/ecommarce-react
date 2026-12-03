"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Loader2, ShieldCheck, Star, Truck, UserPlus } from "lucide-react";
import { authApi, apiErrorMessage } from "@/lib/api";
import { registerSchema } from "@/lib/schemas";
import { useAuth } from "@/context/AuthContext";
import { GoogleIcon, FacebookIcon } from "@/components/SocialIcons";

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
};

const benefits = [
  { icon: Star, title: "Premium Quality", text: "Premium quality products sourced from trusted suppliers." },
  { icon: Truck, title: "Fast Delivery", text: "Same-day delivery available in most areas" },
  { icon: ShieldCheck, title: "Secure Shopping", text: "Your data and payments are completely secure" },
];

const strengthLevels = [
  { label: "Weak", bar: "bg-red-500" },
  { label: "Fair", bar: "bg-orange-500" },
  { label: "Good", bar: "bg-yellow-500" },
  { label: "Strong", bar: "bg-brand-600" },
];

const inputClass =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

const socialClass =
  "flex items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white py-2.5 text-[15px] font-medium text-slate-700 transition-colors hover:bg-slate-50";

function getStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

function FormRow({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[15px] font-medium text-slate-800">
        {label}
        <span className="text-slate-400">*</span>
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>}
    </div>
  );
}

export default function RegisterPage() {
  const [apiError, setApiError] = useState("");
  const [agree, setAgree] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const passwordValue = watch("password") ?? "";
  const score = getStrength(passwordValue);
  const level = strengthLevels[Math.max(score - 1, 0)];
  const barWidth = passwordValue ? Math.max(score, 1) * 25 : 0;

  const onSubmit = async (data: RegisterForm) => {
    setApiError("");
    if (!agree) {
      setApiError("Please agree to the Terms of Service and Privacy Policy");
      return;
    }
    try {
      const res = await authApi.signup(data);
      localStorage.setItem("phone", data.phone);
      login(res.data.token);
      toast.success("Account created successfully! 🎉");
      router.push("/");
    } catch (err) {
      setApiError(apiErrorMessage(err, "Registration failed"));
    }
  };

  const socialSoon = () => toast("Social sign-up is coming soon");

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
      <div className="hidden lg:block">
        <h2 className="text-4xl font-bold text-slate-800">
          Welcome to <span className="text-brand-600">FreshCart</span>
        </h2>
        <p className="mt-3 text-xl leading-relaxed text-slate-700">
          Join thousands of happy customers who enjoy fresh groceries delivered right to their doorstep.
        </p>

        <ul className="mt-8 space-y-6">
          {benefits.map((b) => (
            <li key={b.title} className="flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-600">
                <b.icon size={20} />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-slate-800">{b.title}</h3>
                <p className="text-slate-600">{b.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <figure className="mt-8 rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <figcaption className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">
              SJ
            </span>
            <div>
              <p className="font-medium text-slate-800">Sarah Johnson</p>
              <div className="mt-1 flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={16} className="fill-yellow-400 text-yellow-400" />
                ))}
              </div>
            </div>
          </figcaption>
          <blockquote className="mt-4 italic leading-relaxed text-slate-600">
            &quot;FreshCart has transformed my shopping experience. The quality of the products is outstanding, and the
            delivery is always on time. Highly recommend!&quot;
          </blockquote>
        </figure>
      </div>

      <div className="mx-auto w-full max-w-[600px] rounded-2xl bg-white p-8 shadow-xl sm:p-10">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-800">Create Your Account</h1>
          <p className="mt-2 text-slate-600">Start your fresh journey with us today</p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <button type="button" onClick={socialSoon} className={socialClass}>
            <GoogleIcon /> Google
          </button>
          <button type="button" onClick={socialSoon} className={socialClass}>
            <FacebookIcon /> Facebook
          </button>
        </div>

        <div className="my-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-sm text-slate-600">or</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {apiError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {apiError}
            </div>
          )}

          <FormRow label="Name" htmlFor="name" error={errors.name?.message}>
            <input
              id="name"
              autoComplete="name"
              placeholder="Ali"
              aria-invalid={!!errors.name}
              className={`${inputClass} ${errors.name ? "border-red-400" : "border-slate-200"}`}
              {...register("name")}
            />
          </FormRow>

          <FormRow label="Email" htmlFor="email" error={errors.email?.message}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="ali@example.com"
              aria-invalid={!!errors.email}
              className={`${inputClass} ${errors.email ? "border-red-400" : "border-slate-200"}`}
              {...register("email")}
            />
          </FormRow>

          <div>
            <FormRow label="Password" htmlFor="password" error={errors.password?.message}>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="create a strong password"
                aria-invalid={!!errors.password}
                className={`${inputClass} ${errors.password ? "border-red-400" : "border-slate-200"}`}
                {...register("password")}
              />
            </FormRow>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${level.bar}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <span className="text-sm text-slate-600">{level.label}</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Starts with an uppercase letter, at least 8 characters with numbers and symbols
            </p>
          </div>

          <FormRow label="Confirm Password" htmlFor="rePassword" error={errors.rePassword?.message}>
            <input
              id="rePassword"
              type="password"
              autoComplete="new-password"
              placeholder="confirm your password"
              aria-invalid={!!errors.rePassword}
              className={`${inputClass} ${errors.rePassword ? "border-red-400" : "border-slate-200"}`}
              {...register("rePassword")}
            />
          </FormRow>

          <FormRow label="Phone Number" htmlFor="phone" error={errors.phone?.message}>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="01xxxxxxxxx"
              aria-invalid={!!errors.phone}
              className={`${inputClass} ${errors.phone ? "border-red-400" : "border-slate-200"}`}
              {...register("phone")}
            />
          </FormRow>

          <label className="flex cursor-pointer items-center gap-3 text-[15px] text-slate-700">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-brand-600"
            />
            <span>
              I agree to the <span className="text-brand-600">Terms of Service</span> and{" "}
              <span className="text-brand-600">Privacy Policy</span> <span className="text-slate-400">*</span>
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
            Create My Account
          </button>
        </form>

        <p className="mt-6 border-t border-slate-100 pt-6 text-center text-slate-700">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-brand-600 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}