import { pgTable, text, timestamp, integer, boolean, jsonb, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  image: text("image"),
  role: text("role").default("user"),
  languagePref: text("language_pref").default("si"), // 'si' | 'en'
  retentionDays: integer("retention_days").default(30), // 7, 30, 90, 0 (forever)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const meetings = pgTable("meetings", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  audioUrl: text("audio_url"),
  audioBlobKey: text("audio_blob_key"),
  audioDuration: integer("audio_duration").default(0), // in seconds
  fileSize: integer("file_size").default(0), // in bytes
  fileType: text("file_type"),
  status: text("status").default("uploading").notNull(), // 'uploading' | 'transcribing' | 'summarizing' | 'ready' | 'failed'
  errorMessage: text("error_message"),
  shareToken: text("share_token").unique(),
  isPublic: boolean("is_public").default(false),
  tags: jsonb("tags").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export interface TranscriptSegment {
  id: string;
  speaker: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  timestampFormatted: string; // e.g. "00:01:23"
  text: string;
}

export const transcripts = pgTable("transcripts", {
  id: text("id").primaryKey(),
  meetingId: text("meeting_id").notNull().references(() => meetings.id, { onDelete: "cascade" }),
  rawText: text("raw_text").notNull(),
  segments: jsonb("segments").$type<TranscriptSegment[]>().default([]),
  language: text("language").default("si-LK"),
  confidence: integer("confidence").default(95),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export interface ActionItem {
  id: string;
  task: string;
  owner?: string;
  dueDate?: string;
  completed: boolean;
}

export interface LocalizedSummaryData {
  keyPoints: string[];
  decisions: string[];
  actionItems: ActionItem[];
  openQuestions: string[];
}

export const summaries = pgTable("summaries", {
  id: text("id").primaryKey(),
  meetingId: text("meeting_id").notNull().references(() => meetings.id, { onDelete: "cascade" }),
  language: text("language").default("si"),
  keyPoints: jsonb("key_points").$type<string[]>().default([]),
  decisions: jsonb("decisions").$type<string[]>().default([]),
  actionItems: jsonb("action_items").$type<ActionItem[]>().default([]),
  openQuestions: jsonb("open_questions").$type<string[]>().default([]),
  englishVersion: jsonb("english_version").$type<LocalizedSummaryData>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workflowJobs = pgTable("workflow_jobs", {
  id: text("id").primaryKey(),
  meetingId: text("meeting_id").notNull().references(() => meetings.id, { onDelete: "cascade" }),
  currentStep: text("current_step").default("uploading").notNull(), // 'uploading' | 'transcribing' | 'summarizing' | 'completed' | 'failed'
  status: text("status").default("pending").notNull(), // 'pending' | 'running' | 'completed' | 'failed'
  progressPercentage: integer("progress_percentage").default(0),
  statusMessage: text("status_message"),
  errorDetails: text("error_details"),
  retryCount: integer("retry_count").default(0),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
