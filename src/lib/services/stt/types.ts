import { TranscriptSegment } from "@/lib/db/schema";

export interface STTOptions {
  languageCode?: string; // default "si-LK"
  enableSpeakerDiarization?: boolean;
  maxSpeakers?: number;
  audioDurationSeconds?: number;
}

export interface STTResult {
  rawText: string;
  segments: TranscriptSegment[];
  language: string;
  confidence: number;
}

export interface SpeechToTextService {
  readonly providerName: string;
  transcribe(audioSource: { url?: string; buffer?: Buffer; filename?: string }, options?: STTOptions): Promise<STTResult>;
}
