import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  extractPdfPage,
  normalizePosixPath,
  resolveVaultRelativePath,
} from "../src/media-resolver";
import { classifyActivityType, parseLessonMarkdown } from "../src/lesson-parser";
import { JLPTLevel, LessonMeta } from "../src/types";

const VAULT_ROOT = path.resolve(__dirname, "../../..");

function makeMeta(level: JLPTLevel, filename: string, order = 1): LessonMeta {
  const sourcePath = `topics/japanese/${level}/Daily_Lessons/${filename}`;
  const slug = filename.replace(/\.md$/i, "");
  return {
    id: `${level}:${slug}`,
    level,
    order,
    title: slug,
    sourcePath,
    isWeekly: /^tuan-/i.test(filename),
  };
}

describe("media-resolver", () => {
  it("normalizes POSIX and Windows paths with .. segments", () => {
    expect(
      normalizePosixPath("topics/japanese/N5/Daily_Lessons/../../../../local_oversized/irodori.pdf")
    ).toBe("local_oversized/irodori.pdf");
    expect(normalizePosixPath("a\\b\\..\\c\\file.mp3")).toBe("a/c/file.mp3");
  });

  it("resolves vault-relative links with percent-encoding, spaces, Unicode, and #page=N", () => {
    const res = resolveVaultRelativePath(
      "topics/japanese/N5/Daily_Lessons/buoi-07.md",
      "../../../../local_oversized/irodori-audio/starter/01_%E3%81%AB%E3%81%BB%E3%82%93%E3%81%94%20%5B01%5D.mp3"
    );
    expect(res).toEqual({
      vaultPath: "local_oversized/irodori-audio/starter/01_にほんご [01].mp3",
      fragment: "",
    });

    const pdf = resolveVaultRelativePath(
      "topics/japanese/N5/Daily_Lessons/buoi-07.md",
      "../../../../local_oversized/irodori-starter-full.pdf#page=42"
    );
    expect(pdf).toEqual({
      vaultPath: "local_oversized/irodori-starter-full.pdf",
      fragment: "page=42",
    });
    expect(extractPdfPage(pdf!.fragment)).toBe(42);
    expect(extractPdfPage("")).toBe(1);
    expect(extractPdfPage("page=0")).toBe(1);
  });

  it("returns null for external URLs, mailto, and in-page anchors", () => {
    expect(resolveVaultRelativePath("a/b.md", "https://example.com/a.mp3")).toBeNull();
    expect(resolveVaultRelativePath("a/b.md", "http://example.com")).toBeNull();
    expect(resolveVaultRelativePath("a/b.md", "mailto:test@example.com")).toBeNull();
    expect(resolveVaultRelativePath("a/b.md", "#section-1")).toBeNull();
  });
});

describe("lesson-parser (unit)", () => {
  it("does not split headings inside fenced code blocks or <details> blocks", () => {
    const md = [
      "---",
      "title: Sample",
      "---",
      "> **Mục tiêu:** Học thử nghiệm",
      "",
      "## Bước 1: Ngữ pháp (30p)",
      "Nội dung ngữ pháp.",
      "```markdown",
      "## Heading bên trong code block không được tách",
      "```",
      "<details>",
      "<summary>Đáp án</summary>",
      "",
      "## Heading trong details cũng không được tách",
      "</details>",
      "",
      "## Bước 2: Luyện nghe (30p)",
      "![Audio bản ngữ](../../../../local_oversized/irodori-audio/starter/test.mp3)",
      "![AI TTS](../../../../assets/audio/japanese/n5-de01.mp3)",
      "[Sách Irodori Trang 15](../../../../local_oversized/irodori-starter-full.pdf#page=15)",
      "",
      "## Bước 3: Mini-test (15p)",
      "Câu 1: ...",
    ].join("\n");

    const parsed = parseLessonMarkdown(makeMeta("N5", "sample.md"), md);
    expect(parsed.goalSummary).toContain("Học thử nghiệm");

    const nonBreakSteps = parsed.steps.filter((s) => !s.isBreak);
    expect(nonBreakSteps).toHaveLength(3);
    expect(nonBreakSteps[0].type).toBe("GRAMMAR");
    expect(nonBreakSteps[0].markdown).toContain("## Heading bên trong code block không được tách");
    expect(nonBreakSteps[0].markdown).toContain("## Heading trong details cũng không được tách");

    expect(nonBreakSteps[1].type).toBe("LISTENING");
    expect(nonBreakSteps[1].audios).toHaveLength(2);
    expect(nonBreakSteps[1].audios[0].sourceType).toBe("NATIVE");
    expect(nonBreakSteps[1].audios[1].sourceType).toBe("AI_TTS");
    expect(nonBreakSteps[1].pdfs).toEqual([
      {
        label: "Sách Irodori Trang 15",
        vaultPath: "local_oversized/irodori-starter-full.pdf",
        page: 15,
      },
    ]);

    // 30p + 30p >= 50p and another step remains -> auto-inserted BREAK step
    const breaks = parsed.steps.filter((s) => s.isBreak);
    expect(breaks.length).toBe(1);
    expect(breaks[0].type).toBe("BREAK");
    expect(breaks[0].estimatedMin).toBe(10);

    // Every step ID is unique and stable
    const ids = parsed.steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("classifies activity types accurately", () => {
    expect(classifyActivityType("Bước 0: Khởi động & Ôn tập (15p)", "")).toBe("REVIEW");
    expect(classifyActivityType("Từ vựng mới (25p)", "")).toBe("VOCABULARY");
    expect(classifyActivityType("Kanji cơ bản (20p)", "")).toBe("KANJI");
    expect(classifyActivityType("Drill phản xạ nhanh (20p)", "")).toBe("DRILL");
    expect(classifyActivityType("Mini-test chốt buổi (15p)", "")).toBe("QUIZ");
  });
});

describe("lesson-parser (real curriculum integration)", () => {
  const sampleTargets: { level: JLPTLevel; file: string }[] = [
    { level: "N5", file: "buoi-01.md" },
    { level: "N5", file: "buoi-07.md" },
    { level: "N5", file: "buoi-28.md" },
    { level: "N4", file: "buoi-03.md" },
    { level: "N3", file: "tuan-25.md" },
  ];

  for (const target of sampleTargets) {
    it(`parses real lesson ${target.level}/${target.file} cleanly`, () => {
      const fullPath = path.join(
        VAULT_ROOT,
        "topics",
        "japanese",
        target.level,
        "Daily_Lessons",
        target.file
      );
      expect(fs.existsSync(fullPath)).toBe(true);
      const raw = fs.readFileSync(fullPath, "utf8");
      const parsed = parseLessonMarkdown(makeMeta(target.level, target.file), raw);

      expect(parsed.steps.length).toBeGreaterThanOrEqual(2);
      const ids = parsed.steps.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  }

  it("smoke-parses ALL 153 Daily Lessons across N5, N4, and N3 with zero crashes", () => {
    const levels: JLPTLevel[] = ["N5", "N4", "N3"];
    let totalLessons = 0;
    let totalSteps = 0;
    let totalAudios = 0;
    let totalPdfs = 0;
    let totalBreaks = 0;

    for (const level of levels) {
      const dir = path.join(VAULT_ROOT, "topics", "japanese", level, "Daily_Lessons");
      const files = fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".md") && /^(buoi|tuan)-\d+/i.test(f))
        .sort();

      for (const file of files) {
        totalLessons++;
        const raw = fs.readFileSync(path.join(dir, file), "utf8");
        const parsed = parseLessonMarkdown(makeMeta(level, file, totalLessons), raw);
        expect(parsed.steps.length).toBeGreaterThanOrEqual(1);

        const ids = parsed.steps.map((s) => s.id);
        expect(new Set(ids).size).toBe(ids.length);

        totalSteps += parsed.steps.length;
        for (const step of parsed.steps) {
          if (step.isBreak) totalBreaks++;
          totalAudios += step.audios.length;
          totalPdfs += step.pdfs.length;
        }
      }
    }

    expect(totalLessons).toBe(153);
    expect(totalSteps).toBeGreaterThan(500);
    expect(totalAudios).toBeGreaterThan(0);
    expect(totalPdfs).toBeGreaterThan(0);
    expect(totalBreaks).toBeGreaterThan(0);
  });
});
