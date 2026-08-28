import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "usr_demo_1";

    // If Vercel Blob token is configured, use official handleUpload
    if (
      process.env.BLOB_READ_WRITE_TOKEN &&
      !process.env.BLOB_READ_WRITE_TOKEN.includes("dummy")
    ) {
      const jsonResponse = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async (pathname) => {
          return {
            allowedContentTypes: [
              "audio/mpeg",
              "audio/mp3",
              "audio/wav",
              "audio/x-wav",
              "audio/m4a",
              "audio/x-m4a",
              "audio/webm",
              "video/mp4",
              "audio/mp4",
              "audio/ogg",
            ],
            maximumSizeInBytes: 500 * 1024 * 1024, // 500MB
            tokenPayload: JSON.stringify({
              userId,
              pathname,
            }),
          };
        },
        onUploadCompleted: async ({ blob, tokenPayload }) => {
          console.log("[Vercel Blob] Upload completed:", blob.url);
        },
      });

      return NextResponse.json(jsonResponse);
    }

    // Local dev mock upload token response
    const filename = (body as any)?.payload?.pathname || `recording-${Date.now()}.webm`;
    return NextResponse.json({
      type: "blob.generate-client-token",
      clientToken: `mock_token_${Date.now()}`,
      mockUrl: `https://blob.sinhalaminutes.local/${filename}`,
    });
  } catch (error: any) {
    console.error("[Upload Handler Error]:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 }
    );
  }
}
