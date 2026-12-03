import { describe, expect, it } from "vitest";
import { ProgressManager, sanitizeProgressData } from "../src/progress-store";

describe("ProgressManager", () => {
  it("sanitizes null/corrupted storage safely", () => {
    const clean = sanitizeProgressData(null);
    expect(clean.schemaVersion).toBe(1);
    expect(clean.activeSession).toBeNull();
    expect(clean.lessons).toEqual({});

    const fromBroken = sanitizeProgressData("not-an-object");
    expect(fromBroken.schemaVersion).toBe(1);
    expect(fromBroken.activeSession).toBeNull();
  });

  it("starts, resumes, tracks active study time, and excludes Break/Paused time", () => {
    const pm = new ProgressManager();
    const s1 = pm.startOrResumeSession("N5:buoi-01", "topics/japanese/N5/Daily_Lessons/buoi-01.md", "step-0");
    expect(s1.lessonId).toBe("N5:buoi-01");
    expect(pm.data.lessons["N5:buoi-01"].status).toBe("IN_PROGRESS");

    // Normal active study ticks
    pm.recordActiveSeconds(10, false);
    expect(pm.data.activeSession?.activeStudySec).toBe(10);
    expect(pm.data.lessons["N5:buoi-01"].totalStudySec).toBe(10);

    // Break step MUST NOT count toward active study time
    pm.recordActiveSeconds(10, true);
    expect(pm.data.activeSession?.activeStudySec).toBe(10);

    // Paused state MUST NOT count toward active study time
    pm.data.activeSession!.isPaused = true;
    pm.recordActiveSeconds(10, false);
    expect(pm.data.activeSession?.activeStudySec).toBe(10);

    // Resume unpauses session
    const sResumed = pm.startOrResumeSession("N5:buoi-01", "topics/japanese/N5/Daily_Lessons/buoi-01.md", "step-0");
    expect(sResumed.isPaused).toBe(false);

    // Device sleep spike is capped at 30s per tick
    pm.recordActiveSeconds(3600, false);
    expect(pm.data.activeSession?.activeStudySec).toBe(40);
  });

  it("tracks step movement, audio positions, flags, completion status, and undo", () => {
    const pm = new ProgressManager();
    pm.startOrResumeSession("N5:buoi-07", "topics/japanese/N5/Daily_Lessons/buoi-07.md", "s0");

    pm.saveAudioPosition("local_oversized/irodori-audio/starter/a.mp3", 42.9);
    expect(pm.data.activeSession?.audioPositions["local_oversized/irodori-audio/starter/a.mp3"]).toBe(42);

    pm.moveToStep(1, "s1", "s0");
    expect(pm.data.activeSession?.stepIndex).toBe(1);
    expect(pm.data.activeSession?.completedStepIds).toEqual(["s0"]);

    // Undo step completion
    expect(pm.undoLastAction()).toBe(true);
    expect(pm.data.activeSession?.completedStepIds).toEqual([]);
    expect(pm.undoLastAction()).toBe(false);

    // Flag a step -> completing lesson should mark REVIEW_REQUIRED
    expect(pm.toggleFlagStep("s1")).toBe(true);
    const doneWithFlag = pm.completeActiveSession("s1");
    expect(doneWithFlag?.status).toBe("REVIEW_REQUIRED");
    expect(doneWithFlag?.sessionsCompleted).toBe(1);
    expect(pm.data.activeSession).toBeNull();

    // Undo lesson completion restores previous status
    expect(pm.undoLastAction()).toBe(true);
    expect(pm.data.lessons["N5:buoi-07"].status).toBe("IN_PROGRESS");
    expect(pm.data.lessons["N5:buoi-07"].sessionsCompleted).toBe(0);

    // Unflag and complete cleanly -> COMPLETED
    pm.startOrResumeSession("N5:buoi-07", "topics/japanese/N5/Daily_Lessons/buoi-07.md", "s0");
    expect(pm.toggleFlagStep("s1")).toBe(false);
    const doneClean = pm.completeActiveSession("s1");
    expect(doneClean?.status).toBe("COMPLETED");
    expect(doneClean?.sessionsCompleted).toBe(1);
  });
});
