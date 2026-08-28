"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageContext";
import {
  Search,
  PlusCircle,
  Clock,
  Calendar,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Tag,
  CheckSquare,
  Sparkles,
  ArrowUpRight,
  Trash2,
  Share2,
  MoreVertical,
  Volume2,
} from "lucide-react";

interface MeetingItem {
  id: string;
  title: string;
  description: string | null;
  audioDuration: number;
  status: "uploading" | "transcribing" | "summarizing" | "ready" | "failed";
  tags: string[];
  createdAt: string;
  previewKeyPoints: string[];
  actionItemsCount: number;
  shareToken?: string;
  isPublic?: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const [meetings, setMeetings] = useState<MeetingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");

  const availableTags = [
    { id: "all", labelSi: "සියල්ල", labelEn: "All" },
    { id: "අලෙවිකරණය", labelSi: "අලෙවිකරණය", labelEn: "Marketing" },
    { id: "නිෂ්පාදනය", labelSi: "නිෂ්පාදනය", labelEn: "Product" },
    { id: "Engineering", labelSi: "ඉංජිනේරු", labelEn: "Engineering" },
    { id: "සතිපතා", labelSi: "සතිපතා", labelEn: "Weekly" },
  ];

  const fetchMeetings = async () => {
    try {
      const queryParams = new URLSearchParams();
      if (searchQuery) queryParams.set("query", searchQuery);
      if (selectedTag !== "all") queryParams.set("tag", selectedTag);

      const res = await fetch(`/api/meetings?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setMeetings(data.meetings || []);
      }
    } catch (e) {
      console.error("Error loading meetings:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
    const interval = setInterval(fetchMeetings, 4000); // Polling for live status updates
    return () => clearInterval(interval);
  }, [searchQuery, selectedTag]);

  const handleDeleteMeeting = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(t("මෙම රැස්වීම් සටහන මැකීමට ඔබට විශ්වාසද?", "Are you sure you want to delete this meeting?"))) {
      return;
    }
    try {
      const res = await fetch(`/api/meetings/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMeetings((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (e) {
      console.error("Error deleting meeting:", e);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    if (mins === 0) return `${seconds}s`;
    return `${mins} ${t("මිනිත්තු", "mins")}`;
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString(language === "si" ? "si-LK" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const totalMeetings = meetings.length;
  const readyMeetings = meetings.filter((m) => m.status === "ready").length;
  const totalActionItems = meetings.reduce((acc, m) => acc + (m.actionItemsCount || 0), 0);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background p-4 md:p-8 max-w-container-max mx-auto w-full">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-headline-md text-2xl md:text-3xl font-bold text-on-surface">
            {t("රැස්වීම් සටහන් කළමනාකරණය", "Meeting Notes & Summaries")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            {t("ඔබගේ සියලුම සිංහල රැස්වීම් සහ සාකච්ඡා සාරාංශ මෙතැනින් බලන්න.", "Review your transcribed Sinhala meetings, action points and minutes.")}
          </p>
        </div>

        <Link
          href="/record"
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-all active:scale-[0.98]"
        >
          <PlusCircle className="w-5 h-5" />
          <span>{t("+ නව රැස්වීමක් පටන් ගන්න", "+ Start New Meeting")}</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-ambient flex items-center justify-between">
          <div>
            <p className="text-xs text-on-surface-variant font-medium">
              {t("මුළු රැස්වීම් ගණන", "Total Meetings")}
            </p>
            <h3 className="text-2xl font-bold text-on-surface mt-1">{totalMeetings}</h3>
          </div>
          <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-ambient flex items-center justify-between">
          <div>
            <p className="text-xs text-on-surface-variant font-medium">
              {t("සූදානම් සාරාංශ", "Ready Summaries")}
            </p>
            <h3 className="text-2xl font-bold text-primary mt-1">{readyMeetings}</h3>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-ambient flex items-center justify-between">
          <div>
            <p className="text-xs text-on-surface-variant font-medium">
              {t("සොයාගත් ක්‍රියාකාරී පියවර", "Action Items Extracted")}
            </p>
            <h3 className="text-2xl font-bold text-secondary mt-1">{totalActionItems}</h3>
          </div>
          <div className="w-10 h-10 rounded-lg bg-secondary-container/50 flex items-center justify-center text-secondary">
            <CheckSquare className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Tag Filter Bar */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3.5 shadow-ambient flex flex-col md:flex-row items-center justify-between gap-3 mb-6">
        {/* Search input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("සාරාංශ හෝ පිටපත් තුළ සොයන්න...", "Search transcripts, summaries, titles...")}
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface border border-outline-variant/80 focus:border-primary focus:ring-1 focus:ring-primary text-xs text-on-surface outline-none placeholder:text-on-surface-variant/50"
          />
        </div>

        {/* Tag pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {availableTags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => setSelectedTag(tag.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                selectedTag === tag.id
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              }`}
            >
              {language === "si" ? tag.labelSi : tag.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Meeting Cards List / Grid */}
      {loading && meetings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-xs text-on-surface-variant">{t("රැස්වීම් තොරතුරු පූරණය වෙමින්...", "Loading meetings...")}</p>
        </div>
      ) : meetings.length === 0 ? (
        /* Empty State */
        <div className="bg-surface-container-lowest border border-outline-variant border-dashed rounded-xl p-10 text-center flex flex-col items-center justify-center my-8">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary mb-3">
            <Volume2 className="w-8 h-8 opacity-70" />
          </div>
          <h3 className="text-base font-bold text-on-surface">
            {t("කිසිදු රැස්වීමක් හමු නොවීය", "No Meetings Found")}
          </h3>
          <p className="text-xs text-on-surface-variant max-w-sm mt-1 mb-5">
            {t(
              "ඔබගේ පළමු සිංහල රැස්වීම පටිගත කිරීම හෝ ශ්‍රව්‍ය ගොනුවක් upload කිරීම දැන්ම ආරම්භ කරන්න.",
              "Start recording your first Sinhala meeting or upload an audio file to extract instant minutes."
            )}
          </p>
          <Link
            href="/record"
            className="inline-flex items-center gap-2 bg-primary text-on-primary text-xs font-semibold px-4 py-2 rounded-lg hover:bg-primary-container transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t("පළමු රැස්වීම පටිගත කරන්න", "Record First Meeting")}</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {meetings.map((meeting) => {
            const isReady = meeting.status === "ready";
            const isProcessing =
              meeting.status === "uploading" ||
              meeting.status === "transcribing" ||
              meeting.status === "summarizing";

            return (
              <div
                key={meeting.id}
                onClick={() => {
                  if (isReady) {
                    router.push(`/meetings/${meeting.id}`);
                  } else if (isProcessing) {
                    router.push(`/processing/${meeting.id}`);
                  }
                }}
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-ambient hover:shadow-card-hover transition-all duration-200 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
              >
                <div>
                  {/* Status Badge & Duration */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {meeting.status === "ready" && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        {t("සූදානම්", "Ready")}
                      </span>
                    )}
                    {isProcessing && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-100 text-sky-800 animate-pulse">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        {meeting.status === "uploading" && t("පූරණය වෙමින්", "Uploading")}
                        {meeting.status === "transcribing" && t("පිටපත් වෙමින්", "Transcribing")}
                        {meeting.status === "summarizing" && t("සාරාංශ වෙමින්", "Summarizing")}
                      </span>
                    )}
                    {meeting.status === "failed" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-error-container text-on-error-container">
                        <AlertCircle className="w-3 h-3" />
                        {t("අසාර්ථකයි", "Failed")}
                      </span>
                    )}

                    <div className="flex items-center gap-1 text-[11px] text-on-surface-variant font-mono">
                      <Clock className="w-3 h-3" />
                      <span>{formatDuration(meeting.audioDuration)}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="font-headline-sm text-base font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                    {meeting.title}
                  </h3>

                  {/* Date */}
                  <p className="text-[11px] text-on-surface-variant/80 mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(meeting.createdAt)}</span>
                  </p>

                  {/* Preview Key points */}
                  {meeting.previewKeyPoints && meeting.previewKeyPoints.length > 0 && (
                    <div className="mt-3.5 space-y-1.5 bg-surface-container-low/60 rounded-lg p-2.5 border border-outline-variant/30">
                      {meeting.previewKeyPoints.map((point, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                          <span className="text-primary font-bold text-xs mt-0.5">•</span>
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tags */}
                  {meeting.tags && meeting.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {meeting.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-surface-container text-on-surface-variant"
                        >
                          <Tag className="w-2.5 h-2.5 opacity-60" />
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="pt-4 mt-4 border-t border-outline-variant/50 flex items-center justify-between text-xs">
                  {meeting.actionItemsCount > 0 ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-primary">
                      <CheckSquare className="w-3.5 h-3.5" />
                      <span>{meeting.actionItemsCount} {t("ක්‍රියාකාරී පියවර", "Action Items")}</span>
                    </span>
                  ) : (
                    <span className="text-on-surface-variant/60 text-[11px]">
                      {t("සාරාංශය බලන්න", "View summary")}
                    </span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleDeleteMeeting(meeting.id, e)}
                      title={t("මකන්න", "Delete")}
                      className="p-1.5 text-on-surface-variant/60 hover:text-error hover:bg-error-container/40 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="p-1 text-primary group-hover:translate-x-0.5 transition-transform">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
