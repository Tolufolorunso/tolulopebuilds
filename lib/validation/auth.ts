import { z } from "zod";

export const MAX_AUTH_BODY_BYTES = 4 * 1024;

export const loginSchema = z.object({
  email: z
    .string({ error: "Please enter your email address." })
    .trim()
    .max(254, "Please enter a valid email address.")
    .email("Please enter a valid email address.")
    .transform((value) => value.toLowerCase()),
  password: z
    .string({ error: "Please enter your password." })
    .min(1, "Please enter your password.")
    .max(200, "Password is too long."),
});

export const requestPasswordResetSchema = z.object({
  email: z
    .string({ error: "Please enter your email address." })
    .trim()
    .max(254, "Please enter a valid email address.")
    .email("Please enter a valid email address.")
    .transform((value) => value.toLowerCase()),
});

export const resetPasswordSchema = z.object({
  token: z
    .string({ error: "Reset token is required." })
    .trim()
    .min(1, "Reset token is required.")
    .max(512, "Invalid reset token."),
  newPassword: z
    .string({ error: "Please enter a new password." })
    .min(8, "Password must be at least 8 characters.")
    .max(200, "Password is too long."),
});
