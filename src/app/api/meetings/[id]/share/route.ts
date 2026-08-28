import { NextResponse } from "next/server";
import { memoryDb } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { isPublic } = body;

    const meeting = memoryDb.getMeetingById(id);
    if (!meeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    const shareToken = meeting.shareToken || `share_${Math.random().toString(36).substring(2, 12)}`;
    const newPublicState = isPublic !== undefined ? Boolean(isPublic) : !meeting.isPublic;

    memoryDb.updateMeeting(id, {
      shareToken,
      isPublic: newPublicState,
    });

    const origin = request.headers.get("origin") || "http://localhost:3000";
    const shareUrl = `${origin}/share/${shareToken}`;

    return NextResponse.json({
      success: true,
      isPublic: newPublicState,
      shareToken,
      shareUrl,
    });
  } catch (error: any) {
    console.error("[Share Meeting API Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update share settings" },
      { status: 500 }
    );
  }
}
