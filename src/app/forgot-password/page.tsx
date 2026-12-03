"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { MailSearch, ArrowLeft } from "lucide-react";
import AuthShell from "@/components/AuthShell";
import { Field, Btn } from "@/components/UI";
import { authApi, apiErrorMessage } from "@/lib/api";
import { forgotSchema } from "@/lib/schemas";

type ForgotForm = { email: string };

export default function ForgotPasswordPage() {
  const [apiError, setApiError] = useState("");
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotForm>({ resolver: zodResolver(forgotSchema) });

  const onSubmit = async (data: ForgotForm) => {
    setApiError("");
    try {
      await authApi.forgotPasswords(data.email);
      sessionStorage.setItem("resetEmail", data.email);
      toast.success("Reset code sent to your email");
      router.push("/verify-reset");
    } catch (err) {
      setApiError(apiErrorMessage(err, "Failed to send reset code"));
    }
  };

  return (
    <AuthShell title="Forgot password?" subtitle="Enter your email and we'll send you a reset code">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {apiError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {apiError}
          </div>
        )}
        <Field label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <Btn type="submit" loading={isSubmitting} className="w-full" size="lg">
          {!isSubmitting && <MailSearch size={16} />} Send Reset Code
        </Btn>
        <Link href="/login" className="flex items-center justify-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-600">
          <ArrowLeft size={14} /> Back to login
        </Link>
      </form>
    </AuthShell>
  );
}
