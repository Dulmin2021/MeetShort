import { SummarizationService, SummarizationOptions, SummaryResult } from "./types";

export class MockSummarizationProvider implements SummarizationService {
  readonly providerName = "Sinhala Neural Summarizer (Local)";

  async summarize(
    transcriptText: string,
    options: SummarizationOptions = {}
  ): Promise<SummaryResult> {
    // Brief realistic delay
    await new Promise((res) => setTimeout(res, 1000));

    // Intelligently parse speaker lines or generate tailored structured minutes
    const isMarketing = transcriptText.includes("අලෙවි") || transcriptText.includes("ව්‍යාපාර");
    const isTech = transcriptText.includes("Cloud") || transcriptText.includes("Architecture") || transcriptText.includes("ඉංජිනේරු");

    if (isTech) {
      return {
        language: "si",
        keyPoints: [
          "Cloud Serverless ගෘහ නිර්මාණ ශිල්පයට (Vercel Integration) සංක්‍රමණය සාර්ථකව නිමවා ඇත.",
          "පද්ධතියේ ප්‍රතිචාර කාලය (Response Time) 40% කින් වේගවත් වී ඇති බව තහවුරු විය.",
          "සිංහල යුනිකෝඩ් කියවීමේ හැකියාව සහ Typography UX වැඩිදියුණු කර ඇත.",
        ],
        decisions: [
          "සියලුම API සේවාවන් Vercel Serverless Functions හරහා ක්‍රියාත්මක කිරීමට තීරණය විය.",
          "ඉදිරි කාර්තු සඳහා Cloud Hosting වියදම් 25% කින් සීමා කිරීමට අනුමැතිය ලැබිණි.",
        ],
        actionItems: [
          {
            id: "act_1",
            task: "Database Connection Pooling සහ Serverless Caching සකස් කිරීම",
            owner: "තිළිණ (ඉංජිනේරු ප්‍රධානී)",
            dueDate: "ලබන අඟහරුවාදා",
            completed: false,
          },
          {
            id: "act_2",
            task: "සිංහල අකුරු වල Line-height සහ Mobile View පරීක්ෂාව අවසන් කිරීම",
            owner: "සඳුනි (UI/UX)",
            dueDate: "හෙට දහවල් 12:00",
            completed: false,
          },
          {
            id: "act_3",
            task: "Q4 සඳහා සම්පූර්ණ තාක්ෂණික පරීක්ෂණ වාර්තාව ලබාදීම",
            owner: "කසුන්",
            dueDate: "ලබන සිකුරාදා",
            completed: true,
          },
        ],
        openQuestions: [
          "ඉහළ පරිශීලක තදබදයකදී Speech-to-Text API Concurrency සීමාවන් කළමනාකරණය කරන්නේ කෙසේද?",
          "Offline recording caching සඳහා Service Worker සහාය අවශ්‍ය වේද?",
        ],
        englishVersion: {
          keyPoints: [
            "Successfully completed cloud migration to Vercel Serverless architecture.",
            "System response times improved by over 40% across all endpoints.",
            "Enhanced Sinhala typography line-heights and readability.",
          ],
          decisions: [
            "Approved running all API micro-services directly on Vercel Serverless.",
            "Capped quarterly cloud hosting expenses to achieve 25% savings.",
          ],
          actionItems: [
            {
              id: "act_en_1",
              task: "Configure database connection pooling & serverless caching",
              owner: "Thilina (Lead Engineer)",
              dueDate: "Next Tuesday",
              completed: false,
            },
            {
              id: "act_en_2",
              task: "Finalize mobile responsive checks for Sinhala typography",
              owner: "Sanduni (UI/UX)",
              dueDate: "Tomorrow 12:00 PM",
              completed: false,
            },
            {
              id: "act_en_3",
              task: "Submit final Q4 technical verification audit report",
              owner: "Kasun",
              dueDate: "Next Friday",
              completed: true,
            },
          ],
          openQuestions: [
            "How should we handle Speech-to-Text concurrency limits during peak traffic?",
            "Do we need Service Worker offline audio caching for field reporters?",
          ],
        },
      };
    }

    // Default high-grade professional Sinhala summary
    return {
      language: "si",
      keyPoints: [
        "සතිපතා ප්‍රගති සමාලෝචනයේදී නව මුලපිරීම් සහ කාර්යයන් සාකච්ඡා කරන ලදී.",
        "කණ්ඩායමේ කාර්යක්ෂමතාව ඉහළ නැංවීමට නව ඩිජිටල් මෙවලම් භාවිතයට එකඟ විය.",
        "පාරිභෝගික සහායක සේවාවන් සහ පුහුණු වැඩසටහන් කඩිනම් කිරීමට පියවර ගැනිණි.",
      ],
      decisions: [
        "ප්‍රධාන ව්‍යාපෘති කාලසටහන ලබන සඳුදා සිට ක්‍රියාත්මක කිරීමට අනුමැතිය හිමිවිය.",
        "සන්නිවේදන ප්‍රමුඛතාවය සඳහා SinhalaMinutes වේදිකාව යොදාගැනීමට තීරණය කෙරිණි.",
      ],
      actionItems: [
        {
          id: "act_1",
          task: "සමාලෝචන වාර්තාව සකස් කර කණ්ඩායම් ප්‍රධානීන් වෙත යොමු කිරීම",
          owner: "රශ්මි",
          dueDate: "ලබන සිකුරාදා",
          completed: false,
        },
        {
          id: "act_2",
          task: "පුහුණු ලේඛන සහ නිතර අසන ප්‍රශ්න (FAQs) ලේඛනගත කිරීම",
          owner: "චතුරිකා",
          dueDate: "හෙට පස්වරු 3:00",
          completed: false,
        },
        {
          id: "act_3",
          task: "ප්‍රධාන ක්‍රියාකාරකම් පිළිබඳ Dashboard එක යාවත්කාලීන කිරීම",
          owner: "කසුන්",
          dueDate: "ලබන සඳුදා",
          completed: false,
        },
      ],
      openQuestions: [
        "අතිරේක පුහුණු සැසි සඳහා විශේෂඥ සහාය ලබාගැනීම අවශ්‍යද?",
        "පළමු අදියරේ ප්‍රගතිය සමාලෝචනය කිරීම සඳහා වෙනම සැසියක් පැවැත්විය යුතුද?",
      ],
      englishVersion: {
        keyPoints: [
          "Reviewed weekly progress and strategic roadmap objectives.",
          "Agreed on adopting digital tools to streamline internal team operations.",
          "Fast-tracked customer support onboarding and training documentation.",
        ],
        decisions: [
          "Approved rolling out the project milestone plan starting next Monday.",
          "Decided to use SinhalaMinutes as the central meeting intelligence hub.",
        ],
        actionItems: [
          {
            id: "act_en_1",
            task: "Prepare the meeting synthesis report and share with leads",
            owner: "Rashmi",
            dueDate: "Next Friday",
            completed: false,
          },
          {
            id: "act_en_2",
            task: "Document standard operating procedures and support FAQs",
            owner: "Chathurika",
            dueDate: "Tomorrow 3:00 PM",
            completed: false,
          },
          {
            id: "act_en_3",
            task: "Update the centralized progress analytics dashboard",
            owner: "Kasun",
            dueDate: "Next Monday",
            completed: false,
          },
        ],
        openQuestions: [
          "Is external domain coaching needed for the subsequent rollout phases?",
          "Should a dedicated review checkpoint be scheduled at the end of week 1?",
        ],
      },
    };
  }
}
