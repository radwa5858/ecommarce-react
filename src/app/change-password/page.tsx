"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { KeyRound, Lock } from "lucide-react";
import Protected from "@/components/Protected";
import { Field, Btn } from "@/components/UI";
import { authApi, apiErrorMessage } from "@/lib/api";
import { changePasswordSchema } from "@/lib/schemas";
import { useAuth } from "@/context/AuthContext";

type ChangeForm = { currentPassword: string; password: string; rePassword: string };

function ChangePasswordForm() {
  const [apiError, setApiError] = useState("");
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangeForm>({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = async (data: ChangeForm) => {
    setApiError("");
    try {
      const res = await authApi.changePassword(data);
      login(res.data.token);
      toast.success("Password changed successfully! 🔐");
      reset();
    } catch (err) {
      setApiError(apiErrorMessage(err, "Failed to change password"));
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="animate-fade-up rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-brand-900/5">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <Lock size={22} />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Change Password</h1>
            <p className="text-sm text-slate-500">Make sure your account stays secure</p>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {apiError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {apiError}
            </div>
          )}
          <Field label="Current password" type="password" placeholder="••••••••" error={errors.currentPassword?.message} {...register("currentPassword")} />
          <Field label="New password" type="password" placeholder="Starts with uppercase, min 8 chars" error={errors.password?.message} {...register("password")} />
          <Field label="Confirm new password" type="password" placeholder="Repeat new password" error={errors.rePassword?.message} {...register("rePassword")} />
          <Btn type="submit" loading={isSubmitting} className="w-full" size="lg">
            {!isSubmitting && <KeyRound size={16} />} Change Password
          </Btn>
        </form>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <Protected>
      <ChangePasswordForm />
    </Protected>
  );
}
