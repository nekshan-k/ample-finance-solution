"use client";

import { useEffect, useState, type FormEvent } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { sendOTP, verifyOTP, type User } from "./useSession";

export function LoginModal({ open, onClose, onLogin }: { open: boolean; onClose: () => void; onLogin: (user: User) => void }) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState("");

  useEffect(() => {
    if (step !== "otp" || countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [step, countdown]);

  const reset = () => {
    setStep("phone");
    setOtp("");
    setCountdown(60);
    setError("");
  };

  const run = async (work: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : fallback);
    } finally {
      setBusy(false);
    }
  };

  const requestOtp = () => {
    if (!phone) return setError("Please enter your phone number");
    if (phone.length < 10) return setError("Please enter a valid phone number");
    void run(async () => {
      await sendOTP("+" + phone);
      setStep("otp");
      setCountdown(60);
    }, "Failed to send OTP");
  };

  const verify = () => {
    if (otp.length !== 4) return setError("Please enter the 4-digit OTP");
    void run(async () => {
      onLogin(await verifyOTP("+" + phone, otp));
      setPhone("");
      reset();
      onClose();
    }, "Invalid OTP");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step === "phone") requestOtp();
    else verify();
  };

  return (
    <Modal
      open={open}
      title={step === "phone" ? "Login" : "Verify OTP"}
      onClose={() => {
        setPhone("");
        reset();
        onClose();
      }}
    >
      <p className="mt-2 text-sm text-muted">
        {step === "phone" ? "Enter your phone number to receive an OTP" : `Enter the OTP sent to +${phone}`}
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        {step === "phone" ? (
          <div className="phone-field">
            <label htmlFor="login-phone" className="mb-2 block text-sm font-semibold">
              Phone Number
            </label>
            <PhoneInput
              country="in"
              value={phone}
              onChange={setPhone}
              enableSearch
              countryCodeEditable={false}
              placeholder="Enter phone number"
              inputProps={{ id: "login-phone", name: "phone", autoComplete: "tel" }}
            />
          </div>
        ) : (
          <div>
            <label htmlFor="login-otp" className="mb-2 block text-sm font-semibold">
              Enter OTP (Use 1234)
            </label>
            <input
              id="login-otp"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              spellCheck={false}
              maxLength={4}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="field text-center text-2xl font-bold tracking-[0.6em]"
            />
            {countdown > 0 ? (
              <p className="mt-2 text-sm text-muted">Resend OTP in {countdown}s</p>
            ) : (
              <button
                type="button"
                className="link mt-1 min-h-11 text-sm"
                onClick={() => {
                  setOtp("");
                  requestOtp();
                }}
              >
                Resend OTP
              </button>
            )}
          </div>
        )}
        <p role="alert" className="text-sm font-semibold text-accent empty:hidden">
          {error}
        </p>
        <Button type="submit" className="w-full" disabled={busy}>
          {step === "phone" ? (busy ? "Sending…" : "Send OTP") : busy ? "Verifying…" : "Verify OTP"}
        </Button>
        {step === "otp" && (
          <Button variant="secondary" className="w-full" onClick={reset}>
            Change Phone Number
          </Button>
        )}
      </form>
    </Modal>
  );
}
