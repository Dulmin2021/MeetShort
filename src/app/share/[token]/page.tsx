"use client";

import { useEffect, useState, use } from "react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { SummaryView } from "@/components/meeting/SummaryView";
import { TranscriptView } from "@/components/meeting/TranscriptView";
import { ExportModal } from "@/components/meeting/ExportModal";
import {
  Mic,
  Calendar,
  Clock,
  Share2,
  Lock,
  Globe,
  Loader2,
  FileText,
} from "lucide-react";

export default function PublicSharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const { language, setLanguage, t } = useLanguage();

  const [meeting, setMeeting] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [transcript, setTranscript] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showTranscript, setShowTranscript] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  useEffect(() => {
    const fetchSharedMeeting = async () => {
      try {
        const res = await fetch(`/api/meetings/${token}`);
        if (!res.ok) {
          setError("මෙම රැස්වීම් සටහන පොදු භාවිතය සඳහා විවෘත කර නොමැත හෝ සබැඳිය අවලංගුය.");
          return;
        }
        const data = await res.json();
        setMeeting(data.meeting);
        setSummary(data.summary);
        setTranscript(data.transcript);
      } catch (e) {
        setError("රැස්වීම් තොරතුරු ලබාගැනීමේදී දෝෂයක් ඇතිවිය.");
      } finally {
        setLoading(false);
      }
    };

    fetchSharedMeeting();
  }, [token]);

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    return d.toLocaleDateString(language === "si" ? "si-LK" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor((seconds || 0) / 60);
    return `${mins} ${t("මිනිත්තු", "mins")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-xs text-on-surface-variant">
          {t("සාරාංශය පූරණය වෙමින්...", "Loading shared meeting notes...")}
        </p>
      </div>
    );
  }

  if (error || !meeting) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 text-center shadow-ambient">
          <Lock className="w-10 h-10 text-on-surface-variant/50 mx-auto mb-3" />
          <h2 className="text-base font-bold text-on-surface mb-1">
            {t("ප්‍රවේශය සීමා කර ඇත", "Access Restricted")}
          </h2>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            {error || t("මෙම රැස්වීම් වාර්තාව පුද්ගලික හෝ අවලංගු වේ.", "This shared link is inactive or private.")}
          </p>
        </div>
      </div>
    );
  }

  const exportData = {
    title: meeting.title,
    date: formatDate(meeting.createdAt),
    duration: formatDuration(meeting.audioDuration),
    keyPoints: summary?.keyPoints || [],
    decisions: summary?.decisions || [],
    actionItems: summary?.actionItems || [],
    openQuestions: summary?.openQuestions || [],
    segments: transcript?.segments || [],
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Header */}
      <header className="border-b border-outline-variant bg-surface-container-lowest py-4 px-4 md:px-8 sticky top-0 z-20 shadow-sm">
        <div className="max-w-container-max mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold text-xs">
              SM
            </div>
            <div>
              <span className="font-headline-sm text-base font-bold text-primary">
                SinhalaMinutes
              </span>
              <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                Shared Minutes
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language toggle */}
            <div className="bg-surface-container p-1 rounded-lg flex items-center text-xs">
              <button
                onClick={() => setLanguage("si")}
                className={`px-2.5 py-1 rounded font-semibold transition-all ${
                  language === "si" ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"
                }`}
              >
                සිංහල
              </button>
              <button
                onClick={() => setLanguage("en")}
                className={`px-2.5 py-1 rounded font-semibold transition-all ${
                  language === "en" ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"
                }`}
              >
                English
              </button>
            </div>

            <button
              onClick={() => setIsExportOpen(true)}
              className="px-3.5 py-1.5 bg-primary hover:bg-primary-container text-on-primary rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{t("Export / Copy", "Export / Copy")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-8 space-y-6">
        {/* Title Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
          <h1 className="font-headline-md text-2xl md:text-3xl font-bold text-on-surface mb-2 sinhala-text">
            {meeting.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-xs text-on-surface-variant font-mono">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>{formatDate(meeting.createdAt)}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span>{formatDuration(meeting.audioDuration)}</span>
            </span>
          </div>
        </div>

        {/* Essential Points Summary */}
        {summary && (
          <SummaryView summary={summary} onSaveSummary={async () => {}} isReadOnly={true} />
        )}

        {/* Toggle Transcript Section */}
        {transcript && (
          <div className="pt-4">
            <button
              onClick={() => setShowTranscript((prev) => !prev)}
              className="w-full py-3 px-4 bg-surface-container-lowest border border-outline-variant rounded-xl text-xs font-bold text-primary hover:bg-surface-container flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>{t("සම්පූර්ණ පිටපත පෙන්වන්න (Full Transcript)", "View Full Transcript")}</span>
              </div>
              <span className="text-xs opacity-70">{showTranscript ? "▲" : "▼"}</span>
            </button>

            {showTranscript && (
              <div className="mt-3">
                <TranscriptView
                  segments={transcript.segments || []}
                  rawText={transcript.rawText || ""}
                  confidence={transcript.confidence}
                  isReadOnly={true}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        exportData={exportData}
        meetingId={meeting.id}
        isPublicInitial={true}
        shareTokenInitial={token}
      />
    </div>
  );
}
