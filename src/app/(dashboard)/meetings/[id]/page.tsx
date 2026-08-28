"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageContext";
import { SummaryView } from "@/components/meeting/SummaryView";
import { TranscriptView } from "@/components/meeting/TranscriptView";
import { ExportModal } from "@/components/meeting/ExportModal";
import { ActionItem, TranscriptSegment } from "@/lib/db/schema";
import {
  Calendar,
  Clock,
  CheckCircle2,
  Share2,
  PanelRightClose,
  PanelRightOpen,
  ArrowLeft,
  Edit2,
  Check,
  Loader2,
  Sparkles,
} from "lucide-react";

export default function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { language, t } = useLanguage();

  const [meeting, setMeeting] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [transcript, setTranscript] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [showTranscript, setShowTranscript] = useState(true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Editable title
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [title, setTitle] = useState("");

  const fetchMeetingData = async () => {
    try {
      const res = await fetch(`/api/meetings/${id}`);
      if (res.ok) {
        const data = await res.json();
        setMeeting(data.meeting);
        setTitle(data.meeting?.title || "");
        setSummary(data.summary);
        setTranscript(data.transcript);
      }
    } catch (e) {
      console.error("Error fetching meeting:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetingData();
  }, [id]);

  const handleSaveTitle = async () => {
    setIsEditingTitle(false);
    if (!title.trim()) return;

    try {
      await fetch(`/api/meetings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      setMeeting((prev: any) => ({ ...prev, title }));
    } catch (e) {
      console.error("Error saving title:", e);
    }
  };

  const handleSaveSummary = async (summaryUpdates: any) => {
    try {
      const res = await fetch(`/api/meetings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summaryUpdates }),
      });
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
      }
    } catch (e) {
      console.error("Error saving summary:", e);
    }
  };

  const handleSaveTranscript = async (segments: TranscriptSegment[]) => {
    try {
      const rawText = segments.map((s) => `${s.speaker}: ${s.text}`).join("\n\n");
      const res = await fetch(`/api/meetings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcriptUpdates: { segments, rawText },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTranscript(data.transcript);
      }
    } catch (e) {
      console.error("Error saving transcript:", e);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    if (mins === 0) return `${seconds || 0}s`;
    return `${mins} ${t("මිනිත්තු", "mins")}`;
  };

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

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-xs text-on-surface-variant">
          {t("සාරාංශය පූරණය වෙමින්...", "Loading meeting details...")}
        </p>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] gap-4">
        <p className="text-sm font-semibold text-on-surface">
          {t("රැස්වීම් සටහන සොයාගත නොහැකි විය.", "Meeting record not found.")}
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="text-xs text-primary underline"
        >
          {t("ආපසු යන්න", "Back to dashboard")}
        </button>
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
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      {/* Header Section matching Stitch UI */}
      <header className="flex flex-col md:flex-row md:items-end justify-between px-4 md:px-8 py-5 border-b border-outline-variant bg-surface-container-lowest sticky top-0 z-20 shadow-sm">
        <div className="flex flex-col gap-2">
          {/* Status & Date bar */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center gap-1 text-xs text-on-surface-variant hover:text-primary transition-colors mr-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t("රැස්වීම් ලැයිස්තුව", "Meetings")}</span>
            </button>

            <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-semibold text-[11px] rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>{t("සූදානම් (Ready)", "Ready")}</span>
            </span>

            <span className="text-[11px] text-on-surface-variant font-mono">
              {formatDate(meeting.createdAt)} | {formatDuration(meeting.audioDuration)}
            </span>
          </div>

          {/* Editable Meeting Title */}
          <div className="flex items-center gap-2">
            {isEditingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="font-headline-md text-xl md:text-2xl font-bold text-on-surface border-b-2 border-primary bg-transparent outline-none"
                  autoFocus
                />
                <button
                  onClick={handleSaveTitle}
                  className="p-1 text-primary hover:bg-surface-container rounded"
                >
                  <Check className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <h1 className="font-headline-md text-xl md:text-2xl font-bold text-on-surface flex items-center gap-2 group">
                <span className="sinhala-text">{meeting.title}</span>
                <button
                  onClick={() => setIsEditingTitle(true)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-outline hover:text-primary p-1"
                  title={t("මාතෘකාව සංස්කරණය කරන්න", "Edit title")}
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </h1>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-4 md:mt-0 flex items-center gap-2.5">
          {/* Toggle Transcript Panel */}
          <button
            onClick={() => setShowTranscript((prev) => !prev)}
            className="px-3.5 py-2 bg-surface text-primary border border-primary/60 rounded-lg text-xs font-semibold hover:bg-surface-container transition-colors flex items-center gap-2"
          >
            {showTranscript ? (
              <PanelRightClose className="w-4 h-4" />
            ) : (
              <PanelRightOpen className="w-4 h-4" />
            )}
            <span>
              {showTranscript
                ? t("පිටපත සඟවන්න", "Hide Transcript")
                : t("පිටපත පෙන්වන්න", "Show Transcript")}
            </span>
          </button>

          {/* Export & Share Button */}
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="px-4 py-2 bg-primary hover:bg-primary-container text-on-primary rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            <span>{t("Export & Share", "Export / Share")}</span>
          </button>
        </div>
      </header>

      {/* Main Dual-Panel View */}
      <div className="flex-1 flex flex-col lg:flex-row p-4 md:p-8 gap-6 max-w-container-max mx-auto w-full">
        {/* Left / Primary: Essential Points Summary View */}
        <div className={`flex-1 transition-all duration-300 ${showTranscript ? "lg:w-7/12" : "w-full"}`}>
          {summary ? (
            <SummaryView summary={summary} onSaveSummary={handleSaveSummary} />
          ) : (
            <div className="p-8 bg-surface-container-lowest rounded-2xl border border-outline-variant text-center text-xs text-on-surface-variant">
              {t("සාරාංශ තොරතුරු සකස් වෙමින් පවතී.", "Generating summary points...")}
            </div>
          )}
        </div>

        {/* Right / Secondary: Transcript Panel */}
        {showTranscript && (
          <div className="w-full lg:w-5/12 lg:sticky lg:top-24 lg:h-[calc(100vh-140px)] transition-all duration-300">
            {transcript ? (
              <TranscriptView
                segments={transcript.segments || []}
                rawText={transcript.rawText || ""}
                confidence={transcript.confidence}
                audioUrl={meeting.audioUrl}
                onSaveSegments={handleSaveTranscript}
              />
            ) : (
              <div className="p-8 bg-surface-container-lowest rounded-2xl border border-outline-variant text-center text-xs text-on-surface-variant">
                {t("පිටපත් තොරතුරු නොමැත.", "Transcript not available.")}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Export & Share Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        exportData={exportData}
        meetingId={meeting.id}
        isPublicInitial={meeting.isPublic}
        shareTokenInitial={meeting.shareToken}
      />
    </div>
  );
}
