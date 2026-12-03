import { Component, ItemView, MarkdownRenderer, Notice, TFile, WorkspaceLeaf } from "obsidian";
import type JapaneseLearningPlugin from "./main";
import { discoverCurriculumLessons } from "./curriculum-index";
import { parseLessonMarkdown, stripExtractedAudioEmbeds } from "./lesson-parser";
import { ActivityStep, JLPTLevel, LessonMeta, ParsedLesson } from "./types";

export const SESSION_PLAYER_VIEW_TYPE = "japanese-learning-player-view";

const ACTIVITY_LABELS: Record<string, string> = {
  OVERVIEW: "Tổng quan",
  REVIEW: "Ôn tập",
  KANA: "Bảng chữ cái",
  VOCABULARY: "Từ vựng",
  KANJI: "Kanji",
  GRAMMAR: "Ngữ pháp",
  DRILL: "Luyện phản xạ",
  LISTENING: "Luyện nghe",
  READING: "Đọc hiểu",
  SPEAKING: "Luyện nói",
  WRITING: "Luyện viết",
  QUIZ: "Mini-Test",
  BREAK: "Nghỉ 10 phút",
  MARKDOWN_CONTENT: "Bài học",
};

function formatTime(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export class SessionPlayerView extends ItemView {
  plugin: JapaneseLearningPlugin;
  private lessons: LessonMeta[] = [];
  private selectedLevel: JLPTLevel = "N5";
  private currentLesson: ParsedLesson | null = null;
  private mode: "HOME" | "PLAYER" = "HOME";

  private activeAudioEls: HTMLAudioElement[] = [];
  private activeBlobUrls: string[] = [];
  private stepRenderComponent: Component | null = null;
  private renderToken = 0;
  private studyTimerId: number | null = null;
  private breakTimerId: number | null = null;
  private breakRemainingSec = 600;
  private breakRunning = false;
  private timerBadgeEl: HTMLElement | null = null;

  constructor(leaf: WorkspaceLeaf, plugin: JapaneseLearningPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string {
    return SESSION_PLAYER_VIEW_TYPE;
  }

  getDisplayText(): string {
    return "Japanese Learning Player";
  }

  getIcon(): string {
    return "book-open";
  }

  async onOpen(): Promise<void> {
    this.lessons = discoverCurriculumLessons(this.app);

    // Auto-restore active session if one exists
    const active = this.plugin.progress.data.activeSession;
    if (active) {
      const meta = this.lessons.find((l) => l.id === active.lessonId);
      if (meta) {
        await this.openLesson(meta, true);
        return;
      }
    }

    this.mode = "HOME";
    this.render();
  }

  async onClose(): Promise<void> {
    this.stopAllAudio();
    this.stopTimers();
    this.unloadStepComponent();
    await this.plugin.persistProgress();
  }

  private unloadStepComponent(): void {
    if (this.stepRenderComponent) {
      this.stepRenderComponent.unload();
      this.stepRenderComponent = null;
    }
  }

  private stopAllAudio(): void {
    for (const el of this.activeAudioEls) {
      try {
        el.pause();
        el.removeAttribute("src");
        el.load();
      } catch {
        // ignore
      }
    }
    this.activeAudioEls = [];
    for (const url of this.activeBlobUrls) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
    this.activeBlobUrls = [];
  }

  private stopTimers(): void {
    if (this.studyTimerId !== null) {
      window.clearInterval(this.studyTimerId);
      this.studyTimerId = null;
    }
    if (this.breakTimerId !== null) {
      window.clearInterval(this.breakTimerId);
      this.breakTimerId = null;
    }
    this.breakRunning = false;
  }

  private startStudyTimer(): void {
    if (this.studyTimerId !== null) window.clearInterval(this.studyTimerId);
    let ticksSinceSave = 0;
    this.studyTimerId = window.setInterval(() => {
      if (this.mode !== "PLAYER" || !this.currentLesson) return;
      const sess = this.plugin.progress.data.activeSession;
      if (!sess || sess.isPaused) return;
      const step = this.currentLesson.steps[sess.stepIndex];
      if (!step || step.isBreak) return;

      this.plugin.progress.recordActiveSeconds(1, false);
      if (this.timerBadgeEl) {
        this.timerBadgeEl.setText(`⏱ ${formatTime(sess.activeStudySec)}`);
      }
      ticksSinceSave++;
      if (ticksSinceSave >= 15) {
        ticksSinceSave = 0;
        void this.plugin.persistProgress();
      }
    }, 1000);
  }

  async openLesson(meta: LessonMeta, isResume = false): Promise<void> {
    const file = this.app.vault.getAbstractFileByPath(meta.sourcePath);
    if (!(file instanceof TFile)) {
      new Notice(`Không tìm thấy file bài học: ${meta.sourcePath}`);
      return;
    }
    const raw = await this.app.vault.cachedRead(file);
    const parsed = parseLessonMarkdown(meta, raw);
    this.currentLesson = parsed;

    const sess = this.plugin.progress.startOrResumeSession(
      meta.id,
      meta.sourcePath,
      parsed.steps[0].id
    );

    if (isResume) {
      // Restore by stable stepId first, fallback to clamped stepIndex
      const byId = parsed.steps.findIndex((s) => s.id === sess.stepId);
      sess.stepIndex =
        byId >= 0 ? byId : Math.min(Math.max(0, sess.stepIndex), parsed.steps.length - 1);
      sess.stepId = parsed.steps[sess.stepIndex].id;
    }

    await this.plugin.persistProgress();
    this.mode = "PLAYER";
    this.startStudyTimer();
    this.render();
  }

  private render(): void {
    this.renderToken++;
    this.stopAllAudio();
    this.unloadStepComponent();
    if (this.breakTimerId !== null) {
      window.clearInterval(this.breakTimerId);
      this.breakTimerId = null;
      this.breakRunning = false;
    }

    const container = this.containerEl.children[1] as HTMLElement;
    container.empty();
    container.addClass("jlp-root");

    if (this.mode === "HOME" || !this.currentLesson) {
      this.renderHome(container);
    } else {
      this.renderPlayer(container);
    }
  }

  private renderHome(container: HTMLElement): void {
    const wrap = container.createDiv({ cls: "jlp-home" });
    wrap.createEl("h2", { text: "🇯🇵 Japanese Learning Player", cls: "jlp-home-title" });

    const data = this.plugin.progress.data;
    const active = data.activeSession;

    // 1. Primary Action Card (Resume or Start Next)
    const hero = wrap.createDiv({ cls: "jlp-card jlp-hero" });
    if (active) {
      const meta = this.lessons.find((l) => l.id === active.lessonId);
      hero.createDiv({ text: "PHIÊN ĐANG HỌC DỞ", cls: "jlp-kicker" });
      hero.createEl("h3", { text: meta ? meta.title : active.lessonId });
      hero.createEl("p", {
        text: `Đã học ${formatTime(active.activeStudySec)} · Đang ở bước ${active.stepIndex + 1}`,
        cls: "jlp-muted",
      });
      const btn = hero.createEl("button", {
        text: "▶ Tiếp tục buổi học",
        cls: "jlp-btn jlp-btn-primary jlp-btn-full",
      });
      btn.onclick = () => {
        if (meta) void this.openLesson(meta, true);
      };
    } else {
      const nextLesson =
        this.lessons.find((l) => data.lessons[l.id]?.status !== "COMPLETED") ??
        this.lessons[0];
      hero.createDiv({ text: "BUỔI HỌC ĐỀ XUẤT HÔM NAY", cls: "jlp-kicker" });
      hero.createEl("h3", { text: nextLesson ? nextLesson.title : "Chưa tìm thấy bài học" });
      if (nextLesson) {
        const btn = hero.createEl("button", {
          text: "▶ Bắt đầu học ngay",
          cls: "jlp-btn jlp-btn-primary jlp-btn-full",
        });
        btn.onclick = () => void this.openLesson(nextLesson, false);
      }
    }

    // 2. Progress Summary Row
    const stats = wrap.createDiv({ cls: "jlp-stats-row" });
    for (const lvl of ["N5", "N4", "N3"] as JLPTLevel[]) {
      const lvlLessons = this.lessons.filter((l) => l.level === lvl);
      const done = lvlLessons.filter(
        (l) => data.lessons[l.id]?.status === "COMPLETED"
      ).length;
      const pill = stats.createDiv({ cls: "jlp-stat-pill" });
      pill.createDiv({ text: lvl, cls: "jlp-stat-lbl" });
      pill.createDiv({ text: `${done}/${lvlLessons.length}`, cls: "jlp-stat-val" });
    }
    const totalSec = Object.values(data.dailyStudySec).reduce((a, b) => a + b, 0);
    const timePill = stats.createDiv({ cls: "jlp-stat-pill" });
    timePill.createDiv({ text: "Thực học", cls: "jlp-stat-lbl" });
    timePill.createDiv({ text: `${Math.floor(totalSec / 60)}p`, cls: "jlp-stat-val" });

    // Undo button if available
    if (data.lastUndo) {
      const undoRow = wrap.createDiv({ cls: "jlp-undo-row" });
      const undoBtn = undoRow.createEl("button", {
        text: "↩ Hoàn tác thao tác hoàn thành gần nhất",
        cls: "jlp-btn jlp-btn-ghost",
      });
      undoBtn.onclick = async () => {
        if (this.plugin.progress.undoLastAction()) {
          await this.plugin.persistProgress();
          new Notice("Đã hoàn tác thao tác gần nhất.");
          this.render();
        }
      };
    }

    // 3. Level Tabs + Lesson List
    const tabs = wrap.createDiv({ cls: "jlp-tabs" });
    for (const lvl of ["N5", "N4", "N3"] as JLPTLevel[]) {
      const tBtn = tabs.createEl("button", {
        text: lvl,
        cls: `jlp-tab ${this.selectedLevel === lvl ? "is-active" : ""}`,
      });
      tBtn.onclick = () => {
        this.selectedLevel = lvl;
        this.render();
      };
    }

    const listEl = wrap.createDiv({ cls: "jlp-lesson-list" });
    const filtered = this.lessons.filter((l) => l.level === this.selectedLevel);
    for (const meta of filtered) {
      const lp = data.lessons[meta.id];
      const status = lp?.status ?? "NOT_STARTED";
      const row = listEl.createDiv({ cls: `jlp-lesson-row jlp-status-${status.toLowerCase()}` });
      row.createSpan({ text: meta.title, cls: "jlp-lesson-name" });
      const badgeMap: Record<string, string> = {
        NOT_STARTED: "Chưa học",
        IN_PROGRESS: "Đang học",
        REVIEW_REQUIRED: "Cần ôn",
        COMPLETED: "✅ Xong",
      };
      row.createSpan({ text: badgeMap[status] ?? status, cls: "jlp-badge" });
      row.onclick = () => void this.openLesson(meta, active?.lessonId === meta.id);
    }
  }

  private renderPlayer(container: HTMLElement): void {
    const lesson = this.currentLesson!;
    const sess = this.plugin.progress.data.activeSession!;
    const total = lesson.steps.length;
    // Defensive clamp in case the underlying lesson file was edited mid-session
    if (sess.stepIndex < 0 || sess.stepIndex >= total) {
      sess.stepIndex = Math.min(Math.max(0, sess.stepIndex), total - 1);
      sess.stepId = lesson.steps[sess.stepIndex].id;
    }
    const step: ActivityStep = lesson.steps[sess.stepIndex];
    const pct = Math.round(((sess.stepIndex + 1) / total) * 100);
    const isFlagged = sess.flaggedStepIds.includes(step.id);

    const shell = container.createDiv({ cls: "jlp-player-shell" });

    // --- SLIM SINGLE-ROW TOP BAR ---
    const top = shell.createDiv({ cls: "jlp-topbar" });
    const topRow = top.createDiv({ cls: "jlp-topbar-row" });

    const menuBtn = topRow.createEl("button", { text: "☰", cls: "jlp-top-btn", title: "Danh sách bài" });
    menuBtn.onclick = async () => {
      await this.plugin.persistProgress();
      this.mode = "HOME";
      this.render();
    };

    const shortLesson = lesson.meta.title.replace(/\s*—\s*/g, " ");
    const titleBox = topRow.createDiv({ cls: "jlp-title-box" });
    titleBox.createSpan({
      text: `${shortLesson} · ${sess.stepIndex + 1}/${total}`,
      cls: "jlp-top-title",
    });

    this.timerBadgeEl = topRow.createSpan({
      text: sess.isPaused ? "⏸" : `⏱ ${formatTime(sess.activeStudySec)}`,
      cls: "jlp-timer-badge",
    });

    const pauseBtn = topRow.createEl("button", {
      text: sess.isPaused ? "▶" : "⏸",
      cls: "jlp-top-btn",
      title: sess.isPaused ? "Tiếp tục tính giờ" : "Tạm dừng",
    });
    pauseBtn.onclick = async () => {
      sess.isPaused = !sess.isPaused;
      pauseBtn.setText(sess.isPaused ? "▶" : "⏸");
      pauseBtn.setAttribute("title", sess.isPaused ? "Tiếp tục tính giờ" : "Tạm dừng");
      if (this.timerBadgeEl) {
        this.timerBadgeEl.setText(
          sess.isPaused ? "⏸" : `⏱ ${formatTime(sess.activeStudySec)}`
        );
      }
      await this.plugin.persistProgress();
    };

    const flagBtn = topRow.createEl("button", {
      text: "🔖",
      cls: `jlp-top-btn ${isFlagged ? "is-flagged" : ""}`,
      title: "Đánh dấu cần ôn lại",
    });
    flagBtn.onclick = async () => {
      const nowFlagged = this.plugin.progress.toggleFlagStep(step.id);
      flagBtn.toggleClass("is-flagged", nowFlagged);
      await this.plugin.persistProgress();
      new Notice(nowFlagged ? "Đã đánh dấu bước này cần ôn lại." : "Đã bỏ đánh dấu ôn lại.");
    };

    const srcBtn = topRow.createEl("button", {
      text: "📄",
      cls: "jlp-top-btn",
      title: "Mở file Markdown gốc",
    });
    srcBtn.onclick = async () => {
      await this.plugin.persistProgress();
      await this.app.workspace.openLinkText(lesson.meta.sourcePath, "", true);
    };

    const barTrack = top.createDiv({ cls: "jlp-progress-track" });
    const barFill = barTrack.createDiv({ cls: "jlp-progress-fill" });
    barFill.style.width = `${pct}%`;

    // --- CENTER SCROLLABLE STAGE ---
    const stage = shell.createDiv({ cls: "jlp-stage" });
    stage.scrollTop = 0;

    const card = stage.createDiv({ cls: "jlp-card jlp-step-card" });
    const badgeRow = card.createDiv({ cls: "jlp-step-kicker-row" });
    badgeRow.createSpan({
      text: `Bước ${sess.stepIndex + 1}/${total} · ${ACTIVITY_LABELS[step.type] ?? step.type}`,
      cls: "jlp-kicker",
    });
    card.createEl("h3", { text: step.title, cls: "jlp-step-heading" });

    if (step.isBreak) {
      this.renderBreakStage(card, step, async () => {
        if (sess.stepIndex < total - 1) {
          const nextStep = lesson.steps[sess.stepIndex + 1];
          this.plugin.progress.moveToStep(sess.stepIndex + 1, nextStep.id, step.id);
          await this.plugin.persistProgress();
          this.render();
        }
      });
    } else {
      // Dedicated Audio Deck (Native vs AI TTS clearly labeled)
      if (step.audios.length > 0) {
        this.renderAudioDeck(card, step);
      }

      // Dedicated 1-Tap PDF Page Buttons
      if (step.pdfs.length > 0) {
        const pdfRow = card.createDiv({ cls: "jlp-pdf-row" });
        for (const pdf of step.pdfs) {
          const pBtn = pdfRow.createEl("button", {
            text: `📖 ${pdf.label} (Trang ${pdf.page})`,
            cls: "jlp-btn jlp-btn-secondary",
          });
          // Verify existence via vault index OR adapter (handles local_oversized reliably)
          void this.vaultFileExists(pdf.vaultPath).then((exists) => {
            if (!exists) {
              pBtn.removeClass("jlp-btn-secondary");
              pBtn.addClass("jlp-btn-warn");
            }
          });
          pBtn.onclick = async () => {
            const exists = await this.vaultFileExists(pdf.vaultPath);
            if (!exists) {
              new Notice(
                `Thiếu file PDF cục bộ: ${pdf.vaultPath}. Hãy chép thư mục local_oversized/ vào vault.`
              );
              return;
            }
            await this.plugin.persistProgress();
            await this.app.workspace.openLinkText(
              `${pdf.vaultPath}#page=${pdf.page}`,
              lesson.meta.sourcePath,
              true
            );
          };
        }
      }

      // Render Step Markdown natively via Obsidian MarkdownRenderer with a dedicated child Component
      const bodyEl = card.createDiv({ cls: "jlp-md-body markdown-rendered" });
      const renderMd =
        step.audios.length > 0 ? stripExtractedAudioEmbeds(step.markdown) : step.markdown;
      this.stepRenderComponent = new Component();
      this.stepRenderComponent.load();
      void MarkdownRenderer.render(
        this.app,
        renderMd,
        bodyEl,
        lesson.meta.sourcePath,
        this.stepRenderComponent
      );
    }

    // --- CLEAN 2-BUTTON BOTTOM NAVIGATION BAR (Thumb-friendly, never crowded) ---
    const nav = shell.createDiv({ cls: "jlp-bottombar" });

    const prevBtn = nav.createEl("button", { text: "← Trước", cls: "jlp-btn jlp-btn-ghost jlp-btn-prev" });
    prevBtn.disabled = sess.stepIndex === 0;
    prevBtn.onclick = async () => {
      if (sess.stepIndex > 0) {
        const prevStep = lesson.steps[sess.stepIndex - 1];
        this.plugin.progress.moveToStep(sess.stepIndex - 1, prevStep.id);
        await this.plugin.persistProgress();
        this.render();
      }
    };

    const isLast = sess.stepIndex === total - 1;
    const nextBtn = nav.createEl("button", {
      text: isLast ? "✅ Hoàn thành" : step.isBreak ? "Bỏ qua nghỉ →" : "Tiếp theo →",
      cls: "jlp-btn jlp-btn-primary jlp-btn-next",
    });
    nextBtn.onclick = async () => {
      if (!isLast) {
        const nextStep = lesson.steps[sess.stepIndex + 1];
        this.plugin.progress.moveToStep(sess.stepIndex + 1, nextStep.id, step.id);
        await this.plugin.persistProgress();
        this.render();
      } else {
        const done = this.plugin.progress.completeActiveSession(step.id);
        await this.plugin.persistProgress();
        new Notice(
          done?.status === "REVIEW_REQUIRED"
            ? `Hoàn thành ${lesson.meta.title} (có ${done.flaggedStepIds.length} mục đánh dấu cần ôn lại)!`
            : `🎉 Đã hoàn thành ${lesson.meta.title}!`
        );
        this.mode = "HOME";
        this.currentLesson = null;
        this.render();
      }
    };
  }

  private async vaultFileExists(vaultPath: string): Promise<boolean> {
    if (this.app.vault.getAbstractFileByPath(vaultPath)) return true;
    try {
      return await this.app.vault.adapter.exists(vaultPath);
    } catch {
      return false;
    }
  }

  private getAudioMimeType(vaultPath: string): string {
    const lower = vaultPath.toLowerCase();
    if (lower.endsWith(".wav")) return "audio/wav";
    if (lower.endsWith(".m4a")) return "audio/mp4";
    return "audio/mpeg";
  }

  /**
   * Build a 100% Android-safe playable audio URL.
   * On Obsidian Android (Capacitor WebView), adapter.getResourcePath() fails on filenames
   * containing square brackets `[` `]` (which 147 Irodori tracks have) or special chars.
   * Loading via adapter.readBinary() -> Blob URL bypasses WebView URL-encoding bugs completely,
   * and is revoked automatically when leaving the step.
   */
  private async loadPlayableAudioUrl(vaultPath: string): Promise<string> {
    try {
      const buf = await this.app.vault.adapter.readBinary(vaultPath);
      const blob = new Blob([buf], { type: this.getAudioMimeType(vaultPath) });
      const blobUrl = URL.createObjectURL(blob);
      this.activeBlobUrls.push(blobUrl);
      return blobUrl;
    } catch {
      return this.app.vault.adapter.getResourcePath(vaultPath);
    }
  }

  private renderAudioDeck(parent: HTMLElement, step: ActivityStep): void {
    const deck = parent.createDiv({ cls: "jlp-audio-deck" });
    const sess = this.plugin.progress.data.activeSession!;
    const token = this.renderToken;

    for (const aud of step.audios) {
      const box = deck.createDiv({ cls: "jlp-audio-item" });
      const hdr = box.createDiv({ cls: "jlp-audio-hdr" });
      hdr.createSpan({
        text: aud.sourceType === "NATIVE" ? "🎧 Bản ngữ" : "🤖 AI TTS",
        cls: `jlp-audio-tag ${aud.sourceType === "NATIVE" ? "is-native" : "is-tts"}`,
      });
      hdr.createSpan({ text: aud.label, cls: "jlp-audio-label" });

      const bodySlot = box.createDiv();
      void (async () => {
        const exists = await this.vaultFileExists(aud.vaultPath);
        if (token !== this.renderToken) return;
        if (!exists) {
          bodySlot.createDiv({
            text: `⚠️ Không tìm thấy audio cục bộ: ${aud.vaultPath}. Bạn vẫn có thể bỏ qua bước này hoặc chép local_oversized/ vào vault.`,
            cls: "jlp-missing-warn",
          });
          return;
        }

        const audioUrl = await this.loadPlayableAudioUrl(aud.vaultPath);
        if (token !== this.renderToken) return;

        const audioEl = bodySlot.createEl("audio", {
          cls: "jlp-audio-el",
          attr: { controls: "true", preload: "metadata", src: audioUrl },
        });
        this.activeAudioEls.push(audioEl);

        audioEl.addEventListener("error", () => {
          bodySlot.createDiv({
            text: `⚠️ Trình phát gặp lỗi khi giải mã audio: ${aud.vaultPath}`,
            cls: "jlp-missing-warn",
          });
        });

        // Mutual exclusion: pause any other track on this step when this one starts playing
        audioEl.addEventListener("play", () => {
          for (const other of this.activeAudioEls) {
            if (other !== audioEl && !other.paused) {
              try {
                other.pause();
              } catch {
                // ignore
              }
            }
          }
        });

        // Restore saved playback position if available
        const savedPos = sess.audioPositions[aud.vaultPath];
        if (savedPos && savedPos > 2) {
          audioEl.addEventListener(
            "loadedmetadata",
            () => {
              if (Number.isFinite(audioEl.duration) && savedPos < audioEl.duration - 2) {
                audioEl.currentTime = savedPos;
              }
            },
            { once: true }
          );
        }

        let lastSaved = 0;
        audioEl.addEventListener("timeupdate", () => {
          const cur = Math.floor(audioEl.currentTime);
          if (Math.abs(cur - lastSaved) >= 5) {
            lastSaved = cur;
            this.plugin.progress.saveAudioPosition(aud.vaultPath, cur);
          }
        });

        // Quick seek & speed controls with active speed highlight
        const ctrl = bodySlot.createDiv({ cls: "jlp-audio-controls" });
        const back5 = ctrl.createEl("button", { text: "-5s", cls: "jlp-mini-btn" });
        back5.onclick = () => {
          audioEl.currentTime = Math.max(0, audioEl.currentTime - 5);
        };
        const fwd5 = ctrl.createEl("button", { text: "+5s", cls: "jlp-mini-btn" });
        fwd5.onclick = () => {
          const maxT = Number.isFinite(audioEl.duration) ? audioEl.duration : audioEl.currentTime + 5;
          audioEl.currentTime = Math.min(maxT, audioEl.currentTime + 5);
        };
        const rateButtons: HTMLButtonElement[] = [];
        for (const rate of [0.75, 1.0, 1.25]) {
          const rBtn = ctrl.createEl("button", {
            text: `${rate}x`,
            cls: `jlp-mini-btn ${rate === 1.0 ? "is-active" : ""}`,
          });
          rateButtons.push(rBtn);
          rBtn.onclick = () => {
            audioEl.playbackRate = rate;
            for (const b of rateButtons) b.removeClass("is-active");
            rBtn.addClass("is-active");
          };
        }
      })();
    }
  }

  private renderBreakStage(
    parent: HTMLElement,
    step: ActivityStep,
    onSkip: () => Promise<void>
  ): void {
    const box = parent.createDiv({ cls: "jlp-break-box" });
    this.breakRemainingSec = step.estimatedMin * 60;
    const clock = box.createDiv({ text: formatTime(this.breakRemainingSec), cls: "jlp-break-clock" });
    box.createEl("p", {
      text: "Rời mắt khỏi màn hình, uống nước, thả lỏng vai. Thời gian nghỉ KHÔNG được cộng vào giờ thực học.",
      cls: "jlp-muted",
    });

    const btnRow = box.createDiv({ cls: "jlp-break-actions" });
    const startBtn = btnRow.createEl("button", {
      text: "▶ Bắt đầu đếm ngược 10 phút",
      cls: "jlp-btn jlp-btn-primary",
    });
    startBtn.onclick = () => {
      if (this.breakRunning) {
        if (this.breakTimerId !== null) window.clearInterval(this.breakTimerId);
        this.breakTimerId = null;
        this.breakRunning = false;
        startBtn.setText("▶ Tiếp tục nghỉ");
        return;
      }
      this.breakRunning = true;
      startBtn.setText("⏸ Tạm dừng nghỉ");
      this.breakTimerId = window.setInterval(() => {
        this.breakRemainingSec = Math.max(0, this.breakRemainingSec - 1);
        clock.setText(formatTime(this.breakRemainingSec));
        if (this.breakRemainingSec === 0 && this.breakTimerId !== null) {
          window.clearInterval(this.breakTimerId);
          this.breakTimerId = null;
          this.breakRunning = false;
          new Notice("Hết giờ nghỉ 10 phút! Bấm Tiếp theo để quay lại học.");
        }
      }, 1000);
    };

    const skipBtn = btnRow.createEl("button", {
      text: "Bỏ qua nghỉ →",
      cls: "jlp-btn jlp-btn-ghost",
    });
    skipBtn.onclick = () => void onSkip();
  }
}
