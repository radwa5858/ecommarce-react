"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { KeyRound } from "lucide-react";
import AuthShell from "@/components/AuthShell";
import { Field, Btn } from "@/components/UI";
import { authApi, apiErrorMessage } from "@/lib/api";
import { resetPasswordSchema } from "@/lib/schemas";
import { useAuth } from "@/context/AuthContext";

type ResetForm = { email: string; newPassword: string; confirmPassword: string };

export default function ResetPasswordPage() {
  const [apiError, setApiError] = useState("");
  const { login } = useAuth();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({ resolver: zodResolver(resetPasswordSchema) });

  useEffect(() => {
    const email = sessionStorage.getItem("resetEmail");
    if (email) setValue("email", email);
  }, [setValue]);

  const onSubmit = async ({ email, newPassword }: ResetForm) => {
    setApiError("");
    try {
      const res = await authApi.resetPassword({ email, newPassword });
      sessionStorage.removeItem("resetEmail");
      login(res.data.token);
      toast.success("Password reset successfully! 🎉");
      router.push("/");
    } catch (err) {
      setApiError(apiErrorMessage(err, "Failed to reset password"));
    }
  };

  return (
    <AuthShell title="Set new password" subtitle="Choose a strong new password for your account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {apiError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {apiError}
          </div>
        )}
        <Field label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <Field
          label="New password"
          type="password"
          placeholder="Starts with uppercase, min 8 chars"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <Field label="Confirm password" type="password" placeholder="Repeat new password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        <Btn type="submit" loading={isSubmitting} className="w-full" size="lg">
          {!isSubmitting && <KeyRound size={16} />} Reset Password
        </Btn>
      </form>
    </AuthShell>
  );
}
