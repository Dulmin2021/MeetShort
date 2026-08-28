import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { MeetingProcessorWorkflow } from "@/lib/workflows/meeting-processor";
import { memoryDb } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "usr_demo_1";

    const body = await request.json();
    const {
      meetingId,
      audioUrl,
      audioDuration,
      fileSize,
      fileType,
      title,
      includeEnglish = true,
    } = body;

    let targetMeetingId = meetingId;

    if (!targetMeetingId) {
      // Create new meeting entry if not already present
      const meeting = memoryDb.createMeeting({
        userId,
        title: title || `නව රැස්වීම (${new Date().toLocaleDateString("si-LK")})`,
        audioUrl: audioUrl || null,
        audioDuration: audioDuration || 0,
        fileSize: fileSize || 0,
        fileType: fileType || "audio/webm",
        status: "uploading",
      });
      targetMeetingId = meeting.id;
    } else {
      memoryDb.updateMeeting(targetMeetingId, {
        status: "uploading",
        ...(audioUrl ? { audioUrl } : {}),
        ...(audioDuration ? { audioDuration } : {}),
        ...(fileSize ? { fileSize } : {}),
      });
    }

    // Initialize workflow processor
    const workflow = new MeetingProcessorWorkflow(targetMeetingId);

    // Fire the durable pipeline in the background
    // In Vercel serverless / workflows, this executes durable steps
    workflow.executeFullPipeline({
      meetingId: targetMeetingId,
      audioUrl,
      audioDuration,
      fileSize,
      fileType,
      includeEnglish,
    }).catch((err) => {
      console.error(`[Background Workflow Execution Error for ${targetMeetingId}]:`, err);
    });

    return NextResponse.json({
      success: true,
      meetingId: targetMeetingId,
      status: "uploading",
      message: "සැකසුම් ක්‍රියාවලිය ආරම්භ විය (Processing pipeline initiated)",
    });
  } catch (error: any) {
    console.error("[Workflow API Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to start workflow" },
      { status: 500 }
    );
  }
}
