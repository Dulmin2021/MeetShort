"use client";

import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useLanguage } from "@/components/providers/LanguageContext";
import {
  Settings as SettingsIcon,
  Shield,
  Languages,
  Trash2,
  Save,
  Check,
  User,
  LogOut,
  Cpu,
  Sparkles,
  Database,
  Cloud,
} from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const { language, setLanguage, t } = useLanguage();

  const [retentionDays, setRetentionDays] = useState(30);
  const [userName, setUserName] = useState(session?.user?.name || "කසුන් පෙරේරා");
  const [userEmail, setUserEmail] = useState(session?.user?.email || "demo@sinhalaminutes.lk");
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-headline-md text-2xl md:text-3xl font-bold text-on-surface">
          {t("පද්ධති සැකසුම්", "Settings & Preferences")}
        </h1>
        <p className="text-sm text-on-surface-variant mt-0.5">
          {t(
            "දත්ත රඳවා ගැනීමේ ප්‍රතිපත්ති, භාෂා මනාප සහ ගිණුම් විස්තර මෙතැනින් කළමනාකරණය කරන්න.",
            "Manage data retention rules, audio storage lifetime, and account settings."
          )}
        </p>
      </div>

      {savedSuccess && (
        <div className="mb-6 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{t("සැකසුම් සාර්ථකව යාවත්කාලීන විය!", "Settings updated successfully!")}</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* 1. Account Details */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-outline-variant">
            <User className="w-5 h-5 text-primary" />
            <h3 className="font-headline-sm text-base font-bold text-on-surface">
              {t("පරිශීලක ගිණුම", "Account Profile")}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-on-surface-variant block mb-1">
                {t("නම", "Full Name")}
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface border border-outline-variant text-sm text-on-surface outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-on-surface-variant block mb-1">
                {t("විද්‍යුත් තැපෑල", "Email Address")}
              </label>
              <input
                type="email"
                readOnly
                value={userEmail}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface-variant outline-none cursor-not-allowed"
              />
            </div>
          </div>
        </section>

        {/* 2. UI Language Preference */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-outline-variant">
            <Languages className="w-5 h-5 text-primary" />
            <h3 className="font-headline-sm text-base font-bold text-on-surface">
              {t("පෙරනිමි UI භාෂාව", "Default UI Language")}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              onClick={() => setLanguage("si")}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                language === "si"
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-outline-variant/70 hover:border-outline bg-surface"
              }`}
            >
              <div>
                <p className="text-sm font-bold text-on-surface">සිංහල (Sinhala)</p>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  පූර්ණ සිංහල අතුරුමුහුණත සහ ලේබල්
                </p>
              </div>
              {language === "si" && <Check className="w-5 h-5 text-primary" />}
            </div>

            <div
              onClick={() => setLanguage("en")}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                language === "en"
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-outline-variant/70 hover:border-outline bg-surface"
              }`}
            >
              <div>
                <p className="text-sm font-bold text-on-surface">English</p>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  English user interface & navigation
                </p>
              </div>
              {language === "en" && <Check className="w-5 h-5 text-primary" />}
            </div>
          </div>
        </section>

        {/* 3. Audio Data Retention (Privacy & Auto-cleanup) */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-outline-variant">
            <Shield className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-headline-sm text-base font-bold text-on-surface">
                {t("දත්ත රඳවා ගැනීමේ ප්‍රතිපත්තිය (Data Retention)", "Audio Data Retention Policy")}
              </h3>
              <p className="text-[11px] text-on-surface-variant">
                {t(
                  "රැස්වීම් ශ්‍රව්‍ය ගොනු නියමිත දින ගණනකට පසු ස්වයංක්‍රීයව Vercel Blob වෙතින් මකා දමන්න.",
                  "Automatically delete raw meeting recordings from Vercel Blob after N days."
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { days: 7, labelSi: "දින 7 කින්", labelEn: "7 Days" },
              { days: 30, labelSi: "දින 30 කින්", labelEn: "30 Days" },
              { days: 90, labelSi: "දින 90 කින්", labelEn: "90 Days" },
              { days: 0, labelSi: "නොමකන්න", labelEn: "Keep Always" },
            ].map((option) => (
              <button
                key={option.days}
                type="button"
                onClick={() => setRetentionDays(option.days)}
                className={`p-3 rounded-xl border text-center transition-all ${
                  retentionDays === option.days
                    ? "border-primary bg-primary/10 text-primary font-bold shadow-sm"
                    : "border-outline-variant/80 hover:border-outline text-on-surface bg-surface"
                }`}
              >
                <span className="text-xs block">
                  {language === "si" ? option.labelSi : option.labelEn}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 4. AI & Infrastructure Provider Overview */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-outline-variant">
            <Cpu className="w-5 h-5 text-primary" />
            <h3 className="font-headline-sm text-base font-bold text-on-surface">
              {t("තාක්ෂණික සැකසුම් (Engine & AI Status)", "Connected AI & Cloud Engines")}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/40">
              <div className="flex items-center gap-1.5 font-bold text-on-surface mb-1">
                <Cloud className="w-3.5 h-3.5 text-primary" />
                <span>Cloud Platform</span>
              </div>
              <p className="text-on-surface-variant">Vercel Workflows & Serverless</p>
            </div>

            <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/40">
              <div className="flex items-center gap-1.5 font-bold text-on-surface mb-1">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Sinhala STT (si-LK)</span>
              </div>
              <p className="text-on-surface-variant">Google Speech-to-Text API</p>
            </div>

            <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/40">
              <div className="flex items-center gap-1.5 font-bold text-on-surface mb-1">
                <Database className="w-3.5 h-3.5 text-primary" />
                <span>Database Engine</span>
              </div>
              <p className="text-on-surface-variant">Neon Serverless Postgres / Drizzle</p>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="px-4 py-2.5 bg-error-container/60 hover:bg-error-container text-on-error-container rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t("ගිණුමෙන් ඉවත් වන්න", "Sign Out")}</span>
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-lg text-xs font-bold shadow transition-all flex items-center gap-2 active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>{t("සැකසුම් සුරකින්න", "Save Changes")}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
