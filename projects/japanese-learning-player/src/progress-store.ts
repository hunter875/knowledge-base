import {
  ActiveSessionState,
  LessonProgress,
  UserProgressData,
} from "./types";

export function createEmptyProgressData(): UserProgressData {
  return {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    activeSession: null,
    lessons: {},
    dailyStudySec: {},
    lastUndo: null,
  };
}

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function sanitizeProgressData(raw: unknown): UserProgressData {
  if (!raw || typeof raw !== "object") {
    return createEmptyProgressData();
  }
  const obj = raw as Partial<UserProgressData>;
  return {
    schemaVersion: 1,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : new Date().toISOString(),
    activeSession: obj.activeSession && typeof obj.activeSession === "object" ? obj.activeSession : null,
    lessons: obj.lessons && typeof obj.lessons === "object" ? obj.lessons : {},
    dailyStudySec: obj.dailyStudySec && typeof obj.dailyStudySec === "object" ? obj.dailyStudySec : {},
    lastUndo: obj.lastUndo ?? null,
  };
}

/**
 * Pure state-transition manager for progress, session resume, active study timer, and undo.
 */
export class ProgressManager {
  data: UserProgressData;

  constructor(initial?: unknown) {
    this.data = sanitizeProgressData(initial);
  }

  startOrResumeSession(lessonId: string, sourcePath: string, firstStepId: string): ActiveSessionState {
    if (this.data.activeSession && this.data.activeSession.lessonId === lessonId) {
      this.data.activeSession.isPaused = false;
      this.data.activeSession.lastSavedAt = new Date().toISOString();
      return this.data.activeSession;
    }

    const existing = this.data.lessons[lessonId];
    const now = new Date().toISOString();
    const session: ActiveSessionState = {
      lessonId,
      sourcePath,
      stepIndex: 0,
      stepId: firstStepId,
      completedStepIds: existing ? [...existing.completedStepIds] : [],
      flaggedStepIds: existing ? [...existing.flaggedStepIds] : [],
      activeStudySec: 0,
      audioPositions: {},
      isPaused: false,
      startedAt: now,
      lastSavedAt: now,
    };

    this.data.activeSession = session;
    if (!existing) {
      this.data.lessons[lessonId] = {
        lessonId,
        status: "IN_PROGRESS",
        completedStepIds: [],
        flaggedStepIds: [],
        totalStudySec: 0,
        sessionsCompleted: 0,
        lastStudiedAt: now,
      };
    } else if (existing.status === "NOT_STARTED") {
      existing.status = "IN_PROGRESS";
    }
    this.data.updatedAt = now;
    return session;
  }

  recordActiveSeconds(deltaSec: number, isBreakStep: boolean): void {
    const sess = this.data.activeSession;
    if (!sess || sess.isPaused || isBreakStep || deltaSec <= 0) return;
    // Cap delta to prevent huge jumps after device sleep
    const safeDelta = Math.min(deltaSec, 30);
    sess.activeStudySec += safeDelta;
    const lp = this.data.lessons[sess.lessonId];
    if (lp) {
      lp.totalStudySec += safeDelta;
      lp.lastStudiedAt = new Date().toISOString();
    }
    const dayKey = getTodayKey();
    this.data.dailyStudySec[dayKey] = (this.data.dailyStudySec[dayKey] ?? 0) + safeDelta;
    sess.lastSavedAt = new Date().toISOString();
    this.data.updatedAt = sess.lastSavedAt;
  }

  moveToStep(nextIndex: number, nextStepId: string, markCurrentDoneId?: string): void {
    const sess = this.data.activeSession;
    if (!sess) return;
    const now = new Date().toISOString();

    if (markCurrentDoneId && !sess.completedStepIds.includes(markCurrentDoneId)) {
      sess.completedStepIds.push(markCurrentDoneId);
      this.data.lastUndo = {
        action: "STEP_COMPLETE",
        lessonId: sess.lessonId,
        stepId: markCurrentDoneId,
        timestamp: now,
      };
    }

    sess.stepIndex = nextIndex;
    sess.stepId = nextStepId;
    sess.lastSavedAt = now;

    const lp = this.data.lessons[sess.lessonId];
    if (lp) {
      lp.completedStepIds = [...sess.completedStepIds];
      lp.lastStudiedAt = now;
    }
    this.data.updatedAt = now;
  }

  toggleFlagStep(stepId: string): boolean {
    const sess = this.data.activeSession;
    if (!sess) return false;
    const idx = sess.flaggedStepIds.indexOf(stepId);
    let flagged: boolean;
    if (idx >= 0) {
      sess.flaggedStepIds.splice(idx, 1);
      flagged = false;
    } else {
      sess.flaggedStepIds.push(stepId);
      flagged = true;
    }
    const lp = this.data.lessons[sess.lessonId];
    if (lp) lp.flaggedStepIds = [...sess.flaggedStepIds];
    this.data.updatedAt = new Date().toISOString();
    return flagged;
  }

  saveAudioPosition(vaultPath: string, seconds: number): void {
    const sess = this.data.activeSession;
    if (!sess || !Number.isFinite(seconds) || seconds < 0) return;
    sess.audioPositions[vaultPath] = Math.floor(seconds);
    sess.lastSavedAt = new Date().toISOString();
  }

  completeActiveSession(finalStepId: string): LessonProgress | null {
    const sess = this.data.activeSession;
    if (!sess) return null;
    const now = new Date().toISOString();

    if (!sess.completedStepIds.includes(finalStepId)) {
      sess.completedStepIds.push(finalStepId);
    }

    const lp = this.data.lessons[sess.lessonId] ?? {
      lessonId: sess.lessonId,
      status: "IN_PROGRESS",
      completedStepIds: [],
      flaggedStepIds: [],
      totalStudySec: 0,
      sessionsCompleted: 0,
      lastStudiedAt: now,
    };

    const prevStatus = lp.status;
    lp.completedStepIds = [...sess.completedStepIds];
    lp.flaggedStepIds = [...sess.flaggedStepIds];
    lp.sessionsCompleted += 1;
    lp.status = lp.flaggedStepIds.length > 0 ? "REVIEW_REQUIRED" : "COMPLETED";
    lp.lastStudiedAt = now;
    this.data.lessons[sess.lessonId] = lp;

    this.data.lastUndo = {
      action: "LESSON_COMPLETE",
      lessonId: sess.lessonId,
      previousLessonStatus: prevStatus,
      timestamp: now,
    };
    this.data.activeSession = null;
    this.data.updatedAt = now;
    return lp;
  }

  undoLastAction(): boolean {
    const u = this.data.lastUndo;
    if (!u) return false;
    const lp = this.data.lessons[u.lessonId];
    if (!lp) return false;

    if (u.action === "STEP_COMPLETE" && u.stepId) {
      lp.completedStepIds = lp.completedStepIds.filter((id) => id !== u.stepId);
      if (this.data.activeSession && this.data.activeSession.lessonId === u.lessonId) {
        this.data.activeSession.completedStepIds = [...lp.completedStepIds];
      }
    } else if (u.action === "LESSON_COMPLETE") {
      lp.status = u.previousLessonStatus ?? "IN_PROGRESS";
      lp.sessionsCompleted = Math.max(0, lp.sessionsCompleted - 1);
    }

    this.data.lastUndo = null;
    this.data.updatedAt = new Date().toISOString();
    return true;
  }
}
