"use client";

import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { TranscriptSegment } from "@/lib/db/schema";
import {
  FileText,
  Search,
  Volume2,
  Edit3,
  Check,
  User,
  Clock,
  Sparkles,
} from "lucide-react";

interface TranscriptViewProps {
  segments: TranscriptSegment[];
  rawText: string;
  confidence?: number;
  audioUrl?: string | null;
  onSaveSegments?: (segments: TranscriptSegment[]) => Promise<void>;
  isReadOnly?: boolean;
}

export function TranscriptView({
  segments: initialSegments,
  rawText,
  confidence = 95,
  audioUrl,
  onSaveSegments,
  isReadOnly = false,
}: TranscriptViewProps) {
  const { language, t } = useLanguage();
  const [segments, setSegments] = useState<TranscriptSegment[]>(initialSegments);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  const filteredSegments = segments.filter(
    (seg) =>
      seg.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      seg.speaker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startEdit = (idx: number, currentText: string) => {
    if (isReadOnly) return;
    setEditingIndex(idx);
    setEditText(currentText);
  };

  const saveEdit = async (idx: number) => {
    const updated = [...segments];
    updated[idx] = { ...updated[idx], text: editText };
    setSegments(updated);
    setEditingIndex(null);
    if (onSaveSegments) {
      await onSaveSegments(updated);
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-ambient overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-low/50">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h3 className="font-headline-sm text-base font-bold text-on-surface">
            {t("සම්පූර්ණ පිටපත (Full Transcript)", "Full Transcript")}
          </h3>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
            {confidence}% {t("නිරවද්‍යතාව", "Accuracy")}
          </span>
        </div>

        {/* Search inside transcript */}
        <div className="relative w-full sm:w-60">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("පිටපත තුළ සොයන්න...", "Search in transcript...")}
            className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-surface border border-outline-variant text-xs text-on-surface outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Segments Container */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 divide-y divide-outline-variant/30">
        {filteredSegments.length === 0 ? (
          <div className="text-center py-12 text-xs text-on-surface-variant italic">
            {t("ගැළපෙන පිටපත් කොටස් හමු නොවීය.", "No matching transcript segments found.")}
          </div>
        ) : (
          filteredSegments.map((seg, idx) => (
            <div key={seg.id || idx} className={`pt-4 first:pt-0 group`}>
              {/* Speaker & Timestamp header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-semibold text-xs text-on-surface bg-surface-container px-2.5 py-0.5 rounded-md">
                    <User className="w-3 h-3 text-primary opacity-80" />
                    <span>{seg.speaker}</span>
                  </span>

                  <span className="text-[11px] font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                    {seg.timestampFormatted || "00:00"}
                  </span>
                </div>

                {!isReadOnly && editingIndex !== idx && (
                  <button
                    onClick={() => startEdit(idx, seg.text)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded"
                    title={t("සංස්කරණය කරන්න", "Edit segment")}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Segment Text */}
              {editingIndex === idx ? (
                <div className="mt-2 space-y-2">
                  <textarea
                    rows={3}
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full p-3 rounded-lg bg-surface border border-primary text-sm text-on-surface outline-none leading-relaxed"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingIndex(null)}
                      className="px-3 py-1 text-xs text-on-surface-variant hover:bg-surface-container rounded"
                    >
                      {t("අවලංගු කරන්න", "Cancel")}
                    </button>
                    <button
                      onClick={() => saveEdit(idx)}
                      className="px-3 py-1 bg-primary text-on-primary text-xs font-semibold rounded hover:bg-primary-container shadow-sm"
                    >
                      {t("සුරකින්න", "Save")}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-on-surface/90 sinhala-text leading-relaxed pl-1">
                  {seg.text}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
