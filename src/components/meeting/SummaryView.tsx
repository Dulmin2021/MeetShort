"use client";

import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { ActionItemsList } from "./ActionItemsList";
import { ActionItem, LocalizedSummaryData } from "@/lib/db/schema";
import {
  ListChecks,
  CheckCircle,
  HelpCircle,
  Sparkles,
  Edit2,
  Check,
  Plus,
  Trash2,
  Languages,
} from "lucide-react";

interface SummaryViewProps {
  summary: {
    keyPoints: string[];
    decisions: string[];
    actionItems: ActionItem[];
    openQuestions: string[];
    englishVersion?: LocalizedSummaryData;
  };
  onSaveSummary: (updatedSummary: any) => Promise<void>;
  isReadOnly?: boolean;
}

export function SummaryView({
  summary,
  onSaveSummary,
  isReadOnly = false,
}: SummaryViewProps) {
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<"si" | "en">("si");

  // Editable states
  const activeData =
    viewMode === "en" && summary.englishVersion
      ? summary.englishVersion
      : {
          keyPoints: summary.keyPoints || [],
          decisions: summary.decisions || [],
          actionItems: summary.actionItems || [],
          openQuestions: summary.openQuestions || [],
        };

  const [keyPoints, setKeyPoints] = useState<string[]>(activeData.keyPoints);
  const [decisions, setDecisions] = useState<string[]>(activeData.decisions);
  const [actionItems, setActionItems] = useState<ActionItem[]>(activeData.actionItems);
  const [openQuestions, setOpenQuestions] = useState<string[]>(activeData.openQuestions);

  const [editingSection, setEditingSection] = useState<string | null>(null);

  // Sync state if view mode switches
  const handleViewModeChange = (mode: "si" | "en") => {
    setViewMode(mode);
    const target =
      mode === "en" && summary.englishVersion
        ? summary.englishVersion
        : {
            keyPoints: summary.keyPoints || [],
            decisions: summary.decisions || [],
            actionItems: summary.actionItems || [],
            openQuestions: summary.openQuestions || [],
          };
    setKeyPoints(target.keyPoints);
    setDecisions(target.decisions);
    setActionItems(target.actionItems);
    setOpenQuestions(target.openQuestions);
    setEditingSection(null);
  };

  const handleSaveSection = async (section: string) => {
    setEditingSection(null);
    if (viewMode === "si") {
      await onSaveSummary({
        keyPoints,
        decisions,
        actionItems,
        openQuestions,
      });
    } else {
      await onSaveSummary({
        englishVersion: {
          keyPoints,
          decisions,
          actionItems,
          openQuestions,
        },
      });
    }
  };

  const handleActionItemsChange = (newItems: ActionItem[]) => {
    setActionItems(newItems);
    if (viewMode === "si") {
      onSaveSummary({ actionItems: newItems });
    } else {
      onSaveSummary({
        englishVersion: {
          keyPoints,
          decisions,
          actionItems: newItems,
          openQuestions,
        },
      });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl w-full">
      {/* View Mode Bar: Sinhala Default with English Toggle */}
      <div className="flex items-center justify-between bg-surface-container-low p-2 rounded-xl border border-outline-variant/60">
        <div className="flex items-center gap-2 px-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold text-on-surface">
            {t("සාරාංශ භාෂාව (Summary Language)", "Summary Language")}
          </span>
        </div>

        <div className="bg-surface-container p-1 rounded-lg flex items-center text-xs">
          <button
            type="button"
            onClick={() => handleViewModeChange("si")}
            className={`px-3 py-1 rounded font-semibold transition-all ${
              viewMode === "si"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            සිංහල (Sinhala)
          </button>
          <button
            type="button"
            onClick={() => handleViewModeChange("en")}
            disabled={!summary.englishVersion}
            className={`px-3 py-1 rounded font-semibold transition-all ${
              viewMode === "en"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface disabled:opacity-50"
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* 1. Key Discussion Points */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-outline-variant/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
              1
            </div>
            <h3 className="font-headline-sm text-base font-bold text-on-surface">
              {viewMode === "si" ? "ප්‍රධාන සාකච්ඡා කරුණු" : "Key Discussion Points"}
            </h3>
          </div>

          {!isReadOnly && (
            <div>
              {editingSection === "keyPoints" ? (
                <button
                  type="button"
                  onClick={() => handleSaveSection("keyPoints")}
                  className="inline-flex items-center gap-1 bg-primary text-on-primary text-xs px-3 py-1 rounded-md font-medium"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t("සුරකින්න", "Done")}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingSection("keyPoints")}
                  className="p-1.5 text-outline hover:text-primary hover:bg-surface-container rounded transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {editingSection === "keyPoints" ? (
          <div className="space-y-2">
            {keyPoints.map((point, i) => (
              <div key={i} className="flex items-start gap-2">
                <textarea
                  rows={2}
                  value={point}
                  onChange={(e) => {
                    const copy = [...keyPoints];
                    copy[i] = e.target.value;
                    setKeyPoints(copy);
                  }}
                  className="flex-1 p-2 bg-surface rounded-lg border border-outline-variant text-sm text-on-surface outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setKeyPoints(keyPoints.filter((_, idx) => idx !== i))}
                  className="p-1 text-error hover:bg-error-container/40 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setKeyPoints([...keyPoints, ""])}
              className="text-xs font-semibold text-primary inline-flex items-center gap-1 mt-2"
            >
              <Plus className="w-3.5 h-3.5" /> {t("+ කරුණක් එක් කරන්න", "+ Add Point")}
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {keyPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-on-surface leading-relaxed">
                <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                <span className="sinhala-text">{point}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 2. Decisions Made */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-outline-variant/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
              2
            </div>
            <h3 className="font-headline-sm text-base font-bold text-on-surface">
              {viewMode === "si" ? "ගත් තීරණ" : "Decisions Made"}
            </h3>
          </div>

          {!isReadOnly && (
            <div>
              {editingSection === "decisions" ? (
                <button
                  type="button"
                  onClick={() => handleSaveSection("decisions")}
                  className="inline-flex items-center gap-1 bg-primary text-on-primary text-xs px-3 py-1 rounded-md font-medium"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t("සුරකින්න", "Done")}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingSection("decisions")}
                  className="p-1.5 text-outline hover:text-primary hover:bg-surface-container rounded transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {editingSection === "decisions" ? (
          <div className="space-y-2">
            {decisions.map((dec, i) => (
              <div key={i} className="flex items-start gap-2">
                <textarea
                  rows={2}
                  value={dec}
                  onChange={(e) => {
                    const copy = [...decisions];
                    copy[i] = e.target.value;
                    setDecisions(copy);
                  }}
                  className="flex-1 p-2 bg-surface rounded-lg border border-outline-variant text-sm text-on-surface outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setDecisions(decisions.filter((_, idx) => idx !== i))}
                  className="p-1 text-error hover:bg-error-container/40 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setDecisions([...decisions, ""])}
              className="text-xs font-semibold text-primary inline-flex items-center gap-1 mt-2"
            >
              <Plus className="w-3.5 h-3.5" /> {t("+ තීරණයක් එක් කරන්න", "+ Add Decision")}
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {decisions.map((dec, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm text-on-surface leading-relaxed bg-emerald-50/60 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-200/50"
              >
                <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="sinhala-text font-medium">{dec}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Action Items (The Star of the Summary) */}
      <section className="bg-surface-container-lowest border-2 border-primary/20 rounded-2xl p-6 shadow-ambient relative overflow-hidden">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-outline-variant/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold text-sm">
              3
            </div>
            <div>
              <h3 className="font-headline-sm text-base font-bold text-on-surface">
                {viewMode === "si" ? "ක්‍රියාකාරී පියවර" : "Action Items"}
              </h3>
              <p className="text-[11px] text-on-surface-variant">
                {viewMode === "si"
                  ? "කාර්යය, භාරකරු සහ නියමිත දින වකවානු"
                  : "Task, Assignee and Due Dates"}
              </p>
            </div>
          </div>
        </div>

        <ActionItemsList
          actionItems={actionItems}
          onChange={handleActionItemsChange}
          isReadOnly={isReadOnly}
        />
      </section>

      {/* 4. Open Questions */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-outline-variant/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center font-bold text-sm">
              4
            </div>
            <h3 className="font-headline-sm text-base font-bold text-on-surface">
              {viewMode === "si" ? "නොවිසඳුණු කරුණු සහ ප්‍රශ්න" : "Open / Unresolved Questions"}
            </h3>
          </div>

          {!isReadOnly && (
            <div>
              {editingSection === "openQuestions" ? (
                <button
                  type="button"
                  onClick={() => handleSaveSection("openQuestions")}
                  className="inline-flex items-center gap-1 bg-primary text-on-primary text-xs px-3 py-1 rounded-md font-medium"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t("සුරකින්න", "Done")}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingSection("openQuestions")}
                  className="p-1.5 text-outline hover:text-primary hover:bg-surface-container rounded transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {editingSection === "openQuestions" ? (
          <div className="space-y-2">
            {openQuestions.map((q, i) => (
              <div key={i} className="flex items-start gap-2">
                <textarea
                  rows={2}
                  value={q}
                  onChange={(e) => {
                    const copy = [...openQuestions];
                    copy[i] = e.target.value;
                    setOpenQuestions(copy);
                  }}
                  className="flex-1 p-2 bg-surface rounded-lg border border-outline-variant text-sm text-on-surface outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setOpenQuestions(openQuestions.filter((_, idx) => idx !== i))}
                  className="p-1 text-error hover:bg-error-container/40 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setOpenQuestions([...openQuestions, ""])}
              className="text-xs font-semibold text-primary inline-flex items-center gap-1 mt-2"
            >
              <Plus className="w-3.5 h-3.5" /> {t("+ ප්‍රශ්නයක් එක් කරන්න", "+ Add Question")}
            </button>
          </div>
        ) : (
          <ul className="space-y-3">
            {openQuestions.map((q, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm text-on-surface leading-relaxed bg-amber-50/50 dark:bg-amber-950/20 p-3 rounded-xl border border-amber-200/40"
              >
                <HelpCircle className="w-4 h-4 text-amber-700 mt-0.5 flex-shrink-0" />
                <span className="sinhala-text">{q}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
