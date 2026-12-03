import { App, TFile } from "obsidian";
import { JLPTLevel, LessonMeta } from "./types";

const LEVELS: JLPTLevel[] = ["N5", "N4", "N3"];

/**
 * Dynamically discovers all Daily Lessons inside topics/japanese/{N5,N4,N3}/Daily_Lessons/
 * using Obsidian's Vault API (zero hardcoded OS paths, 100% portable Windows & Android).
 */
export function discoverCurriculumLessons(app: App): LessonMeta[] {
  const allFiles = app.vault.getMarkdownFiles();
  const lessons: LessonMeta[] = [];

  for (const level of LEVELS) {
    const prefix = `topics/japanese/${level}/Daily_Lessons/`;
    const matched = allFiles
      .filter((f: TFile) => {
        const p = f.path.replace(/\\/g, "/");
        return p.startsWith(prefix) && /^(buoi|tuan)-\d+$/i.test(f.basename);
      })
      .map((f: TFile) => {
        const numMatch = f.basename.match(/(\d+)$/);
        const order = numMatch ? parseInt(numMatch[1], 10) : 999;
        const isWeekly = f.basename.startsWith("tuan-");
        const label = isWeekly ? `${level} — Tuần ${order}` : `${level} — Buổi ${order}`;
        return {
          id: `${level.toLowerCase()}-${f.basename}`,
          level,
          order,
          title: label,
          sourcePath: f.path.replace(/\\/g, "/"),
          isWeekly,
        } as LessonMeta;
      })
      .sort((a, b) => a.order - b.order);

    lessons.push(...matched);
  }

  return lessons;
}
