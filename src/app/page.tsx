"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { isApiError } from "@/services/api";
import { useAuth, useSendOtp, useVerifyLogin } from "@/features/auth/hooks";
import { normalizePhone, sendOtpSchema, verifyLoginSchema } from "@/features/auth/schemas";

type LoginStep = "phone" | "otp";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, accessToken, hasHydrated } = useAuth();
  const sendOtpMutation = useSendOtp();
  const verifyLoginMutation = useVerifyLogin();

  const [step, setStep] = useState<LoginStep>("phone");
  const [phone, setPhone] = useState("9021345678");
  const [otp, setOtp] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (hasHydrated && isAuthenticated && accessToken) {
      router.replace("/admin/dashboard");
    }
  }, [hasHydrated, isAuthenticated, accessToken, router]);

  const submitVerifyLogin = async (rawPhone: string, rawOtp: string) => {
    if (verifyLoginMutation.isPending) return;
    setError("");

    const parsed = verifyLoginSchema.safeParse({ phone: rawPhone, otp: rawOtp });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please enter a valid OTP.");
      return;
    }

    try {
      await verifyLoginMutation.mutateAsync({
        phone: parsed.data.phone,
        otp: parsed.data.otp,
      });

      router.push("/admin/dashboard");
    } catch (err) {
      if (isApiError(err)) {
        setError(err.message);
      } else {
        setError("Invalid or expired OTP. Please try again.");
      }
    }
  };

  const handleSendOtp = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    setError("");
    setStatusMessage("");

    const parsed = sendOtpSchema.safeParse({ phone });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please enter a valid phone number.");
      return;
    }

    const formattedPhone = parsed.data.phone;

    try {
      const response = await sendOtpMutation.mutateAsync({
        phone: formattedPhone,
        purpose: "login",
      });

      const receivedOtp = response.otp ? response.otp.replace(/\D/g, "").slice(0, 6) : "";
      setStatusMessage(response.message || `OTP sent successfully to ${formattedPhone}.`);
      setDevOtpHint(receivedOtp || null);
      setOtp(receivedOtp);
      setStep("otp");

      if (receivedOtp.length === 6) {
        await submitVerifyLogin(formattedPhone, receivedOtp);
      }
    } catch (err) {
      if (isApiError(err)) {
        setError(err.message);
      } else {
        setError("Failed to send OTP. Please try again.");
      }
    }
  };

  const handleVerifyLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await submitVerifyLogin(phone, otp);
  };

  const handleOtpChange = async (rawValue: string) => {
    const cleanOtp = rawValue.replace(/\D/g, "").slice(0, 6);
    setOtp(cleanOtp);

    if (cleanOtp.length === 6) {
      await submitVerifyLogin(phone, cleanOtp);
    }
  };

  const handleChangePhone = () => {
    setStep("phone");
    setOtp("");
    setError("");
    setStatusMessage("");
    setDevOtpHint(null);
  };

  const handlePhoneChange = (rawValue: string) => {
    let digits = rawValue.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.startsWith("0")) {
      digits = digits.slice(1);
    }
    setPhone(digits.slice(0, 10));
  };

  const isLoading = sendOtpMutation.isPending || verifyLoginMutation.isPending;

  return (
    <main className="min-h-screen flex items-center justify-center bg-white px-4 text-neutral-900">
      <Card padding="lg" className="w-full max-w-sm border-neutral-200/80">
        <div className="mb-6">
          <div className="w-9 h-9 rounded-lg bg-neutral-900 text-white flex items-center justify-center font-bold text-xs mb-4">
            LK
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
            {step === "phone" ? "Sign In" : "Verify OTP"}
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            {step === "phone"
              ? "Enter your 10-digit mobile number to receive a one-time password."
              : `Enter the verification code sent to ${normalizePhone(phone)}.`}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
            {error}
          </div>
        )}

        {statusMessage && !error && (
          <div className="mb-4 p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{statusMessage}</span>
          </div>
        )}

        {step === "phone" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label htmlFor="phone" className="block text-xs font-medium text-neutral-700 mb-1.5">
                Mobile number
              </label>
              <div className="flex items-center border border-neutral-300 rounded-lg bg-white overflow-hidden focus-within:border-neutral-900 focus-within:ring-1 focus-within:ring-neutral-900 transition-colors">
                <span className="px-3 py-2 text-xs font-semibold text-neutral-600 bg-neutral-50 border-r border-neutral-200 select-none">
                  +91
                </span>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={12}
                  value={phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="9304138016"
                  required
                  className="w-full px-3 py-2 text-sm bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-neutral-400 mt-1">
                +91 country code is automatically added in the request.
              </p>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              isLoading={sendOtpMutation.isPending}
              className="mt-2"
            >
              {sendOtpMutation.isPending ? "Sending OTP..." : "Send OTP"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyLogin} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="otp" className="block text-xs font-medium text-neutral-700">
                  One-Time Password (OTP)
                </label>
                <Button
                  variant="link"
                  onClick={handleChangePhone}
                  leftIcon={<ArrowLeft className="w-3 h-3" />}
                  className="text-[11px]"
                >
                  Change number
                </Button>
              </div>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => handleOtpChange(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  required
                  autoFocus
                  className="w-full pl-9 pr-3 py-2 text-sm tracking-widest font-mono bg-white border border-neutral-300 rounded-lg text-neutral-900 placeholder-neutral-400 placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition-colors"
                />
              </div>

              {devOtpHint && (
                <div className="mt-2 flex items-center justify-between px-2.5 py-1.5 rounded bg-neutral-50 border border-neutral-200 text-[11px] text-neutral-600">
                  <span>
                    Test OTP: <strong className="font-mono text-neutral-900">{devOtpHint}</strong>
                  </span>
                  <Button
                    variant="link"
                    onClick={() => handleOtpChange(devOtpHint)}
                    className="font-semibold text-neutral-900"
                  >
                    Fill & Verify
                  </Button>
                </div>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              isLoading={verifyLoginMutation.isPending}
            >
              {verifyLoginMutation.isPending ? "Verifying..." : "Verify & Sign In"}
            </Button>

            <div className="text-center pt-1">
              <Button variant="link" disabled={isLoading} onClick={() => handleSendOtp()}>
                {sendOtpMutation.isPending ? "Resending OTP..." : "Resend OTP"}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </main>
  );
}
