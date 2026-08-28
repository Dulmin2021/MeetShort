import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { memoryDb } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "usr_demo_1";

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query")?.toLowerCase() || "";
    const tag = searchParams.get("tag")?.toLowerCase() || "";
    const status = searchParams.get("status") || "";

    let allMeetings = memoryDb.getMeetings(userId);

    if (query) {
      allMeetings = allMeetings.filter((m) => {
        const titleMatch = m.title.toLowerCase().includes(query);
        const descMatch = m.description?.toLowerCase().includes(query);
        const transcript = memoryDb.getTranscriptByMeetingId(m.id);
        const transcriptMatch = transcript?.rawText?.toLowerCase().includes(query);
        const summary = memoryDb.getSummaryByMeetingId(m.id);
        const summaryMatch =
          summary?.keyPoints?.some((k) => k.toLowerCase().includes(query)) ||
          summary?.decisions?.some((d) => d.toLowerCase().includes(query));
        return titleMatch || descMatch || transcriptMatch || summaryMatch;
      });
    }

    if (tag) {
      allMeetings = allMeetings.filter((m) =>
        (m.tags as string[] | undefined)?.some((t) => t.toLowerCase() === tag)
      );
    }

    if (status) {
      allMeetings = allMeetings.filter((m) => m.status === status);
    }

    // Attach brief summary preview to each meeting
    const meetingsWithPreviews = allMeetings.map((m) => {
      const summary = memoryDb.getSummaryByMeetingId(m.id);
      const job = memoryDb.getJobByMeetingId(m.id);
      return {
        ...m,
        previewKeyPoints: summary?.keyPoints?.slice(0, 2) || [],
        actionItemsCount: summary?.actionItems?.length || 0,
        jobStatus: job,
      };
    });

    return NextResponse.json({ meetings: meetingsWithPreviews });
  } catch (error: any) {
    console.error("[Meetings List API Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch meetings" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "usr_demo_1";

    const body = await request.json();
    const { title, description, audioUrl, audioDuration, fileSize, fileType, tags } = body;

    const newMeeting = memoryDb.createMeeting({
      userId,
      title: title || `නව රැස්වීම (${new Date().toLocaleDateString("si-LK")})`,
      description: description || null,
      audioUrl: audioUrl || null,
      audioDuration: audioDuration || 0,
      fileSize: fileSize || 0,
      fileType: fileType || "audio/webm",
      status: "uploading",
      tags: tags || [],
    });

    return NextResponse.json({ meeting: newMeeting }, { status: 201 });
  } catch (error: any) {
    console.error("[Create Meeting API Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create meeting" },
      { status: 500 }
    );
  }
}
