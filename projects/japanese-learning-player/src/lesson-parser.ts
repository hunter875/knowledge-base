import {
  ActivityStep,
  ActivityType,
  AudioResource,
  LessonMeta,
  ParsedLesson,
  PdfResource,
} from "./types";
import { extractPdfPage, resolveVaultRelativePath } from "./media-resolver";

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "step";
}

export function classifyActivityType(heading: string, body: string): ActivityType {
  const h = heading.toLowerCase();
  if (/bước 0|khởi động|kéo lại trí nhớ|ôn tập|spaced review|sổ lỗi sai|error log|error drill|tổng kết|tự đánh giá/.test(h)) return "REVIEW";
  if (/hiragana|katakana|kana|bảng chữ cái|phát âm/.test(h)) return "KANA";
  if (/từ vựng|từ mới|cụm từ|chunking/.test(h)) return "VOCABULARY";
  if (/kanji|chữ hán/.test(h)) return "KANJI";
  if (/drill|phản xạ|lắp câu|biến đổi|substitution|transformation/.test(h)) return "DRILL";
  if (/ngữ pháp|trợ từ|chia thể|mẫu câu|cấu trúc|kính ngữ|bị động|sai khiến|điều kiện|truyền đạt|so sánh|thể\s+[a-z\u3040-\u309f]/.test(h)) return "GRAMMAR";
  if (/nghe|listening|irodori|audio/.test(h)) return "LISTENING";
  if (/đọc|reading|ngữ cảnh thật|hội thoại|đoạn văn/.test(h)) return "READING";
  if (/nói|speaking|roleplay|giao tiếp|shadowing|mô phỏng/.test(h)) return "SPEAKING";
  if (/viết|writing/.test(h)) return "WRITING";
  if (/mini-test|kiểm tra|cổng chốt|tự kiểm tra|đề thi|thang điểm/.test(h)) return "QUIZ";
  if (/lộ trình|mục tiêu|lịch phân bổ|tổng quan|kế hoạch/.test(h)) return "OVERVIEW";
  if (/!\[[^\]]*\]\([^)]+\.(?:mp3|wav|m4a)\)/i.test(body)) return "LISTENING";
  return "MARKDOWN_CONTENT";
}

/**
 * Remove standalone audio embed lines already surfaced in the dedicated Audio Deck
 * so Obsidian does not render duplicate <audio> players in the step body.
 * Never mutates the underlying Markdown file.
 */
export function stripExtractedAudioEmbeds(markdown: string): string {
  return markdown
    .replace(/^[ \t]*!\[[^\]]*\]\([^)]+\.(?:mp3|wav|m4a)(?:#[^)]*)?\)[ \t]*$/gim, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractDurationMin(heading: string, type: ActivityType): number {
  const m = heading.match(/\((\d+)(?:–(\d+))?p/i);
  if (m) return parseInt(m[2] || m[1], 10);
  switch (type) {
    case "REVIEW": return 15;
    case "VOCABULARY": return 25;
    case "KANJI": return 20;
    case "GRAMMAR": return 30;
    case "DRILL": return 20;
    case "LISTENING": return 20;
    case "QUIZ": return 15;
    case "OVERVIEW": return 5;
    default: return 15;
  }
}

function extractResources(
  sourcePath: string,
  markdown: string
): { audios: AudioResource[]; pdfs: PdfResource[] } {
  const audios: AudioResource[] = [];
  const pdfs: PdfResource[] = [];
  const seenAudio = new Set<string>();
  const seenPdf = new Set<string>();

  const linkRe = /(!?)\[([^\]]*)\]\(([^)]+)\)/g;
  let m: RegExpExecArray | null;
  while ((m = linkRe.exec(markdown)) !== null) {
    const label = m[2].trim();
    const rawHref = m[3].trim();
    const resolved = resolveVaultRelativePath(sourcePath, rawHref);
    if (!resolved) continue;

    const lower = resolved.vaultPath.toLowerCase();
    if (lower.endsWith(".mp3") || lower.endsWith(".wav") || lower.endsWith(".m4a")) {
      if (!seenAudio.has(resolved.vaultPath)) {
        seenAudio.add(resolved.vaultPath);
        const isTts =
          /tts|edge-tts|de-thi-thu/i.test(label) ||
          resolved.vaultPath.startsWith("assets/audio/");
        audios.push({
          label: label || resolved.vaultPath.split("/").pop() || "Audio",
          vaultPath: resolved.vaultPath,
          sourceType: isTts ? "AI_TTS" : "NATIVE",
        });
      }
    } else if (lower.endsWith(".pdf")) {
      const page = extractPdfPage(resolved.fragment);
      const key = `${resolved.vaultPath}#${page}`;
      if (!seenPdf.has(key)) {
        seenPdf.add(key);
        pdfs.push({
          label: label || `${resolved.vaultPath.split("/").pop()} (Trang ${page})`,
          vaultPath: resolved.vaultPath,
          page,
        });
      }
    }
  }
  return { audios, pdfs };
}

/**
 * Strip YAML frontmatter and split a Daily Lesson Markdown file into clean,
 * code-block-safe ActivityStep[] without breaking tables or <details> blocks.
 */
export function parseLessonMarkdown(meta: LessonMeta, rawContent: string): ParsedLesson {
  let content = rawContent.replace(/\r\n/g, "\n");
  // Strip frontmatter if present
  if (content.startsWith("---\n")) {
    const endFm = content.indexOf("\n---\n", 4);
    if (endFm > 0) {
      content = content.slice(endFm + 5);
    }
  }

  const lines = content.split("\n");
  let goalSummary = "";
  const rawSections: { level: number; heading: string; lines: string[] }[] = [];

  let inFence = false;
  let detailsDepth = 0;
  let current: { level: number; heading: string; lines: string[] } | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    // Track fenced code blocks so headings inside ``` are NEVER split!
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
    }
    if (!inFence) {
      // Only treat line-start HTML <details> / </details> as block tags (never inline `<details>` prose)
      if (/^<details\b/i.test(trimmed)) detailsDepth++;
      if (/^<\/details>/i.test(trimmed)) detailsDepth = Math.max(0, detailsDepth - 1);
    }

    if (!inFence && detailsDepth === 0) {
      // Capture goal blockquote near top of file
      if (!goalSummary && /^>\s*\*\*Mục tiêu/.test(trimmed)) {
        goalSummary = trimmed.replace(/^>\s*/, "").replace(/\*\*/g, "").trim();
      }

      // Split on ## (level 2) OR ### (level 3) when it's a major sub-activity (2.1, 2.2, 🎧, etc.)
      const h2 = line.match(/^##\s+(.+)$/);
      const h3 = line.match(/^###\s+(.+)$/);
      if (h2) {
        if (current) rawSections.push(current);
        current = { level: 2, heading: h2[1].trim(), lines: [] };
        continue;
      }
      if (
        h3 &&
        current &&
        (/^(?:\d+\.\d+\.|[A-Z]\.|🎧|🎙️|Phiên\s+[12]|Lịch phân bổ|Cổng\s+)/i.test(h3[1].trim()) ||
          current.lines.join("\n").length > 900)
      ) {
        // Only split out H3 if current section already has real body content
        const hasBody = current.lines.some((l) => l.trim() && l.trim() !== "---");
        if (hasBody) {
          rawSections.push(current);
          current = { level: 3, heading: h3[1].trim(), lines: [] };
          continue;
        } else {
          // Promote empty parent heading into this H3
          current.heading = `${current.heading} — ${h3[1].trim()}`;
          continue;
        }
      }
    }

    if (current) {
      current.lines.push(line);
    }
  }
  if (current) rawSections.push(current);

  // Filter out empty or navigation-only trailing sections
  const meaningful = rawSections.filter((sec) => {
    const body = sec.lines.join("\n").trim();
    if (!body) return false;
    const stripped = body.replace(/^---+$/gm, "").replace(/\[←[^\n]+/g, "").trim();
    return stripped.length > 0;
  });

  // Fallback: if no H2 headings exist at all, keep entire lesson as 1 Markdown step
  if (meaningful.length === 0) {
    const { audios, pdfs } = extractResources(meta.sourcePath, content);
    return {
      meta,
      goalSummary,
      steps: [
        {
          id: `${meta.id}:content`,
          index: 0,
          type: "MARKDOWN_CONTENT",
          title: meta.title,
          estimatedMin: 30,
          markdown: content.trim(),
          audios,
          pdfs,
        },
      ],
    };
  }

  // Build steps and auto-insert 10-min Break Players every ~50 min of active study (max 3 breaks)
  const steps: ActivityStep[] = [];
  const usedIds = new Map<string, number>();
  let accumMin = 0;
  let breakCount = 0;

  for (let i = 0; i < meaningful.length; i++) {
    const sec = meaningful[i];
    // Clean trailing horizontal rules and footer nav bar from each card
    const cleanMd = sec.lines
      .join("\n")
      .replace(/\n---\s*\n\[←[^\n]*$/s, "")
      .replace(/\n---\s*$/, "")
      .trim();

    const type = classifyActivityType(sec.heading, cleanMd);
    const estMin = extractDurationMin(sec.heading, type);
    const baseSlug = slugifyHeading(sec.heading);
    const seen = usedIds.get(baseSlug) ?? 0;
    usedIds.set(baseSlug, seen + 1);
    const stepId = `${meta.id}:${type.toLowerCase()}:${baseSlug}${seen > 0 ? `-${seen + 1}` : ""}`;
    const { audios, pdfs } = extractResources(meta.sourcePath, cleanMd);

    steps.push({
      id: stepId,
      index: steps.length,
      type,
      title: sec.heading,
      estimatedMin: estMin,
      markdown: cleanMd,
      audios,
      pdfs,
    });

    accumMin += estMin;
    // Insert a 10-min Break Player after ~50 min if more steps remain (and not right before final step)
    if (accumMin >= 50 && i < meaningful.length - 1 && breakCount < 3) {
      breakCount++;
      accumMin = 0;
      steps.push({
        id: `${meta.id}:break:nghi-${breakCount}`,
        index: steps.length,
        type: "BREAK",
        title: `Nghỉ ngắn phục hồi #${breakCount} (10 phút)`,
        estimatedMin: 10,
        markdown:
          "Rời mắt khỏi màn hình, uống nước, duỗi vai trong **10 phút** để não củng cố trí nhớ dài hạn.\n\n> *Thời gian nghỉ KHÔNG được tính vào tổng thời gian thực học. Bạn có thể bấm **Bỏ qua nghỉ** bất cứ lúc nào nếu đã sẵn sàng.*",
        audios: [],
        pdfs: [],
        isBreak: true,
      });
    }
  }

  return { meta, goalSummary, steps };
}
