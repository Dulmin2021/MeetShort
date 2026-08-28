import type { Metadata } from "next";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { LanguageProvider } from "@/components/providers/LanguageContext";

export const metadata: Metadata = {
  title: "SinhalaMinutes — සිංහල රැස්වීම් සටහන් සහ සාරාංශකරණය",
  description: "AI-powered Sinhala meeting recording, speech-to-text transcription, and action item summarization tool architected for Vercel.",
  keywords: ["Sinhala transcription", "Sinhala speech to text", "Meeting minutes", "AI summary", "Sri Lanka"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="si" className="light">
      <body className="bg-background text-on-background antialiased min-h-screen">
        <SessionProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
