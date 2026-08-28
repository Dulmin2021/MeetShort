import { SummarizationService } from "./types";
import { GeminiSummarizationProvider } from "./gemini-llm";
import { MockSummarizationProvider } from "./mock-llm";

export * from "./types";
export { GeminiSummarizationProvider } from "./gemini-llm";
export { MockSummarizationProvider } from "./mock-llm";

export function getLLMService(): SummarizationService {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;

  if (apiKey) {
    return new GeminiSummarizationProvider();
  }

  // Fallback to mock LLM provider when key is not set
  return new MockSummarizationProvider();
}
