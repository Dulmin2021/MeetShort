import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { memoryDb } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const meeting = memoryDb.getMeetingById(id);

    if (!meeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    const transcript = memoryDb.getTranscriptByMeetingId(id);
    const summary = memoryDb.getSummaryByMeetingId(id);
    const job = memoryDb.getJobByMeetingId(id);

    return NextResponse.json({
      meeting,
      transcript,
      summary,
      job,
    });
  } catch (error: any) {
    console.error("[Get Meeting Details Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch meeting" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, description, tags, summaryUpdates, transcriptUpdates, isPublic } = body;

    const existingMeeting = memoryDb.getMeetingById(id);
    if (!existingMeeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    if (title !== undefined || description !== undefined || tags !== undefined || isPublic !== undefined) {
      memoryDb.updateMeeting(id, {
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(tags !== undefined ? { tags } : {}),
        ...(isPublic !== undefined ? { isPublic } : {}),
      });
    }

    if (summaryUpdates) {
      const existingSummary = memoryDb.getSummaryByMeetingId(id);
      if (existingSummary) {
        memoryDb.saveSummary({
          ...existingSummary,
          ...summaryUpdates,
          meetingId: id,
        });
      }
    }

    if (transcriptUpdates) {
      const existingTranscript = memoryDb.getTranscriptByMeetingId(id);
      if (existingTranscript) {
        memoryDb.saveTranscript({
          ...existingTranscript,
          ...transcriptUpdates,
          meetingId: id,
        });
      }
    }

    return NextResponse.json({
      success: true,
      meeting: memoryDb.getMeetingById(id),
      summary: memoryDb.getSummaryByMeetingId(id),
      transcript: memoryDb.getTranscriptByMeetingId(id),
    });
  } catch (error: any) {
    console.error("[Update Meeting Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update meeting" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    memoryDb.deleteMeeting(id);
    return NextResponse.json({ success: true, message: "Meeting deleted" });
  } catch (error: any) {
    console.error("[Delete Meeting Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete meeting" },
      { status: 500 }
    );
  }
}
