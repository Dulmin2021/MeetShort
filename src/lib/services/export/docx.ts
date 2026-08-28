import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  Packer,
  Table,
  TableRow,
  TableCell,
  BorderStyle,
  WidthType,
} from "docx";
import { ActionItem, TranscriptSegment } from "@/lib/db/schema";

export interface ExportData {
  title: string;
  date: string;
  duration: string;
  keyPoints: string[];
  decisions: string[];
  actionItems: ActionItem[];
  openQuestions: string[];
  segments: TranscriptSegment[];
}

export async function generateDocxBlob(data: ExportData): Promise<Blob> {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Document Header
          new Paragraph({
            text: "SinhalaMinutes — රැස්වීම් වාර්තාව (Meeting Minutes)",
            heading: HeadingLevel.HEADING_3,
            spacing: { after: 120 },
          }),
          new Paragraph({
            text: data.title,
            heading: HeadingLevel.TITLE,
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `දිනය (Date): ${data.date}   |   `, bold: true }),
              new TextRun({ text: `කාලසීමාව (Duration): ${data.duration}`, bold: true }),
            ],
            spacing: { after: 300 },
          }),

          // Section 1: Key Discussion Points
          new Paragraph({
            text: "1. ප්‍රධාන සාකච්ඡා කරුණු (Key Discussion Points)",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 120 },
          }),
          ...data.keyPoints.map(
            (kp) =>
              new Paragraph({
                bullet: { level: 0 },
                text: kp,
                spacing: { after: 80 },
              })
          ),

          // Section 2: Decisions Made
          new Paragraph({
            text: "2. ගත් තීරණ (Decisions Made)",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 120 },
          }),
          ...data.decisions.map(
            (dec) =>
              new Paragraph({
                bullet: { level: 0 },
                text: dec,
                spacing: { after: 80 },
              })
          ),

          // Section 3: Action Items
          new Paragraph({
            text: "3. ක්‍රියාකාරී පියවර (Action Items)",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 120 },
          }),
          ...data.actionItems.map(
            (act) =>
              new Paragraph({
                bullet: { level: 0 },
                children: [
                  new TextRun({ text: `[${act.completed ? "✓" : " "}] `, bold: true }),
                  new TextRun({ text: `${act.task} ` }),
                  new TextRun({
                    text: `(වගකීම: ${act.owner || "නොමැත"} | දිනය: ${act.dueDate || "නොමැත"})`,
                    italics: true,
                  }),
                ],
                spacing: { after: 80 },
              })
          ),

          // Section 4: Open Questions
          new Paragraph({
            text: "4. නොවිසඳුණු කරුණු / ප්‍රශ්න (Open Questions)",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 120 },
          }),
          ...data.openQuestions.map(
            (q) =>
              new Paragraph({
                bullet: { level: 0 },
                text: q,
                spacing: { after: 80 },
              })
          ),

          // Section 5: Full Transcript
          new Paragraph({
            text: "5. සම්පූර්ණ පිටපත (Full Transcript)",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300, after: 140 },
          }),
          ...data.segments.map(
            (seg) =>
              new Paragraph({
                children: [
                  new TextRun({ text: `[${seg.timestampFormatted}] `, bold: true, color: "00685f" }),
                  new TextRun({ text: `${seg.speaker}: `, bold: true }),
                  new TextRun({ text: seg.text }),
                ],
                spacing: { after: 100 },
              })
          ),
        ],
      },
    ],
  });

  return await Packer.toBlob(doc);
}
