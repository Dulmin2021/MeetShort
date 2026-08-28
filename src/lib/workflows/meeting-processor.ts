import { memoryDb, getDb } from "@/lib/db";
import { getSTTService } from "@/lib/services/stt";
import { getLLMService } from "@/lib/services/llm";
import { meetings, transcripts, summaries, workflowJobs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export interface ProcessMeetingInput {
  meetingId: string;
  audioUrl?: string;
  audioDuration?: number;
  fileSize?: number;
  fileType?: string;
  includeEnglish?: boolean;
}

export interface WorkflowStepResult {
  step: "uploading" | "transcribing" | "summarizing" | "completed" | "failed";
  success: boolean;
  message: string;
  progress: number;
  data?: any;
  error?: string;
}

export class MeetingProcessorWorkflow {
  private meetingId: string;

  constructor(meetingId: string) {
    this.meetingId = meetingId;
  }

  // Update status across database (Neon or Memory store)
  private async updateWorkflowState(
    step: "uploading" | "transcribing" | "summarizing" | "completed" | "failed",
    progress: number,
    message: string,
    error?: string
  ) {
    const db = getDb();
    const meetingStatus =
      step === "completed" ? "ready" : step === "failed" ? "failed" : step;

    if (db) {
      try {
        await db
          .update(meetings)
          .set({ status: meetingStatus, errorMessage: error || null, updatedAt: new Date() })
          .where(eq(meetings.id, this.meetingId));

        await db
          .update(workflowJobs)
          .set({
            currentStep: step,
            status: step === "completed" ? "completed" : step === "failed" ? "failed" : "running",
            progressPercentage: progress,
            statusMessage: message,
            errorDetails: error || null,
            completedAt: step === "completed" ? new Date() : undefined,
            updatedAt: new Date(),
          })
          .where(eq(workflowJobs.meetingId, this.meetingId));
      } catch (e) {
        console.error("[Workflow] Postgres status update error:", e);
      }
    }

    // Always update memoryDb
    memoryDb.updateMeeting(this.meetingId, {
      status: meetingStatus,
      errorMessage: error || null,
    });
    memoryDb.saveJob({
      meetingId: this.meetingId,
      currentStep: step,
      status: step === "completed" ? "completed" : step === "failed" ? "failed" : "running",
      progressPercentage: progress,
      statusMessage: message,
      errorDetails: error || null,
      completedAt: step === "completed" ? new Date() : null,
    });
  }

  /**
   * Step 1: Validate Audio Metadata & Verify Blob Upload
   */
  async stepValidateAudio(input: Partial<ProcessMeetingInput>): Promise<WorkflowStepResult> {
    await this.updateWorkflowState(
      "uploading",
      25,
      "ශ්‍රව්‍ය ගොනුව පූරණය වී ඇති බව තහවුරු කරමින්... (Verifying audio upload)"
    );

    const meeting = memoryDb.getMeetingById(this.meetingId);
    if (!meeting) {
      throw new Error(`Meeting ${this.meetingId} not found`);
    }

    if (input.audioUrl) {
      memoryDb.updateMeeting(this.meetingId, {
        audioUrl: input.audioUrl,
        audioDuration: input.audioDuration || meeting.audioDuration,
        fileSize: input.fileSize || meeting.fileSize,
        fileType: input.fileType || meeting.fileType,
      });
    }

    return {
      step: "uploading",
      success: true,
      message: "ශ්‍රව්‍ය ගොනුව සාර්ථකව තහවුරු විය (Audio upload verified)",
      progress: 30,
    };
  }

  /**
   * Step 2: Transcribe Sinhala Audio to Text (with Retry logic)
   */
  async stepTranscribeSinhala(maxRetries = 2): Promise<WorkflowStepResult> {
    await this.updateWorkflowState(
      "transcribing",
      50,
      "සිංහල කථනය පෙළ බවට පරිවර්තනය වෙමින් පවතී... (Transcribing Sinhala Speech)"
    );

    const meeting = memoryDb.getMeetingById(this.meetingId);
    const audioUrl = meeting?.audioUrl || undefined;
    const sttService = getSTTService();

    let attempt = 0;
    let lastError: any = null;

    while (attempt <= maxRetries) {
      try {
        const result = await sttService.transcribe(
          { url: audioUrl },
          { languageCode: "si-LK", enableSpeakerDiarization: true }
        );

        // Persist transcript
        memoryDb.saveTranscript({
          meetingId: this.meetingId,
          rawText: result.rawText,
          segments: result.segments,
          language: result.language,
          confidence: result.confidence,
        });

        const db = getDb();
        if (db) {
          try {
            await db.insert(transcripts).values({
              id: `tr_${Date.now()}`,
              meetingId: this.meetingId,
              rawText: result.rawText,
              segments: result.segments,
              language: result.language,
              confidence: result.confidence,
            });
          } catch (e) {
            console.error("[Workflow] Error writing transcript to DB:", e);
          }
        }

        return {
          step: "transcribing",
          success: true,
          message: "පිටපත් කිරීම සාර්ථකයි (Transcription completed)",
          progress: 70,
          data: result,
        };
      } catch (err: any) {
        lastError = err;
        attempt++;
        console.warn(`[Workflow] STT step attempt ${attempt} failed:`, err.message);
        if (attempt <= maxRetries) {
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }
      }
    }

    throw new Error(`Transcription failed after ${maxRetries} retries: ${lastError?.message}`);
  }

  /**
   * Step 3: Summarize Transcript using LLM (with Retry logic)
   */
  async stepSummarizeMeeting(includeEnglish = true, maxRetries = 2): Promise<WorkflowStepResult> {
    await this.updateWorkflowState(
      "summarizing",
      85,
      "වැදගත් කරුණු සහ ක්‍රියාකාරී පියවර සාරාංශ කරමින්... (Extracting Key Decisions & Action Items)"
    );

    const transcript = memoryDb.getTranscriptByMeetingId(this.meetingId);
    if (!transcript || !transcript.rawText) {
      throw new Error("Transcript not found for summarization");
    }

    const llmService = getLLMService();
    let attempt = 0;
    let lastError: any = null;

    while (attempt <= maxRetries) {
      try {
        const summary = await llmService.summarize(transcript.rawText, {
          includeEnglish: includeEnglish,
        });

        // Persist summary
        memoryDb.saveSummary({
          meetingId: this.meetingId,
          language: summary.language,
          keyPoints: summary.keyPoints,
          decisions: summary.decisions,
          actionItems: summary.actionItems,
          openQuestions: summary.openQuestions,
          englishVersion: summary.englishVersion,
        });

        const db = getDb();
        if (db) {
          try {
            await db.insert(summaries).values({
              id: `sum_${Date.now()}`,
              meetingId: this.meetingId,
              language: summary.language,
              keyPoints: summary.keyPoints,
              decisions: summary.decisions,
              actionItems: summary.actionItems,
              openQuestions: summary.openQuestions,
              englishVersion: summary.englishVersion,
            });
          } catch (e) {
            console.error("[Workflow] Error writing summary to DB:", e);
          }
        }

        return {
          step: "summarizing",
          success: true,
          message: "සාරාංශය සකස් කර අවසන් (Summarization completed)",
          progress: 95,
          data: summary,
        };
      } catch (err: any) {
        lastError = err;
        attempt++;
        console.warn(`[Workflow] LLM step attempt ${attempt} failed:`, err.message);
        if (attempt <= maxRetries) {
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }
      }
    }

    throw new Error(`Summarization failed after ${maxRetries} retries: ${lastError?.message}`);
  }

  /**
   * Run entire durable workflow pipeline sequentially
   */
  async executeFullPipeline(input: Partial<ProcessMeetingInput> = {}): Promise<void> {
    try {
      // Step 1: Upload & metadata validation
      await this.stepValidateAudio(input);

      // Step 2: Speech-to-text
      await this.stepTranscribeSinhala();

      // Step 3: LLM Summarization
      await this.stepSummarizeMeeting(input.includeEnglish ?? true);

      // Step 4: Mark Complete
      await this.updateWorkflowState(
        "completed",
        100,
        "සැකසුම් කටයුතු සාර්ථකව අවසන්! (Processing Complete)"
      );
    } catch (err: any) {
      console.error(`[Workflow Pipeline Error for Meeting ${this.meetingId}]:`, err);
      await this.updateWorkflowState(
        "failed",
        0,
        `ක්‍රියාවලිය අසාර්ථක විය: ${err.message || "Unknown error"}`,
        err.message
      );
    }
  }
}
