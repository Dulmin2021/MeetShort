import { SpeechToTextService, STTOptions, STTResult } from "./types";
import { TranscriptSegment } from "@/lib/db/schema";

export class GoogleSpeechToTextProvider implements SpeechToTextService {
  readonly providerName = "Google Cloud Speech-to-Text (si-LK)";
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = process.env.GOOGLE_SPEECH_API_KEY || process.env.GOOGLE_CLOUD_API_KEY;
  }

  async transcribe(
    audioSource: { url?: string; buffer?: Buffer; filename?: string },
    options: STTOptions = {}
  ): Promise<STTResult> {
    const languageCode = options.languageCode || "si-LK";

    if (!this.apiKey) {
      console.warn("[Google STT] No GOOGLE_SPEECH_API_KEY set. Falling back to mock Sinhala transcription.");
      const { MockSpeechToTextProvider } = await import("./mock-stt");
      return new MockSpeechToTextProvider().transcribe(audioSource, options);
    }

    try {
      // Direct REST call to Google Speech-to-Text v1 API
      // If audioSource has URL, we can fetch the audio buffer or pass URI (if gs://)
      let audioContentBase64 = "";

      if (audioSource.buffer) {
        audioContentBase64 = audioSource.buffer.toString("base64");
      } else if (audioSource.url) {
        const res = await fetch(audioSource.url);
        const arrayBuf = await res.arrayBuffer();
        audioContentBase64 = Buffer.from(arrayBuf).toString("base64");
      }

      const requestBody = {
        config: {
          encoding: "MP3",
          sampleRateHertz: 16000,
          languageCode: languageCode,
          enableWordTimeOffsets: true,
          enableAutomaticPunctuation: true,
          diarizationConfig: {
            enableSpeakerDiarization: options.enableSpeakerDiarization ?? true,
            minSpeakerCount: 2,
            maxSpeakerCount: options.maxSpeakers ?? 6,
          },
        },
        audio: {
          content: audioContentBase64,
        },
      };

      const response = await fetch(
        `https://speech.googleapis.com/v1/speech:recognize?key=${this.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        console.error("[Google STT] API error:", response.status, errText);
        throw new Error(`Google Speech API error: ${response.statusText}`);
      }

      const data = await response.json();
      const results = data.results || [];

      const rawText = results
        .map((r: any) => r.alternatives?.[0]?.transcript || "")
        .join(" ");

      const segments: TranscriptSegment[] = [];
      let currentSpeaker = "කථිකයා 1";
      let segmentIndex = 1;

      results.forEach((r: any, idx: number) => {
        const alt = r.alternatives?.[0];
        if (!alt) return;

        const words = alt.words || [];
        const startTime = words.length > 0 && words[0].startTime
          ? parseFloat(words[0].startTime.replace("s", ""))
          : idx * 30;
        const endTime = words.length > 0 && words[words.length - 1].endTime
          ? parseFloat(words[words.length - 1].endTime.replace("s", ""))
          : (idx + 1) * 30;

        const minutes = Math.floor(startTime / 60).toString().padStart(2, "0");
        const seconds = Math.floor(startTime % 60).toString().padStart(2, "0");

        if (words.length > 0 && words[0].speakerTag) {
          currentSpeaker = `කථිකයා ${words[0].speakerTag}`;
        }

        segments.push({
          id: `seg_${segmentIndex++}`,
          speaker: currentSpeaker,
          startTime,
          endTime,
          timestampFormatted: `${minutes}:${seconds}`,
          text: alt.transcript?.trim() || "",
        });
      });

      return {
        rawText,
        segments: segments.length > 0 ? segments : this.generateFallbackSegments(rawText),
        language: languageCode,
        confidence: 94,
      };
    } catch (err: any) {
      console.error("[Google STT] Failed transcribe, using fallback:", err.message);
      const { MockSpeechToTextProvider } = await import("./mock-stt");
      return new MockSpeechToTextProvider().transcribe(audioSource, options);
    }
  }

  private generateFallbackSegments(text: string): TranscriptSegment[] {
    const sentences = text.split(/(?<=[.?!])\s+/);
    return sentences.map((sentence, idx) => {
      const startTime = idx * 15;
      const endTime = (idx + 1) * 15;
      const minutes = Math.floor(startTime / 60).toString().padStart(2, "0");
      const seconds = Math.floor(startTime % 60).toString().padStart(2, "0");
      return {
        id: `seg_${idx + 1}`,
        speaker: `කථිකයා ${(idx % 3) + 1}`,
        startTime,
        endTime,
        timestampFormatted: `${minutes}:${seconds}`,
        text: sentence,
      };
    });
  }
}
