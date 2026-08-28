"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageContext";
import { MessageSquare, Mic, Settings, PlusCircle } from "lucide-react";

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden flex justify-between items-center h-14 px-4 w-full border-b border-outline-variant bg-surface sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center text-on-primary font-bold text-xs">
            SM
          </div>
          <span className="font-headline-sm text-base font-bold text-primary">
            SinhalaMinutes
          </span>
        </div>
        <Link
          href="/record"
          className="bg-primary text-on-primary text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-primary-container transition-colors flex items-center gap-1.5"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>{t("නව රැස්වීම", "New")}</span>
        </Link>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-surface-container-low border-t border-outline-variant flex justify-around items-center h-14 z-50 shadow-md">
        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center w-full h-full text-xs ${
            pathname === "/dashboard" || pathname.startsWith("/meetings")
              ? "text-primary font-bold"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          <MessageSquare className="w-5 h-5 mb-0.5" />
          <span>{t("රැස්වීම්", "Meetings")}</span>
        </Link>

        <Link
          href="/record"
          className={`flex flex-col items-center justify-center w-full h-full text-xs ${
            pathname === "/record" || pathname.startsWith("/processing")
              ? "text-primary font-bold"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          <Mic className="w-5 h-5 mb-0.5" />
          <span>{t("පටිගත කිරීම", "Record")}</span>
        </Link>

        <Link
          href="/settings"
          className={`flex flex-col items-center justify-center w-full h-full text-xs ${
            pathname === "/settings"
              ? "text-primary font-bold"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          <Settings className="w-5 h-5 mb-0.5" />
          <span>{t("සැකසුම්", "Settings")}</span>
        </Link>
      </nav>
    </>
  );
}
