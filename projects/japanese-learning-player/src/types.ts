export type JLPTLevel = "N5" | "N4" | "N3";

export type ActivityType =
  | "OVERVIEW"
  | "REVIEW"
  | "KANA"
  | "VOCABULARY"
  | "KANJI"
  | "GRAMMAR"
  | "DRILL"
  | "LISTENING"
  | "READING"
  | "SPEAKING"
  | "WRITING"
  | "QUIZ"
  | "BREAK"
  | "MARKDOWN_CONTENT";

export type LessonStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "REVIEW_REQUIRED"
  | "COMPLETED";

export interface AudioResource {
  label: string;
  vaultPath: string;
  sourceType: "NATIVE" | "AI_TTS";
}

export interface PdfResource {
  label: string;
  vaultPath: string;
  page: number;
}

export interface ActivityStep {
  id: string;
  index: number;
  type: ActivityType;
  title: string;
  estimatedMin: number;
  markdown: string;
  audios: AudioResource[];
  pdfs: PdfResource[];
  isBreak?: boolean;
}

export interface LessonMeta {
  id: string;
  level: JLPTLevel;
  order: number;
  title: string;
  sourcePath: string;
  isWeekly: boolean;
}

export interface ParsedLesson {
  meta: LessonMeta;
  goalSummary: string;
  steps: ActivityStep[];
}

export interface ActiveSessionState {
  lessonId: string;
  sourcePath: string;
  stepIndex: number;
  stepId: string;
  completedStepIds: string[];
  flaggedStepIds: string[];
  activeStudySec: number;
  audioPositions: Record<string, number>; // vaultPath -> seconds
  isPaused: boolean;
  startedAt: string;
  lastSavedAt: string;
}

export interface LessonProgress {
  lessonId: string;
  status: LessonStatus;
  completedStepIds: string[];
  flaggedStepIds: string[];
  totalStudySec: number;
  sessionsCompleted: number;
  lastStudiedAt: string;
}

export interface UndoSnapshot {
  action: "STEP_COMPLETE" | "LESSON_COMPLETE";
  lessonId: string;
  stepId?: string;
  previousLessonStatus?: LessonStatus;
  timestamp: string;
}

export interface UserProgressData {
  schemaVersion: 1;
  updatedAt: string;
  activeSession: ActiveSessionState | null;
  lessons: Record<string, LessonProgress>;
  dailyStudySec: Record<string, number>; // YYYY-MM-DD -> active study seconds (excludes breaks!)
  lastUndo: UndoSnapshot | null;
}
