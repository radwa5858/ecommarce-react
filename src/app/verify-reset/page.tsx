"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import AuthShell from "@/components/AuthShell";
import { Field, Btn } from "@/components/UI";
import { authApi, apiErrorMessage } from "@/lib/api";
import { verifyCodeSchema } from "@/lib/schemas";

type VerifyForm = { resetCode: string };

export default function VerifyResetPage() {
  const [apiError, setApiError] = useState("");
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VerifyForm>({ resolver: zodResolver(verifyCodeSchema) });

  const onSubmit = async (data: VerifyForm) => {
    setApiError("");
    try {
      await authApi.verifyResetCode(data.resetCode);
      toast.success("Code verified!");
      router.push("/reset-password");
    } catch (err) {
      setApiError(apiErrorMessage(err, "Invalid or expired reset code"));
    }
  };

  return (
    <AuthShell title="Verify reset code" subtitle="Enter the code we sent to your email">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {apiError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {apiError}
          </div>
        )}
        <Field
          label="Reset code"
          placeholder="e.g. 482105"
          inputMode="numeric"
          className="text-center text-lg tracking-[0.4em]"
          error={errors.resetCode?.message}
          {...register("resetCode")}
        />
        <Btn type="submit" loading={isSubmitting} className="w-full" size="lg">
          {!isSubmitting && <ShieldCheck size={16} />} Verify Code
        </Btn>
        <div className="flex items-center justify-between text-sm">
          <Link href="/forgot-password" className="flex items-center gap-1.5 font-medium text-slate-500 hover:text-brand-600">
            <ArrowLeft size={14} /> Resend code
          </Link>
          <Link href="/reset-password" className="font-semibold text-brand-600 hover:underline">
            Already verified?
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
