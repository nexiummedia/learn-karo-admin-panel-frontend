import { z } from "zod";

/**
 * Formats an Indian mobile number in E.164 `+91` format (e.g. `+919304138016`).
 * Accepts 10-digit numbers (`9304138016`), 11-digit `0`-prefixed numbers, or `91`-prefixed 12-digit numbers.
 */
export const normalizePhone = (raw: string): string => {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+${digits}`;
  }
  return raw.trim();
};

export const sendOtpSchema = z.object({
  phone: z
    .string()
    .transform(normalizePhone)
    .refine((val) => /^\+91\d{10}$/.test(val), {
      message: "Enter a valid 10-digit mobile number (e.g. 9304138016).",
    }),
});

export const verifyLoginSchema = z.object({
  phone: z
    .string()
    .transform(normalizePhone)
    .refine((val) => /^\+91\d{10}$/.test(val), {
      message: "Invalid mobile number.",
    }),
  otp: z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, "Enter the OTP code sent to your mobile (4–8 digits)."),
});

export type SendOtpFormInput = z.infer<typeof sendOtpSchema>;
export type VerifyLoginFormInput = z.infer<typeof verifyLoginSchema>;
