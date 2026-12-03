import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    name: z.string().min(3, "Name must be at least 3 characters").max(20, "Name max 20 characters"),
    email: z.string().min(1, "Email is required").email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/^[A-Z][a-zA-Z0-9]*$/, "Password must start with an uppercase letter, no special chars"),
    rePassword: z.string(),
    phone: z
      .string()
      .regex(/^01[0125][0-9]{8}$/, "Enter a valid Egyptian phone number (01xxxxxxxxx)"),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

export const forgotSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
});

export const verifyCodeSchema = z.object({
  resetCode: z.string().min(4, "Enter the code sent to your email").max(8, "Code is too long"),
});

export const resetPasswordSchema = z
  .object({
    email: z.string().min(1, "Email is required").email("Invalid email address"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .regex(/^[A-Z][a-zA-Z0-9]*$/, "Password must start with an uppercase letter, no special chars"),
    rePassword: z.string(),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

export const addressSchema = z.object({
  details: z.string().min(5, "Details must be at least 5 characters"),
  city: z.string().min(3, "City must be at least 3 characters"),
  phone: z.string().regex(/^01[0125][0-9]{8}$/, "Enter a valid Egyptian phone number"),
});
