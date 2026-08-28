"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Mic, Mail, Lock, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

export default function LoginPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("demo@sinhalaminutes.lk");
  const [password, setPassword] = useState("password123");
  const [name, setName] = useState("කසුන් පෙරේරා");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError(t("ලොග් වීම අසාර්ථක විය. කරුණාකර නැවත උත්සාහ කරන්න.", "Sign in failed. Please check your credentials."));
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden text-on-surface">
      {/* Ambient background decoration */}
      <div className="absolute top-[-10%] left-[-5%] w-[40vw] h-[40vw] rounded-full bg-surface-container-high/40 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[30vw] h-[30vw] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

      {/* Language Toggle in Top Right */}
      <div className="absolute top-4 right-4 z-20">
        <div className="bg-surface-container border border-outline-variant/60 p-1 rounded-lg flex items-center text-xs">
          <button
            type="button"
            onClick={() => setLanguage("si")}
            className={`px-3 py-1 rounded font-medium transition-all ${
              language === "si" ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"
            }`}
          >
            සිංහල
          </button>
          <button
            type="button"
            onClick={() => setLanguage("en")}
            className={`px-3 py-1 rounded font-medium transition-all ${
              language === "en" ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* Main Authentication Card */}
      <main className="w-full max-w-[440px] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-ambient p-6 md:p-8 flex flex-col relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center mb-6 gap-3">
          <div className="w-12 h-12 bg-primary-container rounded-xl flex items-center justify-center shadow-sm">
            <Mic className="w-7 h-7 text-on-primary-container" />
          </div>
          <h1 className="font-headline-md text-2xl md:text-3xl font-bold text-primary tracking-tight">
            SinhalaMinutes
          </h1>
          <p className="text-xs text-on-surface-variant text-center">
            {t(
              "සිංහල රැස්වීම් පටිගත කිරීම, පෙළ බවට හැරවීම සහ AI සාරාංශකරණය",
              "Sinhala meeting recording, transcription & AI summarization"
            )}
          </p>
        </div>

        {/* Auth Mode Toggle */}
        <div className="bg-surface-container-low p-1 rounded-lg flex mb-6">
          <button
            type="button"
            onClick={() => setIsSignUp(false)}
            className={`flex-1 py-2 px-3 rounded-md font-medium text-xs transition-all text-center ${
              !isSignUp
                ? "bg-surface-container-lowest text-primary shadow-sm font-bold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <div className="flex flex-col items-center">
              <span>{t("ලොගින් වන්න", "Sign In")}</span>
              <span className="opacity-60 text-[10px]">{!isSignUp ? "Login" : "ලොග් වන්න"}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsSignUp(true)}
            className={`flex-1 py-2 px-3 rounded-md font-medium text-xs transition-all text-center ${
              isSignUp
                ? "bg-surface-container-lowest text-primary shadow-sm font-bold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <div className="flex flex-col items-center">
              <span>{t("ලියාපදිංචි වන්න", "Sign Up")}</span>
              <span className="opacity-60 text-[10px]">{isSignUp ? "Register" : "නව ගිණුමක්"}</span>
            </div>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error-container/40 border border-error/30 text-error rounded-lg text-xs font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignUp && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-on-surface-variant">
                {t("ඔබගේ නම", "Full Name")}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="කසුන් පෙරේරා"
                required
                className="w-full h-10 px-3 rounded-lg bg-surface-bright border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary text-sm text-on-surface outline-none placeholder:text-on-surface-variant/40"
              />
            </div>
          )}

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-on-surface-variant">
              {t("විද්‍යුත් තැපෑල", "Email Address")}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-bright border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary text-sm text-on-surface outline-none placeholder:text-on-surface-variant/40"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-on-surface-variant">
                {t("මුරපදය", "Password")}
              </label>
              {!isSignUp && (
                <span className="text-[11px] text-primary hover:underline cursor-pointer">
                  {t("අමතක වුණාද?", "Forgot?")}
                </span>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-bright border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary text-sm text-on-surface outline-none placeholder:text-on-surface-variant/40"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-primary hover:bg-primary-container text-on-primary font-semibold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60 active:scale-[0.99]"
          >
            {loading ? (
              <span className="text-xs">{t("සත්‍යාපනය වෙමින්...", "Signing in...")}</span>
            ) : (
              <>
                <span className="text-sm">
                  {isSignUp ? t("ගිණුම සාදන්න", "Create Account") : t("ඇතුළු වන්න", "Sign In")}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-outline-variant" />
          </div>
          <span className="relative bg-surface-container-lowest px-3 text-[11px] text-on-surface-variant uppercase tracking-wider">
            {t("හෝ", "Or continue with")}
          </span>
        </div>

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full h-10 border border-outline-variant hover:bg-surface-container-low rounded-lg flex items-center justify-center gap-2 text-xs font-semibold text-on-surface transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.19 0 10.04 0 12s.45 3.81 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span>{t("Google සමඟ ඇතුළු වන්න", "Sign in with Google")}</span>
        </button>

        {/* Demo Quick login hint */}
        <div className="mt-6 p-2.5 bg-surface-container-low rounded-lg border border-outline-variant/50 text-[11px] text-on-surface-variant flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-primary flex-shrink-0" />
          <span>
            {t(
              "ක්ෂණික පරික්ෂාව සඳහා පෙරනිමි Demo ගිණුම සූදානම් කර ඇත.",
              "Pre-filled with demo credentials for instant testing."
            )}
          </span>
        </div>
      </main>
    </div>
  );
}
