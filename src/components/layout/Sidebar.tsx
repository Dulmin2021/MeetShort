"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { 
  MessageSquare, 
  Mic, 
  Settings as SettingsIcon, 
  PlusCircle, 
  LogOut,
  Sparkles,
  Layers
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { language, setLanguage, t } = useLanguage();

  const navItems = [
    {
      href: "/dashboard",
      labelSi: "රැස්වීම්",
      labelEn: "Meetings",
      icon: MessageSquare,
      active: pathname === "/dashboard" || pathname.startsWith("/meetings"),
    },
    {
      href: "/record",
      labelSi: "පටිගත කිරීම්",
      labelEn: "Record / Upload",
      icon: Mic,
      active: pathname === "/record" || pathname.startsWith("/processing"),
    },
    {
      href: "/settings",
      labelSi: "සැකසුම්",
      labelEn: "Settings",
      icon: SettingsIcon,
      active: pathname === "/settings",
    },
  ];

  const userImage =
    session?.user?.image ||
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDn56Xq7PC6BthMRotr25QLzPykbkXKcBRu8i5yZt_AXwsEwaVGD5HVQIn5GezuNltQ4BSKg0_P-I-UWBexd8qedcB-2tumExO4eEzRy_jUbTnUz7cl6DBrZYOfTGCRTm0Onnqtw0akiltHft_YpBYUrfvjVpCxwek1nsozaUrP1g0_6_dp2b_2xgBA2zoMCCv5xUnVJZoQMAYKYyovSOtjSzmYxV7gMr9DW2dDhBWhtHnzGqafimyP";

  const userName = session?.user?.name || "කසුන් පෙරේරා";
  const userEmail = session?.user?.email || "demo@sinhalaminutes.lk";

  return (
    <aside className="fixed left-0 top-0 h-full w-sidebar-width border-r border-outline-variant bg-surface-container-low hidden md:flex flex-col p-4 z-40">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-6 px-3 py-2 mt-1">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold shadow-sm">
          <span className="text-sm font-black tracking-wider">SM</span>
        </div>
        <div>
          <h1 className="font-headline-sm text-lg font-bold text-primary leading-tight">
            SinhalaMinutes
          </h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary-container/20 text-primary">
              Pro SaaS
            </span>
            <span className="text-[11px] text-on-surface-variant font-mono">v1.0</span>
          </div>
        </div>
      </div>

      {/* Action Button: New Meeting */}
      <div className="mb-4 px-1">
        <Link
          href="/record"
          className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary font-medium py-2.5 px-4 rounded-lg shadow-sm transition-all active:scale-[0.98]"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="text-sm">
            {t("+ නව රැස්වීමක්", "+ New Meeting")}
          </span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex flex-col gap-1.5 flex-1 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all text-sm font-medium ${
                item.active
                  ? "bg-secondary-container text-on-secondary-container font-semibold shadow-sm"
                  : "text-on-surface-variant hover:bg-surface-variant/40 hover:text-on-surface"
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <div className="flex flex-col">
                <span>{language === "si" ? item.labelSi : item.labelEn}</span>
                <span className="text-[10px] opacity-70 font-normal">
                  {language === "si" ? item.labelEn : item.labelSi}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Language Toggle Bar */}
      <div className="my-3 px-1">
        <div className="bg-surface-container p-1 rounded-lg flex items-center text-xs">
          <button
            onClick={() => setLanguage("si")}
            className={`flex-1 py-1 px-2 rounded font-medium transition-all text-center ${
              language === "si"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            සිංහල
          </button>
          <button
            onClick={() => setLanguage("en")}
            className={`flex-1 py-1 px-2 rounded font-medium transition-all text-center ${
              language === "en"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* User Profile Card */}
      <div className="pt-3 border-t border-outline-variant/60 flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={userImage}
            alt={userName}
            className="w-8 h-8 rounded-full object-cover border border-outline-variant flex-shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-on-surface truncate">
              {userName}
            </p>
            <p className="text-[11px] text-on-surface-variant truncate">
              {userEmail}
            </p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          title="Sign out"
          className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/30 rounded transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
