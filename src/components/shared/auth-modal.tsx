"use client";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  UserPlus,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

import {
  AuthModalMode,
  useStore,
} from "@/components/providers/store-provider";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { cn, getErrorMessage, normalizeBdPhoneInput } from "@/lib/utils";
import {
  forgotPasswordRequest,
  loginRequest,
  registerRequest,
  resendLoginOtpRequest,
  resendVerificationRequest,
  resetPasswordRequest,
  verifyEmailRequest,
  verifyLoginOtpRequest,
} from "@/services/auth.service";

const META: Record<AuthModalMode, { title: string; description: string }> = {
  LOGIN: {
    title: "Sign in to OZYIN",
    description: "Sign in with your email address or mobile number.",
  },
  LOGIN_OTP: {
    title: "Verify your sign-in",
    description: "Enter the 6-digit OTP code we sent to confirm your login.",
  },
  REGISTER: {
    title: "Create your OZYIN account",
    description: "Join OZYIN for faster checkout, order tracking, and live support.",
  },
  VERIFY_EMAIL: {
    title: "Verify your email",
    description: "Enter the 6-digit code sent to your inbox to activate your account.",
  },
  FORGOT_PASSWORD: {
    title: "Reset your password",
    description: "We will send a 6-digit verification code to your registered email.",
  },
  RESET_PASSWORD: {
    title: "Set a new password",
    description: "Enter the 6-digit reset code from your email and choose a new password.",
  },
};

export function AuthModal() {
  const {
    authModalMode,
    authModalEmail,
    authModalChallengeId,
    authModalOtpDestination,
    authModalOtpChannel,
    openAuthModal,
    closeAuthModal,
    handlePostLoginSync,
  } = useStore();
  const toast = useToast();

  const [email, setEmail] = useState<string | null>(null);
  const [loginIdentifier, setLoginIdentifier] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const resolvedEmail = email ?? authModalEmail;
  const resolvedIdentifier = loginIdentifier ?? authModalEmail;

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(
      () => setCooldown((c) => Math.max(0, c - 1)),
      1000,
    );
    return () => window.clearInterval(id);
  }, [cooldown]);

  if (!authModalMode) return null;

  const meta = META[authModalMode];

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = resolvedIdentifier.trim();
    const identifier = cleaned.includes("@")
      ? cleaned.toLowerCase()
      : normalizeBdPhoneInput(cleaned);
    setLoading(true);
    try {
      const challenge = await loginRequest({ identifier, password });
      setPassword("");
      setOtp("");
      setCooldown(challenge.resendAvailableInSeconds || 60);
      toast.info(
        "Verification Code Sent",
        `Enter the 6-digit code sent to ${challenge.destination}.`,
      );
      openAuthModal("LOGIN_OTP", {
        challengeId: challenge.challengeId,
        destination: challenge.destination,
        channel: challenge.channel,
      });
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error("Sign in failed", msg);
      if (msg.toLowerCase().includes("verify") && cleaned.includes("@")) {
        openAuthModal("VERIFY_EMAIL", { email: cleaned.toLowerCase() });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!authModalChallengeId) return;
    setLoading(true);
    try {
      await verifyLoginOtpRequest({
        challengeId: authModalChallengeId,
        otp: otp.trim(),
      });
      await handlePostLoginSync();
      setOtp("");
      setPassword("");
      toast.success("Welcome back!");
      closeAuthModal();
    } catch (err) {
      toast.error("OTP verification failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendLoginOtp = async () => {
    if (!authModalChallengeId || cooldown > 0) return;
    setLoading(true);
    try {
      const next = await resendLoginOtpRequest(authModalChallengeId);
      setCooldown(next.resendAvailableInSeconds || 60);
      openAuthModal("LOGIN_OTP", {
        challengeId: next.challengeId,
        destination: next.destination,
        channel: next.channel,
      });
      toast.info("Code Resent", `A new 6-digit code was sent to ${next.destination}.`);
    } catch (err) {
      toast.error("Could not resend code", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    const normalizedPhone = normalizeBdPhoneInput(phone.trim());
    if (!normalizedPhone) {
      toast.error("Mobile number required", "Enter a valid BD mobile number (01XXXXXXXXX).");
      return;
    }
    setLoading(true);
    try {
      const res = await registerRequest({
        name: name.trim(),
        email: resolvedEmail.trim(),
        phone: normalizedPhone,
        password,
      });
      setPassword("");
      setOtp("");
      toast.success(
        "Account Created",
        "Check your email for the 6-digit verification code.",
      );
      openAuthModal("VERIFY_EMAIL", {
        email: res.user.email,
        challengeId: res.verification.challengeId,
      });
    } catch (err) {
      toast.error("Registration failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyEmailRequest({
        ...(authModalChallengeId ? { challengeId: authModalChallengeId } : {}),
        ...(resolvedEmail.trim() ? { email: resolvedEmail.trim() } : {}),
        otp: otp.trim(),
      });
      setOtp("");
      toast.success("Email Verified!", "You can now sign in with your password.");
      openAuthModal("LOGIN", { email: resolvedEmail.trim() });
    } catch (err) {
      toast.error("Verification failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!resolvedEmail.trim() || cooldown > 0) return;
    setLoading(true);
    try {
      const msg = await resendVerificationRequest(resolvedEmail.trim());
      openAuthModal("VERIFY_EMAIL", { email: resolvedEmail.trim(), challengeId: "" });
      setCooldown(60);
      toast.info("Verification code sent", msg);
    } catch (err) {
      toast.error("Resend failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const msg = await forgotPasswordRequest(resolvedEmail.trim());
      setOtp("");
      toast.success("Reset Code Sent", msg);
      openAuthModal("RESET_PASSWORD", { email: resolvedEmail.trim() });
    } catch (err) {
      toast.error("Request failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const msg = await resetPasswordRequest({
        email: resolvedEmail.trim(),
        otp: otp.trim(),
        newPassword: password,
      });
      setOtp("");
      setPassword("");
      toast.success("Password Updated", msg);
      openAuthModal("LOGIN", { email: resolvedEmail.trim() });
    } catch (err) {
      toast.error("Reset failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={Boolean(authModalMode)}
      onClose={closeAuthModal}
      title={meta.title}
      description={meta.description}
      className="max-w-md"
    >
      {/* Top Mode Switcher Tabs for Sign In / Create Account */}
      {(authModalMode === "LOGIN" || authModalMode === "REGISTER") && (
        <div className="mb-5 grid grid-cols-2 rounded-xl border border-border bg-surface-subtle p-1">
          <button
            type="button"
            onClick={() => openAuthModal("LOGIN")}
            className={cn(
              "rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer",
              authModalMode === "LOGIN"
                ? "bg-surface text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => openAuthModal("REGISTER")}
            className={cn(
              "rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer",
              authModalMode === "REGISTER"
                ? "bg-surface text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Create Account
          </button>
        </div>
      )}

      {authModalMode === "LOGIN" && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="modal-login-identifier">
              Email or Mobile Number
            </Label>
            <Input
              id="modal-login-identifier"
              type="text"
              required
              autoComplete="username"
              placeholder="you@example.com or 017XXXXXXXX"
              value={resolvedIdentifier}
              onChange={(e) => setLoginIdentifier(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="modal-login-pass">Password</Label>
              <button
                type="button"
                onClick={() =>
                  openAuthModal("FORGOT_PASSWORD", {
                    email: resolvedIdentifier.includes("@")
                      ? resolvedIdentifier.trim()
                      : "",
                  })
                }
                className="text-xs font-semibold text-brand hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Input
                id="modal-login-pass"
                type={showPass ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute top-2.5 right-3 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full h-10" disabled={loading}>
            <Lock className="h-4 w-4" />
            {loading ? "Sending OTP..." : "Continue with OTP"}
          </Button>
        </form>
      )}

      {authModalMode === "LOGIN_OTP" && (
        <form onSubmit={handleVerifyLoginOtp} className="space-y-4">
          <div className="rounded-xl border border-border bg-surface-subtle p-3 text-xs text-muted-foreground">
            6-digit code sent via{" "}
            <strong className="text-foreground">
              {authModalOtpChannel === "SMS" ? "SMS" : "Email"}
            </strong>{" "}
            to{" "}
            <strong className="font-mono text-foreground">
              {authModalOtpDestination || "your registered contact"}
            </strong>
            .
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-login-otp">6-Digit Sign-In Code</Label>
            <Input
              id="modal-login-otp"
              required
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="text-center font-mono text-lg tracking-[0.35em]"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-10"
            disabled={loading || otp.length !== 6}
          >
            <KeyRound className="h-4 w-4" />
            {loading ? "Verifying..." : "Verify & Sign In"}
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs">
            <button
              type="button"
              onClick={() => openAuthModal("LOGIN")}
              className="inline-flex items-center gap-1 font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={() => void handleResendLoginOtp()}
              className="inline-flex items-center gap-1 font-semibold text-brand disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Code"}
            </button>
          </div>
        </form>
      )}

      {authModalMode === "REGISTER" && (
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="modal-reg-name">Full Name</Label>
            <Input
              id="modal-reg-name"
              required
              minLength={2}
              placeholder="Tariqul Islam"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-reg-email">Email Address</Label>
            <Input
              id="modal-reg-email"
              type="email"
              required
              placeholder="you@example.com"
              value={resolvedEmail}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-reg-phone">Mobile Number *</Label>
            <Input
              id="modal-reg-phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="017XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-reg-pass">Password (min 8 chars)</Label>
            <div className="relative">
              <Input
                id="modal-reg-pass"
                type={showPass ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute top-2.5 right-3 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full h-10" disabled={loading}>
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating account..." : "Create Account & Verify"}
          </Button>
        </form>
      )}

      {authModalMode === "VERIFY_EMAIL" && (
        <form onSubmit={handleVerifyEmail} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="modal-ve-email">Email Address</Label>
            <Input
              id="modal-ve-email"
              type="email"
              required
              value={resolvedEmail}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-ve-otp">6-Digit Verification Code</Label>
            <Input
              id="modal-ve-otp"
              required
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="text-center font-mono text-lg tracking-[0.35em]"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-10"
            disabled={loading || otp.length !== 6}
          >
            <KeyRound className="h-4 w-4" />
            {loading ? "Verifying..." : "Verify & Activate"}
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs">
            <button
              type="button"
              onClick={() => openAuthModal("LOGIN")}
              className="inline-flex items-center gap-1 font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </button>
            <button
              type="button"
              disabled={!resolvedEmail.trim() || cooldown > 0 || loading}
              onClick={() => void handleResendVerification()}
              className="inline-flex items-center gap-1 font-semibold text-brand disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Code"}
            </button>
          </div>
        </form>
      )}

      {authModalMode === "FORGOT_PASSWORD" && (
        <form onSubmit={handleForgotPassword} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="modal-fp-email">Registered Email Address</Label>
            <Input
              id="modal-fp-email"
              type="email"
              required
              placeholder="you@example.com"
              value={resolvedEmail}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full h-10" disabled={loading}>
            <Mail className="h-4 w-4" />
            {loading ? "Sending code..." : "Send Reset Code"}
          </Button>

          <button
            type="button"
            onClick={() => openAuthModal("LOGIN")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </button>
        </form>
      )}

      {authModalMode === "RESET_PASSWORD" && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="modal-rp-email">Email Address</Label>
            <Input
              id="modal-rp-email"
              type="email"
              required
              value={resolvedEmail}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-rp-otp">6-Digit Reset Code</Label>
            <Input
              id="modal-rp-otp"
              required
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="text-center font-mono text-lg tracking-[0.35em]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-rp-pass">New Password (min 8 chars)</Label>
            <Input
              id="modal-rp-pass"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            className="w-full h-10"
            disabled={loading || otp.length !== 6}
          >
            <KeyRound className="h-4 w-4" />
            {loading ? "Updating..." : "Update Password"}
          </Button>

          <button
            type="button"
            onClick={() => openAuthModal("FORGOT_PASSWORD")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Resend Reset Code
          </button>
        </form>
      )}
    </Dialog>
  );
}
