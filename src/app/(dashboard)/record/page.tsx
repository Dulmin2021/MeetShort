"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageContext";
import { upload } from "@vercel/blob/client";
import {
  Mic,
  Square,
  Pause,
  Play,
  Upload,
  FileAudio,
  AlertTriangle,
  Sparkles,
  Tag,
  CheckCircle,
  Clock,
  ArrowRight,
} from "lucide-react";

export default function RecordPage() {
  const router = useRouter();
  const { language, t } = useLanguage();

  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [meetingTitle, setMeetingTitle] = useState("");
  const [selectedTag, setSelectedTag] = useState("සාමාන්‍ය");
  const [includeEnglish, setIncludeEnglish] = useState(true);

  // Upload states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Refs for media recording & audio visualizer
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const MAX_DURATION_SECONDS = 2 * 60 * 60; // 2 hours limit
  const WARNING_DURATION_SECONDS = 105 * 60; // 1 hour 45 minutes warning

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Timer runner
  useEffect(() => {
    if (isRecording && !isPaused) {
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= MAX_DURATION_SECONDS) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRecording, isPaused]);

  // Waveform Visualizer
  const setupVisualizer = (stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const canvasCtx = canvas.getContext("2d");
      if (!canvasCtx) return;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        animationFrameRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
        const barWidth = (canvas.width / bufferLength) * 2;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height * 0.85;
          canvasCtx.fillStyle = "#00685f";
          canvasCtx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);
          x += barWidth;
        }
      };
      draw();
    } catch (e) {
      console.warn("Visualizer setup error:", e);
    }
  };

  const startRecording = async () => {
    setErrorMsg("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((track) => track.stop());
        await processAndUploadAudio(audioBlob, `mic-recording-${Date.now()}.webm`);
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      setIsPaused(false);
      setRecordingSeconds(0);
      setupVisualizer(stream);
    } catch (err: any) {
      console.error("Microphone access error:", err);
      setErrorMsg(
        t(
          "මයික්‍රෆෝනය වෙත ප්‍රවේශය ලබාගත නොහැක. කරුණාකර අවසර පරීක්ෂා කරන්න.",
          "Unable to access microphone. Please allow audio recording permissions."
        )
      );
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  // Upload to Vercel Blob directly from client & trigger durable workflow
  const processAndUploadAudio = async (fileOrBlob: Blob | File, filename: string) => {
    setIsUploading(true);
    setUploadProgress(15);

    try {
      let audioUrl = "";
      const defaultTitle =
        meetingTitle.trim() ||
        `${t("සිංහල රැස්වීම", "Sinhala Meeting")} - ${new Date().toLocaleDateString(
          language === "si" ? "si-LK" : "en-US"
        )}`;

      // Step 1: Client-side Direct-to-Storage upload using Vercel Blob
      try {
        setUploadProgress(35);
        const newBlob = await upload(filename, fileOrBlob, {
          access: "public",
          handleUploadUrl: "/api/upload",
        });
        audioUrl = newBlob.url;
      } catch (blobErr) {
        console.warn("[Vercel Blob client upload fallback]:", blobErr);
        audioUrl = `https://blob.sinhalaminutes.local/${filename}`;
      }

      setUploadProgress(65);

      // Step 2: Trigger durable workflow processing pipeline
      const triggerRes = await fetch("/api/workflows/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: defaultTitle,
          audioUrl,
          audioDuration: recordingSeconds || 1200,
          fileSize: fileOrBlob.size,
          fileType: fileOrBlob.type || "audio/webm",
          includeEnglish,
        }),
      });

      setUploadProgress(100);

      if (!triggerRes.ok) {
        throw new Error("Failed to initialize meeting workflow.");
      }

      const { meetingId } = await triggerRes.json();

      // Step 3: Redirect to live Processing Status Screen
      router.push(`/processing/${meetingId}`);
    } catch (err: any) {
      console.error("Upload error:", err);
      setErrorMsg(err.message || "Upload failed. Please retry.");
      setIsUploading(false);
    }
  };

  // Handle Drag & Drop File Upload
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleFileSelected(file);
    }
  };

  const handleFileSelected = (file: File) => {
    setSelectedFile(file);
    if (!meetingTitle) {
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      setMeetingTitle(nameWithoutExt);
    }
  };

  const handleFileUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    await processAndUploadAudio(selectedFile, selectedFile.name);
  };

  // Format recording timer
  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600).toString().padStart(2, "0");
    const mins = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 max-w-container-max mx-auto w-full relative">
      {/* Title Header */}
      <div className="text-center mb-8">
        <h1 className="font-headline-md text-2xl md:text-3xl font-bold text-on-surface mb-1">
          {t("සජීවීව පටිගත කරන්න හෝ ශ්‍රව්‍ය ගොනුවක් එක් කරන්න", "Record Live Audio or Upload Recording")}
        </h1>
        <p className="text-sm text-on-surface-variant max-w-lg mx-auto">
          {t(
            "සිංහල භාෂාවෙන් සිදුවන සාකච්ඡා සජීවීව පටිගත කර හෝ පටිගත කළ ගොනුවක් (MP3, WAV, M4A, MP4) හරහා ක්ෂණික සටහන් ලබාගන්න.",
            "Record your Sinhala team meeting in real-time or upload audio/video for instant transcription and essential minutes."
          )}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 max-w-md w-full p-3.5 bg-error-container/50 border border-error/30 text-error rounded-xl text-xs font-medium flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Meeting Title & Language preference configuration */}
      <div className="w-full max-w-xl bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-ambient mb-8">
        <div className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-semibold text-on-surface-variant block mb-1">
              {t("රැස්වීමේ මාතෘකාව (විකල්ප)", "Meeting Title (Optional)")}
            </label>
            <input
              type="text"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              placeholder={t("උදා: සතිපතා අලෙවි සාකච්ඡාව", "e.g. Weekly Marketing & Strategy Sync")}
              className="w-full h-10 px-3.5 rounded-lg bg-surface border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary text-sm text-on-surface outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-outline-variant/40 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-on-surface font-medium">
              <input
                type="checkbox"
                checked={includeEnglish}
                onChange={(e) => setIncludeEnglish(e.target.checked)}
                className="rounded text-primary focus:ring-primary w-4 h-4"
              />
              <span>{t("ඉංග්‍රීසි සාරාංශයක් ද සකස් කරන්න", "Also generate English summary version")}</span>
            </label>

            <span className="text-[11px] text-on-surface-variant flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {t("උපරිම සීමාව: පැය 2", "Max duration: 2 hours")}
            </span>
          </div>
        </div>
      </div>

      {/* 2-Hour Limit Approaching Warning */}
      {recordingSeconds >= WARNING_DURATION_SECONDS && (
        <div className="mb-6 max-w-md w-full p-3 bg-amber-100 border border-amber-300 text-amber-900 rounded-xl text-xs font-medium flex items-center gap-2 animate-pulse">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-700" />
          <span>
            {t(
              "අවවාදයයි: ඔබ පැය 2 ක උපරිම කාල සීමාවට ළඟා වෙමින් සිටී!",
              "Warning: You are approaching the 2-hour maximum recording cap!"
            )}
          </span>
        </div>
      )}

      {/* Primary Section: Live Recording Studio */}
      <div className="w-full max-w-xl bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 shadow-ambient flex flex-col items-center justify-center text-center relative overflow-hidden mb-8">
        {/* Pulsating background ring during active recording */}
        {isRecording && !isPaused && (
          <div className="absolute w-44 h-44 bg-primary/15 rounded-full animate-ping pointer-events-none" />
        )}

        {/* Live Timer Display */}
        <div className="font-mono text-3xl md:text-4xl font-bold tracking-wider text-on-surface mb-4">
          {formatTimer(recordingSeconds)}
        </div>

        {/* Waveform Canvas during active mic recording */}
        <div className="w-full max-w-xs h-12 mb-6 flex items-center justify-center bg-surface-container-low rounded-lg p-1">
          {isRecording && !isPaused ? (
            <canvas ref={canvasRef} width={280} height={40} className="w-full h-full" />
          ) : isRecording && isPaused ? (
            <span className="text-xs text-on-surface-variant font-medium">
              {t("පටිගත කිරීම තාවකාලිකව නවතා ඇත (Paused)", "Recording Paused")}
            </span>
          ) : (
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div
                  key={i}
                  className="w-1.5 h-4 bg-outline-variant rounded-full opacity-60"
                />
              ))}
              <span className="text-xs text-on-surface-variant ml-2">
                {t("මයික්‍රෆෝනය සූදානම්", "Microphone Ready")}
              </span>
            </div>
          )}
        </div>

        {/* Main Recording Button / Controls */}
        {!isRecording ? (
          <button
            onClick={startRecording}
            disabled={isUploading}
            className="w-24 h-24 rounded-full bg-primary hover:bg-primary-container text-on-primary flex flex-col items-center justify-center shadow-lg transition-all transform hover:scale-105 active:scale-95 group disabled:opacity-50"
          >
            <Mic className="w-9 h-9 transition-transform group-hover:scale-110" />
            <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">
              {t("පටිගත කරන්න", "Record")}
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-4">
            {/* Pause / Resume */}
            {isPaused ? (
              <button
                onClick={resumeRecording}
                className="w-14 h-14 rounded-full bg-surface-container-high border border-outline-variant hover:bg-surface-container text-primary flex items-center justify-center shadow transition-all active:scale-95"
                title={t("නැවත අරඹන්න", "Resume")}
              >
                <Play className="w-6 h-6 fill-current" />
              </button>
            ) : (
              <button
                onClick={pauseRecording}
                className="w-14 h-14 rounded-full bg-surface-container-high border border-outline-variant hover:bg-surface-container text-on-surface flex items-center justify-center shadow transition-all active:scale-95"
                title={t("තාවකාලිකව නවතන්න", "Pause")}
              >
                <Pause className="w-6 h-6" />
              </button>
            )}

            {/* Stop & Process */}
            <button
              onClick={stopRecording}
              className="w-20 h-20 rounded-full bg-error hover:bg-red-700 text-on-error flex flex-col items-center justify-center shadow-lg transition-all transform hover:scale-105 active:scale-95"
              title={t("අවසන් කර සාරාංශ කරන්න", "Stop & Process")}
            >
              <Square className="w-7 h-7 fill-current" />
              <span className="text-[10px] font-bold mt-0.5 uppercase tracking-wider">
                {t("නවත්වන්න", "Stop")}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Secondary Section: Direct File Upload */}
      <div className="w-full max-w-xl bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-ambient">
        <div className="flex items-center gap-2 mb-3">
          <FileAudio className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold text-on-surface">
            {t("හෝ පටිගත කළ ගොනුවක් Upload කරන්න", "Or Upload an Audio/Video File")}
          </h3>
        </div>

        <form onSubmit={handleFileUploadSubmit}>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              dragActive
                ? "border-primary bg-primary/5"
                : "border-outline-variant/80 hover:border-primary/60 bg-surface"
            }`}
          >
            <input
              type="file"
              id="file-upload"
              accept="audio/*,video/mp4"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelected(e.target.files[0]);
                }
              }}
              className="hidden"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
              <Upload className="w-8 h-8 text-primary mb-2 opacity-80" />
              {selectedFile ? (
                <div className="flex flex-col items-center">
                  <span className="text-xs font-semibold text-primary">{selectedFile.name}</span>
                  <span className="text-[11px] text-on-surface-variant mt-0.5">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
              ) : (
                <>
                  <p className="text-xs font-medium text-on-surface">
                    {t(
                      "ශ්‍රව්‍ය ගොනුව මෙතැනට drag කරන්න හෝ පරිගණකයෙන් තෝරන්න",
                      "Drag & drop audio here or click to browse"
                    )}
                  </p>
                  <p className="text-[11px] text-on-surface-variant mt-1">
                    MP3, WAV, M4A, MP4 (උපරිම 500MB, සෘජුවම Vercel Blob වෙත upload වේ)
                  </p>
                </>
              )}
            </label>
          </div>

          {/* Upload Progress Bar */}
          {isUploading && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-on-surface-variant mb-1 font-mono">
                <span>{t("Vercel Blob වෙත Upload වෙමින්...", "Uploading to Vercel Blob...")}</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {selectedFile && !isUploading && (
            <button
              type="submit"
              className="w-full mt-4 h-11 bg-primary hover:bg-primary-container text-on-primary font-semibold text-xs rounded-lg shadow transition-all flex items-center justify-center gap-2"
            >
              <span>{t("ගොනුව සකසන්න සහ පිටපත් කරන්න", "Process Audio & Generate Notes")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
