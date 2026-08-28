import { SpeechToTextService, STTOptions, STTResult } from "./types";
import { TranscriptSegment } from "@/lib/db/schema";

export class MockSpeechToTextProvider implements SpeechToTextService {
  readonly providerName = "Sinhala Neural STT Simulator";

  async transcribe(
    audioSource: { url?: string; buffer?: Buffer; filename?: string },
    options: STTOptions = {}
  ): Promise<STTResult> {
    // Simulate brief realistic async STT latency
    await new Promise((res) => setTimeout(res, 1200));

    const sampleDialogues: TranscriptSegment[] = [
      {
        id: "seg_1",
        speaker: "සභාපති / කසුන්",
        startTime: 0,
        endTime: 38,
        timestampFormatted: "00:00",
        text: "ආයුබෝවන් සියලු දෙනාටම. අද අපේ සතිපතා ප්‍රගති සමාලෝචන රැස්වීම ආරම්භ කරමු. අද දින න්‍යාය පත්‍රයේ ප්‍රධාන කරුණු තුනක් තිබෙනවා: මූල්‍ය ප්‍රතිපාදන, පද්ධති සංවර්ධනය සහ පාරිභෝගික ප්‍රතිචාර.",
      },
      {
        id: "seg_2",
        speaker: "ඉංජිනේරු ප්‍රධානී / තිළිණ",
        startTime: 39,
        endTime: 95,
        timestampFormatted: "00:39",
        text: "ස්තූතියි සභාපතිතුමනි. අපගේ Cloud Architecture සංක්‍රමණය 90%ක් අවසන්. Vercel Serverless Functions සහ Database Integration ඉතා සාර්ථකව ක්‍රියාත්මක වෙනවා. Response time 40%කින් අඩු වෙලා තියෙනවා.",
      },
      {
        id: "seg_3",
        speaker: "නිෂ්පාදන කළමනාකාරිනී / සඳුනි",
        startTime: 96,
        endTime: 160,
        timestampFormatted: "01:36",
        text: "පරිශීලක ප්‍රතිචාර ඉතාම යහපත්. සිංහල භාෂා සහය (Sinhala Unicode Support) සම්බන්ධයෙන් ලැබුණු යෝජනා කිහිපයක් UI එකට ඇතුළත් කළා. විශේෂයෙන්ම Font line-height වැඩි කිරීමෙන් කියවීමේ පහසුව උපරිම වෙලා තියෙනවා.",
      },
      {
        id: "seg_4",
        speaker: "මෙහෙයුම් ප්‍රධානී / දිනේෂ්",
        startTime: 161,
        endTime: 235,
        timestampFormatted: "02:41",
        text: "ලබන මාසයේ සිට පාරිභෝගික සහායක කණ්ඩායම පැය 24 පුරා සේවය ලබාදීමට සූදානම්. ඒ සඳහා අවශ්‍ය Shift Rosters සහ පුහුණු ලේඛන සකස් කර අවසන්.",
      },
      {
        id: "seg_5",
        speaker: "සභාපති / කසුන්",
        startTime: 236,
        endTime: 310,
        timestampFormatted: "03:56",
        text: "ඉතාම හොඳයි. එසේනම් ලබන සිකුරාදා වනවිට Q4 Budget Report එක ඉදිරිපත් කිරීමට සහ අවසන් පරීක්ෂණ වාර්තාව ලබාදීමට පියවර ගනිමු. රැස්වීම අවසන් කරමු.",
      },
    ];

    const rawText = sampleDialogues.map((s) => `${s.speaker}: ${s.text}`).join("\n\n");

    return {
      rawText,
      segments: sampleDialogues,
      language: options.languageCode || "si-LK",
      confidence: 96,
    };
  }
}
