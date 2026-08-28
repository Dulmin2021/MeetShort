import jsPDF from "jspdf";
import { ExportData } from "./docx";

export async function generatePdf(data: ExportData) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Title & Header
  doc.setFontSize(18);
  doc.setTextColor(0, 104, 95); // Primary Teal
  doc.text("SinhalaMinutes — Meeting Report", 15, y);
  y += 8;

  doc.setFontSize(14);
  doc.setTextColor(11, 28, 48);
  doc.text(data.title, 15, y);
  y += 7;

  doc.setFontSize(10);
  doc.setTextColor(109, 122, 119);
  doc.text(`Date: ${data.date}   |   Duration: ${data.duration}`, 15, y);
  y += 10;

  doc.setDrawColor(220, 233, 255);
  doc.line(15, y, pageWidth - 15, y);
  y += 8;

  // Key Discussion Points
  doc.setFontSize(12);
  doc.setTextColor(0, 104, 95);
  doc.text("1. Key Discussion Points / ප්‍රධාන සාකච්ඡා කරුණු", 15, y);
  y += 6;

  doc.setFontSize(10);
  doc.setTextColor(30, 40, 50);
  data.keyPoints.forEach((kp) => {
    const lines = doc.splitTextToSize(`• ${kp}`, pageWidth - 30);
    doc.text(lines, 18, y);
    y += lines.length * 5 + 2;
  });
  y += 4;

  // Decisions Made
  doc.setFontSize(12);
  doc.setTextColor(0, 104, 95);
  doc.text("2. Decisions Made / ගත් තීරණ", 15, y);
  y += 6;

  doc.setFontSize(10);
  doc.setTextColor(30, 40, 50);
  data.decisions.forEach((dec) => {
    const lines = doc.splitTextToSize(`• ${dec}`, pageWidth - 30);
    doc.text(lines, 18, y);
    y += lines.length * 5 + 2;
  });
  y += 4;

  // Action Items
  doc.setFontSize(12);
  doc.setTextColor(0, 104, 95);
  doc.text("3. Action Items / ක්‍රියාකාරී පියවර", 15, y);
  y += 6;

  doc.setFontSize(10);
  doc.setTextColor(30, 40, 50);
  data.actionItems.forEach((act) => {
    const statusMark = act.completed ? "[✓]" : "[ ]";
    const ownerInfo = act.owner ? ` | Owner: ${act.owner}` : "";
    const dueInfo = act.dueDate ? ` | Due: ${act.dueDate}` : "";
    const lines = doc.splitTextToSize(
      `${statusMark} ${act.task}${ownerInfo}${dueInfo}`,
      pageWidth - 30
    );
    doc.text(lines, 18, y);
    y += lines.length * 5 + 2;
  });
  y += 4;

  // Check if new page needed
  if (y > 240) {
    doc.addPage();
    y = 20;
  }

  // Open Questions
  doc.setFontSize(12);
  doc.setTextColor(0, 104, 95);
  doc.text("4. Open Questions / නොවිසඳුණු කරුණු", 15, y);
  y += 6;

  doc.setFontSize(10);
  doc.setTextColor(30, 40, 50);
  data.openQuestions.forEach((q) => {
    const lines = doc.splitTextToSize(`• ${q}`, pageWidth - 30);
    doc.text(lines, 18, y);
    y += lines.length * 5 + 2;
  });

  return doc;
}
