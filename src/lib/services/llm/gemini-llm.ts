import { GoogleGenerativeAI } from "@google/generative-ai";
import { SummarizationService, SummarizationOptions, SummaryResult } from "./types";

export class GeminiSummarizationProvider implements SummarizationService {
  readonly providerName = "Google Gemini LLM";
  private genAI: GoogleGenerativeAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    }
  }

  async summarize(
    transcriptText: string,
    options: SummarizationOptions = {}
  ): Promise<SummaryResult> {
    if (!this.genAI) {
      console.warn("[Gemini LLM] No GEMINI_API_KEY set. Falling back to mock Sinhala summarizer.");
      const { MockSummarizationProvider } = await import("./mock-llm");
      return new MockSummarizationProvider().summarize(transcriptText, options);
    }

    try {
      const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `
You are an expert meeting note summarizer specializing in Sinhala corporate and professional meetings.
Analyze the following Sinhala meeting transcript and generate a structured JSON summary.

CRITICAL INSTRUCTIONS:
1. Extract the content into 4 clear categories:
   - "keyPoints": Array of 3-5 concise bullet points highlighting core discussion in Sinhala.
   - "decisions": Array of clear, firm decisions agreed upon during the meeting in Sinhala.
   - "actionItems": Array of objects, each containing:
       - "id": a unique string (e.g. "act_1", "act_2")
       - "task": specific action item description in Sinhala
       - "owner": person or role responsible (if mentioned), in Sinhala
       - "dueDate": deadline if mentioned (or null), in Sinhala
       - "completed": false
   - "openQuestions": Array of unresolved questions or follow-up items in Sinhala.

2. ${
  options.includeEnglish !== false
    ? `Also provide an "englishVersion" object containing the exact same 4 fields translated and localized into natural professional English.`
    : ""
}

Return ONLY valid JSON matching this structure with no markdown code fences or backticks:
{
  "language": "si",
  "keyPoints": ["..."],
  "decisions": ["..."],
  "actionItems": [
    { "id": "act_1", "task": "...", "owner": "...", "dueDate": "...", "completed": false }
  ],
  "openQuestions": ["..."],
  "englishVersion": {
    "keyPoints": ["..."],
    "decisions": ["..."],
    "actionItems": [
      { "id": "act_en_1", "task": "...", "owner": "...", "dueDate": "...", "completed": false }
    ],
    "openQuestions": ["..."]
  }
}

TRANSCRIPT TO SUMMARIZE:
${transcriptText}
`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();

      // Clean markdown fences if any
      const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);

      return {
        language: "si",
        keyPoints: parsed.keyPoints || [],
        decisions: parsed.decisions || [],
        actionItems: (parsed.actionItems || []).map((a: any, i: number) => ({
          id: a.id || `act_${i + 1}`,
          task: a.task || "",
          owner: a.owner || undefined,
          dueDate: a.dueDate || undefined,
          completed: false,
        })),
        openQuestions: parsed.openQuestions || [],
        englishVersion: parsed.englishVersion,
      };
    } catch (err: any) {
      console.error("[Gemini LLM] Summarization error, using fallback:", err.message);
      const { MockSummarizationProvider } = await import("./mock-llm");
      return new MockSummarizationProvider().summarize(transcriptText, options);
    }
  }
}
