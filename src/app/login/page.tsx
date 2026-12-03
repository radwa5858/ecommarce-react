"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Clock, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Star, Truck, Users } from "lucide-react";
import { authApi, apiErrorMessage } from "@/lib/api";
import { loginSchema } from "@/lib/schemas";
import { useAuth } from "@/context/AuthContext";
import { GoogleIcon, FacebookIcon } from "@/components/SocialIcons";

type LoginForm = { email: string; password: string };

const sideImage = "/images/slide-1.jpg";

const perks = [
  { icon: Truck, label: "Free Delivery" },
  { icon: ShieldCheck, label: "Secure Payment" },
  { icon: Clock, label: "24/7 Support" },
];

const inputClass =
  "w-full rounded-xl border bg-white py-3.5 pl-11 pr-4 text-[15px] text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

export default function LoginPage() {
  const [apiError, setApiError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    setApiError("");
    try {
      const res = await authApi.signin(data);
      login(res.data.token);
      toast.success("Welcome back! 🎉");
      router.push("/");
    } catch (err) {
      setApiError(apiErrorMessage(err, "Login failed"));
    }
  };

  const socialSoon = () => toast("Social sign-in is coming soon");

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
      <div className="hidden lg:block">
        <div className="relative aspect-[8/5] overflow-hidden rounded-2xl bg-white shadow-md">
          <Image src={sideImage} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" priority className="object-cover" />
        </div>
        <h2 className="mt-8 text-center text-3xl font-bold leading-snug text-slate-900">
          FreshCart - Your One-Stop Shop for Fresh Products
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-lg text-slate-600">
          Join thousands of happy customers who trust FreshCart for their daily grocery needs
        </p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-600">
          {perks.map((p) => (
            <li key={p.label} className="flex items-center gap-2">
              <p.icon size={16} className="text-brand-600" />
              {p.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto w-full max-w-[616px] rounded-2xl bg-white p-8 shadow-xl sm:p-12">
        <div className="text-center">
          <p className="text-3xl font-bold text-brand-600">
            Fresh<span className="text-slate-900">Cart</span>
          </p>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Welcome Back!</h1>
          <p className="mt-2 text-slate-600">Sign in to continue your fresh shopping experience</p>
        </div>

        <div className="mt-7 space-y-3">
          <button
            type="button"
            onClick={socialSoon}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-3.5 text-[15px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <GoogleIcon /> Continue with Google
          </button>
          <button
            type="button"
            onClick={socialSoon}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-3.5 text-[15px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <FacebookIcon /> Continue with Facebook
          </button>
        </div>

        <div className="my-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-xs uppercase text-slate-500">or continue with email</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {apiError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {apiError}
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-800">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                aria-invalid={!!errors.email}
                className={`${inputClass} ${errors.email ? "border-red-400" : "border-slate-200"}`}
                {...register("email")}
              />
            </div>
            {errors.email && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-semibold text-slate-800">
                Password
              </label>
              <Link href="/forgot-password" className="text-sm font-medium text-brand-600 hover:underline">
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={!!errors.password}
                className={`${inputClass} pr-12 ${errors.password ? "border-red-400" : "border-slate-200"}`}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.password.message}</p>}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
            <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-brand-600" />
            Keep me signed in
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 py-3.5 text-base font-bold text-white shadow-lg shadow-brand-700/25 transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting && <Loader2 size={18} className="animate-spin" />}
            Sign In
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-6 text-center">
          <p className="text-slate-700">
            New to FreshCart?{" "}
            <Link href="/register" className="font-semibold text-brand-600 hover:underline">
              Create an account
            </Link>
          </p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-500">
            <li className="flex items-center gap-1.5">
              <Lock size={13} /> SSL Secured
            </li>
            <li className="flex items-center gap-1.5">
              <Users size={13} /> 50K+ Users
            </li>
            <li className="flex items-center gap-1.5">
              <Star size={13} /> 4.9 Rating
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
