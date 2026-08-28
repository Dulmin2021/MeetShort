import { ActionItem, LocalizedSummaryData } from "@/lib/db/schema";

export interface SummarizationOptions {
  includeEnglish?: boolean;
  meetingTitle?: string;
  targetLength?: "concise" | "detailed";
}

export interface SummaryResult {
  language: string;
  keyPoints: string[];
  decisions: string[];
  actionItems: ActionItem[];
  openQuestions: string[];
  englishVersion?: LocalizedSummaryData;
}

export interface SummarizationService {
  readonly providerName: string;
  summarize(
    transcriptText: string,
    options?: SummarizationOptions
  ): Promise<SummaryResult>;
}
