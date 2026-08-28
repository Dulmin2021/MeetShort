import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

// Persistent memory/local storage fallback for zero-config development
export interface StoredData {
  users: Array<typeof schema.users.$inferSelect>;
  meetings: Array<typeof schema.meetings.$inferSelect>;
  transcripts: Array<typeof schema.transcripts.$inferSelect>;
  summaries: Array<typeof schema.summaries.$inferSelect>;
  workflowJobs: Array<typeof schema.workflowJobs.$inferSelect>;
}

const defaultSeedData: StoredData = {
  users: [
    {
      id: "usr_demo_1",
      name: "කසුන් පෙරේරා (Kasun Perera)",
      email: "demo@sinhalaminutes.lk",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuv", // sample hash for demo
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDn56Xq7PC6BthMRotr25QLzPykbkXKcBRu8i5yZt_AXwsEwaVGD5HVQIn5GezuNltQ4BSKg0_P-I-UWBexd8qedcB-2tumExO4eEzRy_jUbTnUz7cl6DBrZYOfTGCRTm0Onnqtw0akiltHft_YpBYUrfvjVpCxwek1nsozaUrP1g0_6_dp2b_2xgBA2zoMCCv5xUnVJZoQMAYKYyovSOtjSzmYxV7gMr9DW2dDhBWhtHnzGqafimyP",
      role: "user",
      languagePref: "si",
      retentionDays: 30,
      createdAt: new Date("2026-08-01T10:00:00Z"),
      updatedAt: new Date("2026-08-01T10:00:00Z"),
    },
  ],
  meetings: [
    {
      id: "mtg_demo_1",
      userId: "usr_demo_1",
      title: "අලෙවි කණ්ඩායම් හමුවීම (Marketing Team Sync)",
      description: "Q4 අලෙවිකරණ ව්‍යාපාරය සහ නව නිෂ්පාදන දියත් කිරීම පිළිබඳ සාකච්ඡාව.",
      audioUrl: "https://example.com/audio/marketing-sync.mp3",
      audioBlobKey: "audio/marketing-sync.mp3",
      audioDuration: 1845, // ~30 mins
      fileSize: 18500000,
      fileType: "audio/mpeg",
      status: "ready",
      errorMessage: null,
      shareToken: "share_marketing_sync_2026",
      isPublic: true,
      tags: ["අලෙවිකරණය", "සතිපතා", "Q4 Strategy"],
      createdAt: new Date(Date.now() - 2 * 3600 * 1000), // 2 hours ago
      updatedAt: new Date(Date.now() - 2 * 3600 * 1000),
    },
    {
      id: "mtg_demo_2",
      userId: "usr_demo_1",
      title: "නිෂ්පාදන සැලසුම් සාකච්ඡාව (Product Roadmap)",
      description: "නව ජංගම යෙදුමේ UI/UX නිර්මාණ සහ විශේෂාංග ප්‍රමුඛතා සමාලෝචනය.",
      audioUrl: "https://example.com/audio/product-roadmap.mp3",
      audioBlobKey: "audio/product-roadmap.mp3",
      audioDuration: 2540, // ~42 mins
      fileSize: 24500000,
      fileType: "audio/mpeg",
      status: "ready",
      errorMessage: null,
      shareToken: "share_product_roadmap_2026",
      isPublic: false,
      tags: ["නිෂ්පාදනය", "Roadmap", "UI/UX"],
      createdAt: new Date(Date.now() - 26 * 3600 * 1000), // yesterday
      updatedAt: new Date(Date.now() - 26 * 3600 * 1000),
    },
    {
      id: "mtg_demo_3",
      userId: "usr_demo_1",
      title: "තාක්ෂණික සමාලෝචනය (Tech Architecture Review)",
      description: "Cloud Architecture සහ Vercel Serverless සංක්‍රමණය පිළිබඳ තාක්ෂණික විශ්ලේෂණය.",
      audioUrl: "https://example.com/audio/tech-review.mp3",
      audioBlobKey: "audio/tech-review.mp3",
      audioDuration: 1210,
      fileSize: 12000000,
      fileType: "audio/mpeg",
      status: "ready",
      errorMessage: null,
      shareToken: "share_tech_review_2026",
      isPublic: false,
      tags: ["Engineering", "Cloud", "Vercel"],
      createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000),
      updatedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000),
    },
  ],
  transcripts: [
    {
      id: "tr_demo_1",
      meetingId: "mtg_demo_1",
      rawText: "ආයුබෝවන් හැමෝටම, අද අපි රැස්වුණේ Q4 අලෙවිකරණ සැලසුම් සහ නව ප්‍රචාරක වැඩසටහන් ගැන අවසන් තීරණ ගැනීමටයි...",
      segments: [
        {
          id: "seg_1",
          speaker: "කසුන් (කණ්ඩායම් නායක)",
          startTime: 0,
          endTime: 42,
          timestampFormatted: "00:00",
          text: "ආයුබෝවන් හැමෝටම, අද රැස්වීමට ඔබ සැම සාදරයෙන් පිළිගන්නවා. පසුගිය සතියේ අපි කතා කරපු Q4 අලෙවිකරණ ව්‍යාපාරයේ ප්‍රගතිය සමාලෝචනය කරමු.",
        },
        {
          id: "seg_2",
          speaker: "රශ්මි (අලෙවි විධායක)",
          startTime: 43,
          endTime: 125,
          timestampFormatted: "00:43",
          text: "ස්තූතියි කසුන්. සමාජ මාධ්‍ය ප්‍රචාරණ කටයුතු දැනටමත් 80%ක් සූදානම්. වීඩියෝ දැන්වීම් නිර්මාණය අවසන් කරලා තියෙන්නේ. ලබන සඳුදා සිට Facebook සහ LinkedIn වල කැම්පේන් එක පටන් ගන්න පුළුවන්.",
        },
        {
          id: "seg_3",
          speaker: "දිනේෂ් (නිර්මාණ ප්‍රධානී)",
          startTime: 126,
          endTime: 198,
          timestampFormatted: "02:06",
          text: "සිංහල මාධ්‍ය දැන්වීම් වල අකුරු හැඩතල (Sinhala Typography) සහ වර්ණ සංයෝජන ඉතාම පැහැදිලිව සකස් කළා. ලාංකීය පාරිභෝගිකයින්ට ඉතා ආකර්ෂණීය වේවි.",
        },
        {
          id: "seg_4",
          speaker: "කසුන් (කණ්ඩායම් නායක)",
          startTime: 199,
          endTime: 275,
          timestampFormatted: "03:19",
          text: "ඉතාම විශිෂ්ටයි. එසේනම් අපි රුපියල් මිලියන 1.5 ක මූලික දැන්වීම් අයවැය අනුමත කරමු. ඊළඟට අපේ පාරිභෝගික සහාය කණ්ඩායම මේ සඳහා සූදානම්ද?",
        },
        {
          id: "seg_5",
          speaker: "චතුරිකා (සේවා කළමනාකරු)",
          startTime: 276,
          endTime: 360,
          timestampFormatted: "04:36",
          text: "ඔව්, කණ්ඩායමට අවශ්‍ය ප්‍රශ්නෝත්තර (FAQs) ලේඛනය සකස් කරලා තියෙන්නේ. නමුත් සජීවී ඇමතුම් සඳහා තවත් නියෝජිතයින් දෙදෙනෙක් පුහුණු කළ යුතුයි.",
        },
      ],
      language: "si-LK",
      confidence: 96,
      createdAt: new Date("2026-08-28T10:00:00Z"),
      updatedAt: new Date("2026-08-28T10:00:00Z"),
    },
  ],
  summaries: [
    {
      id: "sum_demo_1",
      meetingId: "mtg_demo_1",
      language: "si",
      keyPoints: [
        "Q4 අලෙවිකරණ ව්‍යාපාරය ලබන සඳුදා ආරම්භ කිරීමට සියලු පාර්ශ්ව එකඟ විය.",
        "සමාජ මාධ්‍ය වීඩියෝ සහ සිංහල දැන්වීම් නිර්මාණ කටයුතු සාර්ථකව අවසන් කර ඇත.",
        "පාරිභෝගික සහාය කණ්ඩායම සඳහා වැඩිදුර පුහුණුවක් ලබාදීමට තීරණය විය.",
      ],
      decisions: [
        "Q4 සමාජ මාධ්‍ය ප්‍රචාරණ ව්‍යාපාරය සඳහා රුපියල් මිලියන 1.5 ක අයවැය අනුමත කරන ලදී.",
        "ප්‍රධාන ප්‍රචාරණ මාධ්‍ය ලෙස Facebook, Instagram සහ LinkedIn යොදාගැනීමට තීරණය විය.",
      ],
      actionItems: [
        {
          id: "act_1",
          task: "සමාජ මාධ්‍ය දැන්වීම් කාලසටහන අවසන් කර දැන්වීම් ගිණුම් සක්‍රිය කිරීම",
          owner: "රශ්මි",
          dueDate: "ලබන සිකුරාදා",
          completed: false,
        },
        {
          id: "act_2",
          task: "පාරිභෝගික සේවා නියෝජිතයින් දෙදෙනා සඳහා ප්‍රශ්නෝත්තර පුහුණුව ලබාදීම",
          owner: "චතුරිකා",
          dueDate: "හෙට පස්වරු 3:00",
          completed: false,
        },
        {
          id: "act_3",
          task: "අලෙවිකරණ කාර්ය සාධන විශ්ලේෂණ Dashboard එක සකස් කිරීම",
          owner: "කසුන්",
          dueDate: "ලබන සඳුදා",
          completed: true,
        },
      ],
      openQuestions: [
        "රූපවාහිනී හෝ ගුවන්විදුලි දැන්වීම් සඳහා අමතර අයවැයක් වෙන්කිරීම සුදුසුද?",
        "ප්‍රචාරණයේ පළමු සතියේ ප්‍රතිචාර මත පදනම්ව අයවැය සංශෝධනය කරන්නේ කෙසේද?",
      ],
      englishVersion: {
        keyPoints: [
          "Agreed to launch the Q4 marketing campaign next Monday.",
          "Social media video ads and Sinhala typography assets are completed.",
          "Identified need for customer support rep training ahead of launch.",
        ],
        decisions: [
          "Approved LKR 1.5 Million advertising budget for Q4 digital campaign.",
          "Selected Facebook, Instagram, and LinkedIn as primary acquisition channels.",
        ],
        actionItems: [
          {
            id: "act_en_1",
            task: "Finalize social ads calendar and configure ad accounts",
            owner: "Rashmi",
            dueDate: "Next Friday",
            completed: false,
          },
          {
            id: "act_en_2",
            task: "Conduct FAQ training for 2 support representatives",
            owner: "Chathurika",
            dueDate: "Tomorrow 3:00 PM",
            completed: false,
          },
          {
            id: "act_en_3",
            task: "Set up campaign analytics tracking dashboard",
            owner: "Kasun",
            dueDate: "Next Monday",
            completed: true,
          },
        ],
        openQuestions: [
          "Should an additional budget be allocated for TV/Radio broadcasts?",
          "What criteria will determine ad budget scale-up after week 1 results?",
        ],
      },
      createdAt: new Date("2026-08-28T10:05:00Z"),
      updatedAt: new Date("2026-08-28T10:05:00Z"),
    },
  ],
  workflowJobs: [],
};

// In-memory data store singleton
class MemoryStore {
  private data: StoredData = defaultSeedData;

  getData(): StoredData {
    return this.data;
  }

  // Users
  getUserByEmail(email: string) {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  getUserById(id: string) {
    return this.data.users.find((u) => u.id === id) || null;
  }

  createUser(user: Omit<typeof schema.users.$inferInsert, "id"> & { id?: string }) {
    const newUser: typeof schema.users.$inferSelect = {
      id: user.id || `usr_${Date.now()}`,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash ?? null,
      image: user.image ?? null,
      role: user.role ?? "user",
      languagePref: user.languagePref ?? "si",
      retentionDays: user.retentionDays ?? 30,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.data.users.push(newUser);
    return newUser;
  }

  // Meetings
  getMeetings(userId?: string) {
    if (!userId) return this.data.meetings.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return this.data.meetings
      .filter((m) => m.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getMeetingById(id: string) {
    return this.data.meetings.find((m) => m.id === id) || null;
  }

  getMeetingByShareToken(token: string) {
    return this.data.meetings.find((m) => m.shareToken === token && m.isPublic) || null;
  }

  createMeeting(meeting: Omit<typeof schema.meetings.$inferInsert, "id"> & { id?: string }) {
    const newMeeting: typeof schema.meetings.$inferSelect = {
      id: meeting.id || `mtg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId: meeting.userId,
      title: meeting.title,
      description: meeting.description ?? null,
      audioUrl: meeting.audioUrl ?? null,
      audioBlobKey: meeting.audioBlobKey ?? null,
      audioDuration: meeting.audioDuration ?? 0,
      fileSize: meeting.fileSize ?? 0,
      fileType: meeting.fileType ?? "audio/mpeg",
      status: meeting.status ?? "uploading",
      errorMessage: meeting.errorMessage ?? null,
      shareToken: meeting.shareToken ?? `share_${Math.random().toString(36).substring(2, 12)}`,
      isPublic: meeting.isPublic ?? false,
      tags: meeting.tags ?? [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.data.meetings.unshift(newMeeting);
    return newMeeting;
  }

  updateMeeting(id: string, updates: Partial<typeof schema.meetings.$inferSelect>) {
    const index = this.data.meetings.findIndex((m) => m.id === id);
    if (index === -1) return null;
    this.data.meetings[index] = {
      ...this.data.meetings[index],
      ...updates,
      updatedAt: new Date(),
    };
    return this.data.meetings[index];
  }

  deleteMeeting(id: string) {
    this.data.meetings = this.data.meetings.filter((m) => m.id !== id);
    this.data.transcripts = this.data.transcripts.filter((t) => t.meetingId !== id);
    this.data.summaries = this.data.summaries.filter((s) => s.meetingId !== id);
    this.data.workflowJobs = this.data.workflowJobs.filter((w) => w.meetingId !== id);
    return true;
  }

  // Transcripts
  getTranscriptByMeetingId(meetingId: string) {
    return this.data.transcripts.find((t) => t.meetingId === meetingId) || null;
  }

  saveTranscript(transcript: Omit<typeof schema.transcripts.$inferInsert, "id"> & { id?: string }) {
    const existing = this.getTranscriptByMeetingId(transcript.meetingId);
    if (existing) {
      existing.rawText = transcript.rawText;
      existing.segments = transcript.segments || [];
      existing.updatedAt = new Date();
      return existing;
    }
    const newTr: typeof schema.transcripts.$inferSelect = {
      id: transcript.id || `tr_${Date.now()}`,
      meetingId: transcript.meetingId,
      rawText: transcript.rawText,
      segments: transcript.segments || [],
      language: transcript.language || "si-LK",
      confidence: transcript.confidence || 95,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.data.transcripts.push(newTr);
    return newTr;
  }

  // Summaries
  getSummaryByMeetingId(meetingId: string) {
    return this.data.summaries.find((s) => s.meetingId === meetingId) || null;
  }

  saveSummary(summary: Omit<typeof schema.summaries.$inferInsert, "id"> & { id?: string }) {
    const index = this.data.summaries.findIndex((s) => s.meetingId === summary.meetingId);
    const newSum: typeof schema.summaries.$inferSelect = {
      id: summary.id || `sum_${Date.now()}`,
      meetingId: summary.meetingId,
      language: summary.language || "si",
      keyPoints: summary.keyPoints || [],
      decisions: summary.decisions || [],
      actionItems: summary.actionItems || [],
      openQuestions: summary.openQuestions || [],
      englishVersion: summary.englishVersion || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    if (index !== -1) {
      this.data.summaries[index] = { ...this.data.summaries[index], ...newSum, updatedAt: new Date() };
      return this.data.summaries[index];
    }
    this.data.summaries.push(newSum);
    return newSum;
  }

  // Workflow Jobs
  getJobByMeetingId(meetingId: string) {
    return this.data.workflowJobs.find((j) => j.meetingId === meetingId) || null;
  }

  saveJob(job: Omit<typeof schema.workflowJobs.$inferInsert, "id"> & { id?: string }) {
    const index = this.data.workflowJobs.findIndex((j) => j.meetingId === job.meetingId);
    const newJob: typeof schema.workflowJobs.$inferSelect = {
      id: job.id || `job_${Date.now()}`,
      meetingId: job.meetingId,
      currentStep: job.currentStep || "uploading",
      status: job.status || "pending",
      progressPercentage: job.progressPercentage || 0,
      statusMessage: job.statusMessage || null,
      errorDetails: job.errorDetails || null,
      retryCount: job.retryCount || 0,
      startedAt: new Date(),
      completedAt: job.completedAt || null,
      updatedAt: new Date(),
    };
    if (index !== -1) {
      this.data.workflowJobs[index] = { ...this.data.workflowJobs[index], ...newJob, updatedAt: new Date() };
      return this.data.workflowJobs[index];
    }
    this.data.workflowJobs.push(newJob);
    return newJob;
  }
}

// Global singleton to preserve in-memory state during hot reloading in dev
const globalForDb = globalThis as unknown as {
  memoryStore?: MemoryStore;
};

export const memoryDb = globalForDb.memoryStore || new MemoryStore();
if (process.env.NODE_ENV !== "production") {
  globalForDb.memoryStore = memoryDb;
}

// Neon database connection when DATABASE_URL is provided
export const getDb = () => {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith("postgres")) {
    const sql = neon(process.env.DATABASE_URL);
    return drizzle(sql, { schema });
  }
  return null;
};
