import { SpeechToTextService } from "./types";
import { GoogleSpeechToTextProvider } from "./google-stt";
import { MockSpeechToTextProvider } from "./mock-stt";

export * from "./types";
export { GoogleSpeechToTextProvider } from "./google-stt";
export { MockSpeechToTextProvider } from "./mock-stt";

export function getSTTService(): SpeechToTextService {
  const provider = (process.env.STT_PROVIDER || "google").toLowerCase();
  const apiKey = process.env.GOOGLE_SPEECH_API_KEY || process.env.GOOGLE_CLOUD_API_KEY;

  if (provider === "google" && apiKey) {
    return new GoogleSpeechToTextProvider();
  }

  // Fallback to high-quality mock provider if no API key is supplied
  return new MockSpeechToTextProvider();
}
