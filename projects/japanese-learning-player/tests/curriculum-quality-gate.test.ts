import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { App, TFile } from "obsidian";
import { discoverCurriculumLessons } from "../src/curriculum-index";
import { parseLessonMarkdown, stripExtractedAudioEmbeds } from "../src/lesson-parser";
import { JLPTLevel, LessonMeta } from "../src/types";

const VAULT_ROOT = path.resolve(__dirname, "../../..");

describe("Quality Gate — Full 153-Lesson Integrity & Lifecycle Invariants", () => {
  it("discoverCurriculumLessons finds exactly 153 lessons sorted numerically and skips _index.md / stray notes", () => {
    const fakeFiles: TFile[] = [];
    const levels: JLPTLevel[] = ["N5", "N4", "N3"];
    for (const level of levels) {
      const dir = path.join(VAULT_ROOT, "topics", "japanese", level, "Daily_Lessons");
      for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md"))) {
        fakeFiles.push({
          path: `topics/japanese/${level}/Daily_Lessons/${f}`,
          basename: f.replace(/\.md$/i, ""),
        } as unknown as TFile);
      }
      // Inject a synthetic stray file to prove it is ignored
      fakeFiles.push({
        path: `topics/japanese/${level}/Daily_Lessons/README.md`,
        basename: "README",
      } as unknown as TFile);
    }

    const fakeApp = {
      vault: { getMarkdownFiles: () => fakeFiles },
    } as unknown as App;

    const discovered = discoverCurriculumLessons(fakeApp);
    expect(discovered).toHaveLength(153);
    expect(discovered.filter((l) => l.level === "N5")).toHaveLength(66);
    expect(discovered.filter((l) => l.level === "N4")).toHaveLength(59);
    expect(discovered.filter((l) => l.level === "N3")).toHaveLength(28);

    // Verify numeric ordering (buoi-2 comes before buoi-10!)
    const n5Orders = discovered.filter((l) => l.level === "N5").map((l) => l.order);
    for (let i = 1; i < n5Orders.length; i++) {
      expect(n5Orders[i]).toBeGreaterThan(n5Orders[i - 1]);
    }
  });

  it("stripExtractedAudioEmbeds removes duplicate audio embeds without harming prose, tables, or <details>", () => {
    const md = [
      "Nghe đoạn hội thoại sau:",
      "![Audio Irodori](../../../../local_oversized/irodori-audio/starter/01.mp3)",
      "",
      "| Cột 1 | Cột 2 |",
      "| --- | --- |",
      "| A | B |",
      "",
      "<details>",
      "<summary>Transcript</summary>",
      "こんにちは",
      "</details>",
    ].join("\n");

    const cleaned = stripExtractedAudioEmbeds(md);
    expect(cleaned).not.toContain(".mp3");
    expect(cleaned).toContain("Nghe đoạn hội thoại sau:");
    expect(cleaned).toContain("| A | B |");
    expect(cleaned).toContain("<details>");
    expect(cleaned).toContain("こんにちは");
  });

  it("enforces ZERO missing audio/PDFs, ZERO unclosed <details>/fences, ZERO bad breaks across all 153 lessons", () => {
    const levels: JLPTLevel[] = ["N5", "N4", "N3"];
    const missingAudios: string[] = [];
    const missingPdfs: string[] = [];
    const unclosedDetails: string[] = [];
    const unclosedFences: string[] = [];
    const badBreaks: string[] = [];
    const tinySteps: string[] = [];

    let lessonCount = 0;
    let totalSteps = 0;

    for (const level of levels) {
      const dir = path.join(VAULT_ROOT, "topics", "japanese", level, "Daily_Lessons");
      const files = fs
        .readdirSync(dir)
        .filter((f) => /^(buoi|tuan)-\d+\.md$/i.test(f))
        .sort();

      for (const file of files) {
        lessonCount++;
        const sourcePath = `topics/japanese/${level}/Daily_Lessons/${file}`;
        const meta: LessonMeta = {
          id: `${level.toLowerCase()}-${file.replace(/\.md$/, "")}`,
          level,
          order: lessonCount,
          title: file,
          sourcePath,
          isWeekly: file.startsWith("tuan-"),
        };
        const raw = fs.readFileSync(path.join(dir, file), "utf8");
        const parsed = parseLessonMarkdown(meta, raw);
        totalSteps += parsed.steps.length;

        // First and last step must never be a Break
        if (parsed.steps[0]?.isBreak) badBreaks.push(`${level}/${file} starts with BREAK`);
        if (parsed.steps[parsed.steps.length - 1]?.isBreak) {
          badBreaks.push(`${level}/${file} ends with BREAK`);
        }

        for (const st of parsed.steps) {
          for (const aud of st.audios) {
            if (!fs.existsSync(path.join(VAULT_ROOT, aud.vaultPath))) {
              missingAudios.push(`${level}/${file} -> ${aud.vaultPath}`);
            }
          }
          for (const pdf of st.pdfs) {
            if (!fs.existsSync(path.join(VAULT_ROOT, pdf.vaultPath))) {
              missingPdfs.push(`${level}/${file} -> ${pdf.vaultPath}`);
            }
          }
          if (!st.isBreak) {
            // Count only real HTML block <details> / </details> lines (not inline `<details>` prose)
            const lines = st.markdown.split("\n");
            let openD = 0;
            let closeD = 0;
            for (const l of lines) {
              const t = l.trim();
              if (/^<details\b/i.test(t)) openD++;
              if (/^<\/details>/i.test(t)) closeD++;
            }
            if (openD !== closeD) {
              unclosedDetails.push(`${level}/${file} [${st.title}] open=${openD} close=${closeD}`);
            }
            const fences = (st.markdown.match(/^```/gm) || []).length;
            if (fences % 2 !== 0) {
              unclosedFences.push(`${level}/${file} [${st.title}] fences=${fences}`);
            }
            if (st.markdown.length < 35) {
              tinySteps.push(`${level}/${file} [${st.title}] len=${st.markdown.length}`);
            }
          }
        }
      }
    }

    expect(lessonCount).toBe(153);
    expect(totalSteps).toBeGreaterThan(1500);
    expect(missingAudios).toEqual([]);
    expect(missingPdfs).toEqual([]);
    expect(unclosedDetails).toEqual([]);
    expect(unclosedFences).toEqual([]);
    expect(badBreaks).toEqual([]);
    expect(tinySteps).toEqual([]);
  });

  it("specifically verifies N5/buoi-06.md is no longer swallowed by inline `<details>` prose", () => {
    const raw = fs.readFileSync(
      path.join(VAULT_ROOT, "topics", "japanese", "N5", "Daily_Lessons", "buoi-06.md"),
      "utf8"
    );
    const parsed = parseLessonMarkdown(
      {
        id: "n5-buoi-06",
        level: "N5",
        order: 6,
        title: "N5 — Buổi 6",
        sourcePath: "topics/japanese/N5/Daily_Lessons/buoi-06.md",
        isWeekly: false,
      },
      raw
    );
    // Previously swallowed down to 4 steps; now must properly split all sections
    expect(parsed.steps.length).toBeGreaterThanOrEqual(6);
    expect(parsed.steps.some((s) => /Tổng Kiểm Tra/i.test(s.title))).toBe(true);
  });
});
