"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageContext";
import {
  Check,
  Loader2,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  FileText,
  Mic,
  Brain,
  CheckCircle,
} from "lucide-react";

export default function ProcessingStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { language, t } = useLanguage();

  const [currentStep, setCurrentStep] = useState<
    "uploading" | "transcribing" | "summarizing" | "completed" | "failed"
  >("transcribing");
  const [progressPercent, setProgressPercent] = useState(40);
  const [meetingTitle, setMeetingTitle] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [estimatedTime, setEstimatedTime] = useState("මිනිත්තු 1-2ක් පමණ");

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/meetings/${id}`);
        if (!res.ok) return;

        const data = await res.json();
        const meeting = data.meeting;
        const job = data.job;

        if (meeting) {
          setMeetingTitle(meeting.title);
        }

        if (meeting?.status === "ready" || job?.status === "completed") {
          setCurrentStep("completed");
          setProgressPercent(100);
          setStatusMessage(t("සැකසුම් සාර්ථකයි! සාරාංශය වෙත යොමු කරමින්...", "Processing complete! Redirecting to summary..."));
          setTimeout(() => {
            router.push(`/meetings/${id}`);
          }, 1200);
          return;
        }

        if (meeting?.status === "failed" || job?.status === "failed") {
          setCurrentStep("failed");
          setErrorMessage(meeting?.errorMessage || job?.errorDetails || "Workflow failed");
          return;
        }

        if (job) {
          setCurrentStep(job.currentStep || "transcribing");
          setProgressPercent(job.progressPercentage || 50);
          if (job.statusMessage) setStatusMessage(job.statusMessage);
        } else if (meeting) {
          if (meeting.status === "uploading") {
            setCurrentStep("uploading");
            setProgressPercent(25);
          } else if (meeting.status === "transcribing") {
            setCurrentStep("transcribing");
            setProgressPercent(60);
          } else if (meeting.status === "summarizing") {
            setCurrentStep("summarizing");
            setProgressPercent(85);
          }
        }
      } catch (err) {
        console.error("Status polling error:", err);
      }
    };

    checkStatus();
    interval = setInterval(checkStatus, 2000);

    return () => clearInterval(interval);
  }, [id, router, t]);

  const steps = [
    {
      id: "uploading",
      titleSi: "පූරණය වෙමින්",
      titleEn: "Uploading",
      descSi: "ශ්‍රව්‍ය ගොනුව තහවුරු කිරීම",
      descEn: "Audio Verified",
      icon: Mic,
    },
    {
      id: "transcribing",
      titleSi: "පිටපත් වෙමින්",
      titleEn: "Transcribing",
      descSi: "සිංහල කථනය පෙළ බවට හැරවීම",
      descEn: "Sinhala STT (si-LK)",
      icon: FileText,
    },
    {
      id: "summarizing",
      titleSi: "සාරාංශ වෙමින්",
      titleEn: "Summarizing",
      descSi: "තීරණ සහ ක්‍රියාකාරී පියවර උපුටා ගැනීම",
      descEn: "LLM Extraction",
      icon: Brain,
    },
    {
      id: "completed",
      titleSi: "සූදානම්",
      titleEn: "Ready",
      descSi: "සම්පූර්ණ සටහන සූදානම්",
      descEn: "Ready to review",
      icon: CheckCircle,
    },
  ];

  const getStepState = (stepId: string) => {
    const stepOrder = ["uploading", "transcribing", "summarizing", "completed"];
    const currentIndex = stepOrder.indexOf(currentStep);
    const targetIndex = stepOrder.indexOf(stepId);

    if (currentStep === "failed") return "failed";
    if (targetIndex < currentIndex || currentStep === "completed") return "done";
    if (targetIndex === currentIndex) return "active";
    return "pending";
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 md:p-8 min-h-screen bg-background relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none flex flex-col justify-between">
        <div className="h-64 w-full bg-gradient-to-b from-surface-container-high to-transparent rounded-b-full scale-150 blur-3xl transform -translate-y-1/2" />
        <div className="h-64 w-full bg-gradient-to-t from-secondary-container to-transparent rounded-t-full scale-150 blur-3xl transform translate-y-1/2" />
      </div>

      <main className="w-full max-w-2xl z-10">
        {/* Processing Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-ambient p-6 md:p-10 flex flex-col items-center text-center relative overflow-hidden">
          {/* Subtle Progress Bar on Card Top */}
          <div className="absolute top-0 left-0 h-1.5 bg-surface-variant w-full">
            <div
              className="h-full bg-primary transition-all duration-500 rounded-r-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Header Section */}
          <div className="flex flex-col items-center gap-3 mt-3">
            <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center shadow-inner">
              {currentStep === "completed" ? (
                <Check className="w-8 h-8 text-primary" />
              ) : currentStep === "failed" ? (
                <AlertTriangle className="w-8 h-8 text-error" />
              ) : (
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              )}
            </div>

            <h1 className="font-headline-md text-xl md:text-2xl font-bold text-on-surface">
              {currentStep === "completed"
                ? t("ඔබේ රැස්වීම් සටහන් සූදානම්!", "Your Meeting Notes Are Ready!")
                : t("අපි ඔබේ පටිගත කිරීම සැකසීමට කටයුතු කරමින් සිටිමු", "Processing your meeting recording...")}
            </h1>

            {meetingTitle && (
              <p className="text-sm font-semibold text-primary">
                &ldquo;{meetingTitle}&rdquo;
              </p>
            )}

            <div className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant bg-surface-container-low px-3.5 py-1.5 rounded-full border border-outline-variant/40 mt-1">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {currentStep === "completed"
                  ? t("ක්‍රියාවලිය නිමාවිය", "Completed")
                  : t("මිනිත්තු 1-2ක් පමණ ඉතිරිව ඇත", "~1-2 minutes remaining")}
              </span>
            </div>
          </div>

          {/* Step Tracker */}
          <div className="w-full max-w-xl mt-10">
            <div className="grid grid-cols-4 gap-2 relative">
              {/* Connecting line */}
              <div className="absolute top-6 left-6 right-6 h-0.5 bg-surface-variant -z-10" />

              {steps.map((step) => {
                const state = getStepState(step.id);
                return (
                  <div key={step.id} className="flex flex-col items-center text-center group">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                        state === "done"
                          ? "bg-primary text-on-primary shadow-sm"
                          : state === "active"
                          ? "bg-primary-container text-on-primary-container ring-4 ring-primary/20 animate-pulse shadow-md"
                          : "bg-surface-container text-on-surface-variant/40 border border-outline-variant/60"
                      }`}
                    >
                      {state === "done" ? (
                        <Check className="w-5 h-5 stroke-[2.5]" />
                      ) : state === "active" ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <step.icon className="w-5 h-5" />
                      )}
                    </div>

                    <span
                      className={`text-xs mt-2.5 font-bold ${
                        state === "done" || state === "active"
                          ? "text-primary"
                          : "text-on-surface-variant/60"
                      }`}
                    >
                      {language === "si" ? step.titleSi : step.titleEn}
                    </span>

                    <span className="text-[10px] text-on-surface-variant hidden sm:block mt-0.5 leading-tight opacity-75">
                      {language === "si" ? step.descSi : step.descEn}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status Details / Failure Retry */}
          {currentStep === "failed" ? (
            <div className="mt-8 p-4 bg-error-container/50 border border-error/30 rounded-xl max-w-md w-full text-xs text-error flex flex-col items-center gap-3">
              <p className="font-semibold">{errorMessage || "An error occurred during workflow processing."}</p>
              <button
                onClick={() => router.push("/record")}
                className="px-4 py-2 bg-error text-on-error rounded-lg font-semibold text-xs hover:opacity-90"
              >
                {t("නැවත උත්සාහ කරන්න", "Try Again")}
              </button>
            </div>
          ) : (
            <div className="mt-8 text-xs text-on-surface-variant bg-surface-container-low/70 px-4 py-2.5 rounded-lg border border-outline-variant/30 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span>
                {statusMessage ||
                  t(
                    "Vercel Workflows මගින් Speech-to-Text සහ LLM සාරාංශකරණය ස්වයංක්‍රීයව සිදුවේ.",
                    "Vercel Workflows is executing Speech-to-Text and LLM extraction asynchronously."
                  )}
              </span>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
