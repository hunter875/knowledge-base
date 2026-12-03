"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => JapaneseLearningPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian2 = require("obsidian");

// src/progress-store.ts
function createEmptyProgressData() {
  return {
    schemaVersion: 1,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    activeSession: null,
    lessons: {},
    dailyStudySec: {},
    lastUndo: null
  };
}
function getTodayKey(date = /* @__PURE__ */ new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function sanitizeProgressData(raw) {
  if (!raw || typeof raw !== "object") {
    return createEmptyProgressData();
  }
  const obj = raw;
  return {
    schemaVersion: 1,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : (/* @__PURE__ */ new Date()).toISOString(),
    activeSession: obj.activeSession && typeof obj.activeSession === "object" ? obj.activeSession : null,
    lessons: obj.lessons && typeof obj.lessons === "object" ? obj.lessons : {},
    dailyStudySec: obj.dailyStudySec && typeof obj.dailyStudySec === "object" ? obj.dailyStudySec : {},
    lastUndo: obj.lastUndo ?? null
  };
}
var ProgressManager = class {
  constructor(initial) {
    this.data = sanitizeProgressData(initial);
  }
  startOrResumeSession(lessonId, sourcePath, firstStepId) {
    if (this.data.activeSession && this.data.activeSession.lessonId === lessonId) {
      this.data.activeSession.isPaused = false;
      this.data.activeSession.lastSavedAt = (/* @__PURE__ */ new Date()).toISOString();
      return this.data.activeSession;
    }
    const existing = this.data.lessons[lessonId];
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const session = {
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
      lastSavedAt: now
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
        lastStudiedAt: now
      };
    } else if (existing.status === "NOT_STARTED") {
      existing.status = "IN_PROGRESS";
    }
    this.data.updatedAt = now;
    return session;
  }
  recordActiveSeconds(deltaSec, isBreakStep) {
    const sess = this.data.activeSession;
    if (!sess || sess.isPaused || isBreakStep || deltaSec <= 0) return;
    const safeDelta = Math.min(deltaSec, 30);
    sess.activeStudySec += safeDelta;
    const lp = this.data.lessons[sess.lessonId];
    if (lp) {
      lp.totalStudySec += safeDelta;
      lp.lastStudiedAt = (/* @__PURE__ */ new Date()).toISOString();
    }
    const dayKey = getTodayKey();
    this.data.dailyStudySec[dayKey] = (this.data.dailyStudySec[dayKey] ?? 0) + safeDelta;
    sess.lastSavedAt = (/* @__PURE__ */ new Date()).toISOString();
    this.data.updatedAt = sess.lastSavedAt;
  }
  moveToStep(nextIndex, nextStepId, markCurrentDoneId) {
    const sess = this.data.activeSession;
    if (!sess) return;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    if (markCurrentDoneId && !sess.completedStepIds.includes(markCurrentDoneId)) {
      sess.completedStepIds.push(markCurrentDoneId);
      this.data.lastUndo = {
        action: "STEP_COMPLETE",
        lessonId: sess.lessonId,
        stepId: markCurrentDoneId,
        timestamp: now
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
  toggleFlagStep(stepId) {
    const sess = this.data.activeSession;
    if (!sess) return false;
    const idx = sess.flaggedStepIds.indexOf(stepId);
    let flagged;
    if (idx >= 0) {
      sess.flaggedStepIds.splice(idx, 1);
      flagged = false;
    } else {
      sess.flaggedStepIds.push(stepId);
      flagged = true;
    }
    const lp = this.data.lessons[sess.lessonId];
    if (lp) lp.flaggedStepIds = [...sess.flaggedStepIds];
    this.data.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    return flagged;
  }
  saveAudioPosition(vaultPath, seconds) {
    const sess = this.data.activeSession;
    if (!sess || !Number.isFinite(seconds) || seconds < 0) return;
    sess.audioPositions[vaultPath] = Math.floor(seconds);
    sess.lastSavedAt = (/* @__PURE__ */ new Date()).toISOString();
  }
  completeActiveSession(finalStepId) {
    const sess = this.data.activeSession;
    if (!sess) return null;
    const now = (/* @__PURE__ */ new Date()).toISOString();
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
      lastStudiedAt: now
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
      timestamp: now
    };
    this.data.activeSession = null;
    this.data.updatedAt = now;
    return lp;
  }
  undoLastAction() {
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
    this.data.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    return true;
  }
};

// src/session-player-view.ts
var import_obsidian = require("obsidian");

// src/curriculum-index.ts
var LEVELS = ["N5", "N4", "N3"];
function discoverCurriculumLessons(app) {
  const allFiles = app.vault.getMarkdownFiles();
  const lessons = [];
  for (const level of LEVELS) {
    const prefix = `topics/japanese/${level}/Daily_Lessons/`;
    const matched = allFiles.filter((f) => {
      const p = f.path.replace(/\\/g, "/");
      return p.startsWith(prefix) && /^(buoi|tuan)-\d+$/i.test(f.basename);
    }).map((f) => {
      const numMatch = f.basename.match(/(\d+)$/);
      const order = numMatch ? parseInt(numMatch[1], 10) : 999;
      const isWeekly = f.basename.startsWith("tuan-");
      const label = isWeekly ? `${level} \u2014 Tu\u1EA7n ${order}` : `${level} \u2014 Bu\u1ED5i ${order}`;
      return {
        id: `${level.toLowerCase()}-${f.basename}`,
        level,
        order,
        title: label,
        sourcePath: f.path.replace(/\\/g, "/"),
        isWeekly
      };
    }).sort((a, b) => a.order - b.order);
    lessons.push(...matched);
  }
  return lessons;
}

// src/media-resolver.ts
function normalizePosixPath(p) {
  const parts = p.replace(/\\/g, "/").split("/");
  const stack = [];
  for (const seg of parts) {
    if (!seg || seg === ".") continue;
    if (seg === "..") {
      if (stack.length > 0) stack.pop();
    } else {
      stack.push(seg);
    }
  }
  return stack.join("/");
}
function resolveVaultRelativePath(sourceMarkdownPath, rawHref) {
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("mailto:") || trimmed.startsWith("#")) {
    return null;
  }
  const hashIdx = trimmed.indexOf("#");
  const pathPart = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
  const fragment = hashIdx >= 0 ? trimmed.slice(hashIdx + 1) : "";
  let decoded = pathPart;
  try {
    decoded = decodeURIComponent(pathPart);
  } catch {
  }
  const sourceNorm = sourceMarkdownPath.replace(/\\/g, "/");
  const dir = sourceNorm.includes("/") ? sourceNorm.slice(0, sourceNorm.lastIndexOf("/")) : "";
  const combined = dir ? `${dir}/${decoded}` : decoded;
  return {
    vaultPath: normalizePosixPath(combined),
    fragment
  };
}
function extractPdfPage(fragment) {
  const m = fragment.match(/^page=(\d+)$/i);
  return m ? Math.max(1, parseInt(m[1], 10)) : 1;
}

// src/lesson-parser.ts
function slugifyHeading(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "step";
}
function classifyActivityType(heading, body) {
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
function stripExtractedAudioEmbeds(markdown) {
  return markdown.replace(/^[ \t]*!\[[^\]]*\]\([^)]+\.(?:mp3|wav|m4a)(?:#[^)]*)?\)[ \t]*$/gim, "").replace(/\n{3,}/g, "\n\n").trim();
}
function extractDurationMin(heading, type) {
  const m = heading.match(/\((\d+)(?:–(\d+))?p/i);
  if (m) return parseInt(m[2] || m[1], 10);
  switch (type) {
    case "REVIEW":
      return 15;
    case "VOCABULARY":
      return 25;
    case "KANJI":
      return 20;
    case "GRAMMAR":
      return 30;
    case "DRILL":
      return 20;
    case "LISTENING":
      return 20;
    case "QUIZ":
      return 15;
    case "OVERVIEW":
      return 5;
    default:
      return 15;
  }
}
function extractResources(sourcePath, markdown) {
  const audios = [];
  const pdfs = [];
  const seenAudio = /* @__PURE__ */ new Set();
  const seenPdf = /* @__PURE__ */ new Set();
  const linkRe = /(!?)\[([^\]]*)\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRe.exec(markdown)) !== null) {
    const label = m[2].trim();
    const rawHref = m[3].trim();
    const resolved = resolveVaultRelativePath(sourcePath, rawHref);
    if (!resolved) continue;
    const lower = resolved.vaultPath.toLowerCase();
    if (lower.endsWith(".mp3") || lower.endsWith(".wav") || lower.endsWith(".m4a")) {
      if (!seenAudio.has(resolved.vaultPath)) {
        seenAudio.add(resolved.vaultPath);
        const isTts = /tts|edge-tts|de-thi-thu/i.test(label) || resolved.vaultPath.startsWith("assets/audio/");
        audios.push({
          label: label || resolved.vaultPath.split("/").pop() || "Audio",
          vaultPath: resolved.vaultPath,
          sourceType: isTts ? "AI_TTS" : "NATIVE"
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
          page
        });
      }
    }
  }
  return { audios, pdfs };
}
function parseLessonMarkdown(meta, rawContent) {
  let content = rawContent.replace(/\r\n/g, "\n");
  if (content.startsWith("---\n")) {
    const endFm = content.indexOf("\n---\n", 4);
    if (endFm > 0) {
      content = content.slice(endFm + 5);
    }
  }
  const lines = content.split("\n");
  let goalSummary = "";
  const rawSections = [];
  let inFence = false;
  let detailsDepth = 0;
  let current = null;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
    }
    if (!inFence) {
      if (/^<details\b/i.test(trimmed)) detailsDepth++;
      if (/^<\/details>/i.test(trimmed)) detailsDepth = Math.max(0, detailsDepth - 1);
    }
    if (!inFence && detailsDepth === 0) {
      if (!goalSummary && /^>\s*\*\*Mục tiêu/.test(trimmed)) {
        goalSummary = trimmed.replace(/^>\s*/, "").replace(/\*\*/g, "").trim();
      }
      const h2 = line.match(/^##\s+(.+)$/);
      const h3 = line.match(/^###\s+(.+)$/);
      if (h2) {
        if (current) rawSections.push(current);
        current = { level: 2, heading: h2[1].trim(), lines: [] };
        continue;
      }
      if (h3 && current && (/^(?:\d+\.\d+\.|[A-Z]\.|🎧|🎙️|Phiên\s+[12]|Lịch phân bổ|Cổng\s+)/i.test(h3[1].trim()) || current.lines.join("\n").length > 900)) {
        const hasBody = current.lines.some((l) => l.trim() && l.trim() !== "---");
        if (hasBody) {
          rawSections.push(current);
          current = { level: 3, heading: h3[1].trim(), lines: [] };
          continue;
        } else {
          current.heading = `${current.heading} \u2014 ${h3[1].trim()}`;
          continue;
        }
      }
    }
    if (current) {
      current.lines.push(line);
    }
  }
  if (current) rawSections.push(current);
  const meaningful = rawSections.filter((sec) => {
    const body = sec.lines.join("\n").trim();
    if (!body) return false;
    const stripped = body.replace(/^---+$/gm, "").replace(/\[←[^\n]+/g, "").trim();
    return stripped.length > 0;
  });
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
          pdfs
        }
      ]
    };
  }
  const steps = [];
  const usedIds = /* @__PURE__ */ new Map();
  let accumMin = 0;
  let breakCount = 0;
  for (let i = 0; i < meaningful.length; i++) {
    const sec = meaningful[i];
    const cleanMd = sec.lines.join("\n").replace(/\n---\s*\n\[←[^\n]*$/s, "").replace(/\n---\s*$/, "").trim();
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
      pdfs
    });
    accumMin += estMin;
    if (accumMin >= 50 && i < meaningful.length - 1 && breakCount < 3) {
      breakCount++;
      accumMin = 0;
      steps.push({
        id: `${meta.id}:break:nghi-${breakCount}`,
        index: steps.length,
        type: "BREAK",
        title: `Ngh\u1EC9 ng\u1EAFn ph\u1EE5c h\u1ED3i #${breakCount} (10 ph\xFAt)`,
        estimatedMin: 10,
        markdown: "R\u1EDDi m\u1EAFt kh\u1ECFi m\xE0n h\xECnh, u\u1ED1ng n\u01B0\u1EDBc, du\u1ED7i vai trong **10 ph\xFAt** \u0111\u1EC3 n\xE3o c\u1EE7ng c\u1ED1 tr\xED nh\u1EDB d\xE0i h\u1EA1n.\n\n> *Th\u1EDDi gian ngh\u1EC9 KH\xD4NG \u0111\u01B0\u1EE3c t\xEDnh v\xE0o t\u1ED5ng th\u1EDDi gian th\u1EF1c h\u1ECDc. B\u1EA1n c\xF3 th\u1EC3 b\u1EA5m **B\u1ECF qua ngh\u1EC9** b\u1EA5t c\u1EE9 l\xFAc n\xE0o n\u1EBFu \u0111\xE3 s\u1EB5n s\xE0ng.*",
        audios: [],
        pdfs: [],
        isBreak: true
      });
    }
  }
  return { meta, goalSummary, steps };
}

// src/session-player-view.ts
var SESSION_PLAYER_VIEW_TYPE = "japanese-learning-player-view";
var ACTIVITY_LABELS = {
  OVERVIEW: "T\u1ED5ng quan",
  REVIEW: "\xD4n t\u1EADp",
  KANA: "B\u1EA3ng ch\u1EEF c\xE1i",
  VOCABULARY: "T\u1EEB v\u1EF1ng",
  KANJI: "Kanji",
  GRAMMAR: "Ng\u1EEF ph\xE1p",
  DRILL: "Luy\u1EC7n ph\u1EA3n x\u1EA1",
  LISTENING: "Luy\u1EC7n nghe",
  READING: "\u0110\u1ECDc hi\u1EC3u",
  SPEAKING: "Luy\u1EC7n n\xF3i",
  WRITING: "Luy\u1EC7n vi\u1EBFt",
  QUIZ: "Mini-Test",
  BREAK: "Ngh\u1EC9 10 ph\xFAt",
  MARKDOWN_CONTENT: "B\xE0i h\u1ECDc"
};
function formatTime(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
var SessionPlayerView = class extends import_obsidian.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.lessons = [];
    this.selectedLevel = "N5";
    this.currentLesson = null;
    this.mode = "HOME";
    this.activeAudioEls = [];
    this.activeBlobUrls = [];
    this.stepRenderComponent = null;
    this.renderToken = 0;
    this.studyTimerId = null;
    this.breakTimerId = null;
    this.breakRemainingSec = 600;
    this.breakRunning = false;
    this.timerBadgeEl = null;
    this.plugin = plugin;
  }
  getViewType() {
    return SESSION_PLAYER_VIEW_TYPE;
  }
  getDisplayText() {
    return "Japanese Learning Player";
  }
  getIcon() {
    return "book-open";
  }
  async onOpen() {
    this.lessons = discoverCurriculumLessons(this.app);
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
  async onClose() {
    this.stopAllAudio();
    this.stopTimers();
    this.unloadStepComponent();
    await this.plugin.persistProgress();
  }
  unloadStepComponent() {
    if (this.stepRenderComponent) {
      this.stepRenderComponent.unload();
      this.stepRenderComponent = null;
    }
  }
  stopAllAudio() {
    for (const el of this.activeAudioEls) {
      try {
        el.pause();
        el.removeAttribute("src");
        el.load();
      } catch {
      }
    }
    this.activeAudioEls = [];
    for (const url of this.activeBlobUrls) {
      try {
        URL.revokeObjectURL(url);
      } catch {
      }
    }
    this.activeBlobUrls = [];
  }
  stopTimers() {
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
  startStudyTimer() {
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
        this.timerBadgeEl.setText(`\u23F1 ${formatTime(sess.activeStudySec)}`);
      }
      ticksSinceSave++;
      if (ticksSinceSave >= 15) {
        ticksSinceSave = 0;
        void this.plugin.persistProgress();
      }
    }, 1e3);
  }
  async openLesson(meta, isResume = false) {
    const file = this.app.vault.getAbstractFileByPath(meta.sourcePath);
    if (!(file instanceof import_obsidian.TFile)) {
      new import_obsidian.Notice(`Kh\xF4ng t\xECm th\u1EA5y file b\xE0i h\u1ECDc: ${meta.sourcePath}`);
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
      const byId = parsed.steps.findIndex((s) => s.id === sess.stepId);
      sess.stepIndex = byId >= 0 ? byId : Math.min(Math.max(0, sess.stepIndex), parsed.steps.length - 1);
      sess.stepId = parsed.steps[sess.stepIndex].id;
    }
    await this.plugin.persistProgress();
    this.mode = "PLAYER";
    this.startStudyTimer();
    this.render();
  }
  render() {
    this.renderToken++;
    this.stopAllAudio();
    this.unloadStepComponent();
    if (this.breakTimerId !== null) {
      window.clearInterval(this.breakTimerId);
      this.breakTimerId = null;
      this.breakRunning = false;
    }
    const container = this.containerEl.children[1];
    container.empty();
    container.addClass("jlp-root");
    if (this.mode === "HOME" || !this.currentLesson) {
      this.renderHome(container);
    } else {
      this.renderPlayer(container);
    }
  }
  renderHome(container) {
    const wrap = container.createDiv({ cls: "jlp-home" });
    wrap.createEl("h2", { text: "\u{1F1EF}\u{1F1F5} Japanese Learning Player", cls: "jlp-home-title" });
    const data = this.plugin.progress.data;
    const active = data.activeSession;
    const hero = wrap.createDiv({ cls: "jlp-card jlp-hero" });
    if (active) {
      const meta = this.lessons.find((l) => l.id === active.lessonId);
      hero.createDiv({ text: "PHI\xCAN \u0110ANG H\u1ECCC D\u1EDE", cls: "jlp-kicker" });
      hero.createEl("h3", { text: meta ? meta.title : active.lessonId });
      hero.createEl("p", {
        text: `\u0110\xE3 h\u1ECDc ${formatTime(active.activeStudySec)} \xB7 \u0110ang \u1EDF b\u01B0\u1EDBc ${active.stepIndex + 1}`,
        cls: "jlp-muted"
      });
      const btn = hero.createEl("button", {
        text: "\u25B6 Ti\u1EBFp t\u1EE5c bu\u1ED5i h\u1ECDc",
        cls: "jlp-btn jlp-btn-primary jlp-btn-full"
      });
      btn.onclick = () => {
        if (meta) void this.openLesson(meta, true);
      };
    } else {
      const nextLesson = this.lessons.find((l) => data.lessons[l.id]?.status !== "COMPLETED") ?? this.lessons[0];
      hero.createDiv({ text: "BU\u1ED4I H\u1ECCC \u0110\u1EC0 XU\u1EA4T H\xD4M NAY", cls: "jlp-kicker" });
      hero.createEl("h3", { text: nextLesson ? nextLesson.title : "Ch\u01B0a t\xECm th\u1EA5y b\xE0i h\u1ECDc" });
      if (nextLesson) {
        const btn = hero.createEl("button", {
          text: "\u25B6 B\u1EAFt \u0111\u1EA7u h\u1ECDc ngay",
          cls: "jlp-btn jlp-btn-primary jlp-btn-full"
        });
        btn.onclick = () => void this.openLesson(nextLesson, false);
      }
    }
    const stats = wrap.createDiv({ cls: "jlp-stats-row" });
    for (const lvl of ["N5", "N4", "N3"]) {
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
    timePill.createDiv({ text: "Th\u1EF1c h\u1ECDc", cls: "jlp-stat-lbl" });
    timePill.createDiv({ text: `${Math.floor(totalSec / 60)}p`, cls: "jlp-stat-val" });
    if (data.lastUndo) {
      const undoRow = wrap.createDiv({ cls: "jlp-undo-row" });
      const undoBtn = undoRow.createEl("button", {
        text: "\u21A9 Ho\xE0n t\xE1c thao t\xE1c ho\xE0n th\xE0nh g\u1EA7n nh\u1EA5t",
        cls: "jlp-btn jlp-btn-ghost"
      });
      undoBtn.onclick = async () => {
        if (this.plugin.progress.undoLastAction()) {
          await this.plugin.persistProgress();
          new import_obsidian.Notice("\u0110\xE3 ho\xE0n t\xE1c thao t\xE1c g\u1EA7n nh\u1EA5t.");
          this.render();
        }
      };
    }
    const tabs = wrap.createDiv({ cls: "jlp-tabs" });
    for (const lvl of ["N5", "N4", "N3"]) {
      const tBtn = tabs.createEl("button", {
        text: lvl,
        cls: `jlp-tab ${this.selectedLevel === lvl ? "is-active" : ""}`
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
      const badgeMap = {
        NOT_STARTED: "Ch\u01B0a h\u1ECDc",
        IN_PROGRESS: "\u0110ang h\u1ECDc",
        REVIEW_REQUIRED: "C\u1EA7n \xF4n",
        COMPLETED: "\u2705 Xong"
      };
      row.createSpan({ text: badgeMap[status] ?? status, cls: "jlp-badge" });
      row.onclick = () => void this.openLesson(meta, active?.lessonId === meta.id);
    }
  }
  renderPlayer(container) {
    const lesson = this.currentLesson;
    const sess = this.plugin.progress.data.activeSession;
    const total = lesson.steps.length;
    if (sess.stepIndex < 0 || sess.stepIndex >= total) {
      sess.stepIndex = Math.min(Math.max(0, sess.stepIndex), total - 1);
      sess.stepId = lesson.steps[sess.stepIndex].id;
    }
    const step = lesson.steps[sess.stepIndex];
    const pct = Math.round((sess.stepIndex + 1) / total * 100);
    const isFlagged = sess.flaggedStepIds.includes(step.id);
    const shell = container.createDiv({ cls: "jlp-player-shell" });
    const top = shell.createDiv({ cls: "jlp-topbar" });
    const topRow = top.createDiv({ cls: "jlp-topbar-row" });
    const menuBtn = topRow.createEl("button", { text: "\u2630", cls: "jlp-top-btn", title: "Danh s\xE1ch b\xE0i" });
    menuBtn.onclick = async () => {
      await this.plugin.persistProgress();
      this.mode = "HOME";
      this.render();
    };
    const shortLesson = lesson.meta.title.replace(/\s*—\s*/g, " ");
    const titleBox = topRow.createDiv({ cls: "jlp-title-box" });
    titleBox.createSpan({
      text: `${shortLesson} \xB7 ${sess.stepIndex + 1}/${total}`,
      cls: "jlp-top-title"
    });
    this.timerBadgeEl = topRow.createSpan({
      text: sess.isPaused ? "\u23F8" : `\u23F1 ${formatTime(sess.activeStudySec)}`,
      cls: "jlp-timer-badge"
    });
    const pauseBtn = topRow.createEl("button", {
      text: sess.isPaused ? "\u25B6" : "\u23F8",
      cls: "jlp-top-btn",
      title: sess.isPaused ? "Ti\u1EBFp t\u1EE5c t\xEDnh gi\u1EDD" : "T\u1EA1m d\u1EEBng"
    });
    pauseBtn.onclick = async () => {
      sess.isPaused = !sess.isPaused;
      pauseBtn.setText(sess.isPaused ? "\u25B6" : "\u23F8");
      pauseBtn.setAttribute("title", sess.isPaused ? "Ti\u1EBFp t\u1EE5c t\xEDnh gi\u1EDD" : "T\u1EA1m d\u1EEBng");
      if (this.timerBadgeEl) {
        this.timerBadgeEl.setText(
          sess.isPaused ? "\u23F8" : `\u23F1 ${formatTime(sess.activeStudySec)}`
        );
      }
      await this.plugin.persistProgress();
    };
    const flagBtn = topRow.createEl("button", {
      text: "\u{1F516}",
      cls: `jlp-top-btn ${isFlagged ? "is-flagged" : ""}`,
      title: "\u0110\xE1nh d\u1EA5u c\u1EA7n \xF4n l\u1EA1i"
    });
    flagBtn.onclick = async () => {
      const nowFlagged = this.plugin.progress.toggleFlagStep(step.id);
      flagBtn.toggleClass("is-flagged", nowFlagged);
      await this.plugin.persistProgress();
      new import_obsidian.Notice(nowFlagged ? "\u0110\xE3 \u0111\xE1nh d\u1EA5u b\u01B0\u1EDBc n\xE0y c\u1EA7n \xF4n l\u1EA1i." : "\u0110\xE3 b\u1ECF \u0111\xE1nh d\u1EA5u \xF4n l\u1EA1i.");
    };
    const srcBtn = topRow.createEl("button", {
      text: "\u{1F4C4}",
      cls: "jlp-top-btn",
      title: "M\u1EDF file Markdown g\u1ED1c"
    });
    srcBtn.onclick = async () => {
      await this.plugin.persistProgress();
      await this.app.workspace.openLinkText(lesson.meta.sourcePath, "", true);
    };
    const barTrack = top.createDiv({ cls: "jlp-progress-track" });
    const barFill = barTrack.createDiv({ cls: "jlp-progress-fill" });
    barFill.style.width = `${pct}%`;
    const stage = shell.createDiv({ cls: "jlp-stage" });
    stage.scrollTop = 0;
    const card = stage.createDiv({ cls: "jlp-card jlp-step-card" });
    const badgeRow = card.createDiv({ cls: "jlp-step-kicker-row" });
    badgeRow.createSpan({
      text: `B\u01B0\u1EDBc ${sess.stepIndex + 1}/${total} \xB7 ${ACTIVITY_LABELS[step.type] ?? step.type}`,
      cls: "jlp-kicker"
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
      if (step.audios.length > 0) {
        this.renderAudioDeck(card, step);
      }
      if (step.pdfs.length > 0) {
        const pdfRow = card.createDiv({ cls: "jlp-pdf-row" });
        for (const pdf of step.pdfs) {
          const pBtn = pdfRow.createEl("button", {
            text: `\u{1F4D6} ${pdf.label} (Trang ${pdf.page})`,
            cls: "jlp-btn jlp-btn-secondary"
          });
          void this.vaultFileExists(pdf.vaultPath).then((exists) => {
            if (!exists) {
              pBtn.removeClass("jlp-btn-secondary");
              pBtn.addClass("jlp-btn-warn");
            }
          });
          pBtn.onclick = async () => {
            const exists = await this.vaultFileExists(pdf.vaultPath);
            if (!exists) {
              new import_obsidian.Notice(
                `Thi\u1EBFu file PDF c\u1EE5c b\u1ED9: ${pdf.vaultPath}. H\xE3y ch\xE9p th\u01B0 m\u1EE5c local_oversized/ v\xE0o vault.`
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
      const bodyEl = card.createDiv({ cls: "jlp-md-body markdown-rendered" });
      const renderMd = step.audios.length > 0 ? stripExtractedAudioEmbeds(step.markdown) : step.markdown;
      this.stepRenderComponent = new import_obsidian.Component();
      this.stepRenderComponent.load();
      void import_obsidian.MarkdownRenderer.render(
        this.app,
        renderMd,
        bodyEl,
        lesson.meta.sourcePath,
        this.stepRenderComponent
      );
    }
    const nav = shell.createDiv({ cls: "jlp-bottombar" });
    const prevBtn = nav.createEl("button", { text: "\u2190 Tr\u01B0\u1EDBc", cls: "jlp-btn jlp-btn-ghost jlp-btn-prev" });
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
      text: isLast ? "\u2705 Ho\xE0n th\xE0nh" : step.isBreak ? "B\u1ECF qua ngh\u1EC9 \u2192" : "Ti\u1EBFp theo \u2192",
      cls: "jlp-btn jlp-btn-primary jlp-btn-next"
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
        new import_obsidian.Notice(
          done?.status === "REVIEW_REQUIRED" ? `Ho\xE0n th\xE0nh ${lesson.meta.title} (c\xF3 ${done.flaggedStepIds.length} m\u1EE5c \u0111\xE1nh d\u1EA5u c\u1EA7n \xF4n l\u1EA1i)!` : `\u{1F389} \u0110\xE3 ho\xE0n th\xE0nh ${lesson.meta.title}!`
        );
        this.mode = "HOME";
        this.currentLesson = null;
        this.render();
      }
    };
  }
  async vaultFileExists(vaultPath) {
    if (this.app.vault.getAbstractFileByPath(vaultPath)) return true;
    try {
      return await this.app.vault.adapter.exists(vaultPath);
    } catch {
      return false;
    }
  }
  getAudioMimeType(vaultPath) {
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
  async loadPlayableAudioUrl(vaultPath) {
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
  renderAudioDeck(parent, step) {
    const deck = parent.createDiv({ cls: "jlp-audio-deck" });
    const sess = this.plugin.progress.data.activeSession;
    const token = this.renderToken;
    for (const aud of step.audios) {
      const box = deck.createDiv({ cls: "jlp-audio-item" });
      const hdr = box.createDiv({ cls: "jlp-audio-hdr" });
      hdr.createSpan({
        text: aud.sourceType === "NATIVE" ? "\u{1F3A7} B\u1EA3n ng\u1EEF" : "\u{1F916} AI TTS",
        cls: `jlp-audio-tag ${aud.sourceType === "NATIVE" ? "is-native" : "is-tts"}`
      });
      hdr.createSpan({ text: aud.label, cls: "jlp-audio-label" });
      const bodySlot = box.createDiv();
      void (async () => {
        const exists = await this.vaultFileExists(aud.vaultPath);
        if (token !== this.renderToken) return;
        if (!exists) {
          bodySlot.createDiv({
            text: `\u26A0\uFE0F Kh\xF4ng t\xECm th\u1EA5y audio c\u1EE5c b\u1ED9: ${aud.vaultPath}. B\u1EA1n v\u1EABn c\xF3 th\u1EC3 b\u1ECF qua b\u01B0\u1EDBc n\xE0y ho\u1EB7c ch\xE9p local_oversized/ v\xE0o vault.`,
            cls: "jlp-missing-warn"
          });
          return;
        }
        const audioUrl = await this.loadPlayableAudioUrl(aud.vaultPath);
        if (token !== this.renderToken) return;
        const audioEl = bodySlot.createEl("audio", {
          cls: "jlp-audio-el",
          attr: { controls: "true", preload: "metadata", src: audioUrl }
        });
        this.activeAudioEls.push(audioEl);
        audioEl.addEventListener("error", () => {
          bodySlot.createDiv({
            text: `\u26A0\uFE0F Tr\xECnh ph\xE1t g\u1EB7p l\u1ED7i khi gi\u1EA3i m\xE3 audio: ${aud.vaultPath}`,
            cls: "jlp-missing-warn"
          });
        });
        audioEl.addEventListener("play", () => {
          for (const other of this.activeAudioEls) {
            if (other !== audioEl && !other.paused) {
              try {
                other.pause();
              } catch {
              }
            }
          }
        });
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
        const rateButtons = [];
        for (const rate of [0.75, 1, 1.25]) {
          const rBtn = ctrl.createEl("button", {
            text: `${rate}x`,
            cls: `jlp-mini-btn ${rate === 1 ? "is-active" : ""}`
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
  renderBreakStage(parent, step, onSkip) {
    const box = parent.createDiv({ cls: "jlp-break-box" });
    this.breakRemainingSec = step.estimatedMin * 60;
    const clock = box.createDiv({ text: formatTime(this.breakRemainingSec), cls: "jlp-break-clock" });
    box.createEl("p", {
      text: "R\u1EDDi m\u1EAFt kh\u1ECFi m\xE0n h\xECnh, u\u1ED1ng n\u01B0\u1EDBc, th\u1EA3 l\u1ECFng vai. Th\u1EDDi gian ngh\u1EC9 KH\xD4NG \u0111\u01B0\u1EE3c c\u1ED9ng v\xE0o gi\u1EDD th\u1EF1c h\u1ECDc.",
      cls: "jlp-muted"
    });
    const btnRow = box.createDiv({ cls: "jlp-break-actions" });
    const startBtn = btnRow.createEl("button", {
      text: "\u25B6 B\u1EAFt \u0111\u1EA7u \u0111\u1EBFm ng\u01B0\u1EE3c 10 ph\xFAt",
      cls: "jlp-btn jlp-btn-primary"
    });
    startBtn.onclick = () => {
      if (this.breakRunning) {
        if (this.breakTimerId !== null) window.clearInterval(this.breakTimerId);
        this.breakTimerId = null;
        this.breakRunning = false;
        startBtn.setText("\u25B6 Ti\u1EBFp t\u1EE5c ngh\u1EC9");
        return;
      }
      this.breakRunning = true;
      startBtn.setText("\u23F8 T\u1EA1m d\u1EEBng ngh\u1EC9");
      this.breakTimerId = window.setInterval(() => {
        this.breakRemainingSec = Math.max(0, this.breakRemainingSec - 1);
        clock.setText(formatTime(this.breakRemainingSec));
        if (this.breakRemainingSec === 0 && this.breakTimerId !== null) {
          window.clearInterval(this.breakTimerId);
          this.breakTimerId = null;
          this.breakRunning = false;
          new import_obsidian.Notice("H\u1EBFt gi\u1EDD ngh\u1EC9 10 ph\xFAt! B\u1EA5m Ti\u1EBFp theo \u0111\u1EC3 quay l\u1EA1i h\u1ECDc.");
        }
      }, 1e3);
    };
    const skipBtn = btnRow.createEl("button", {
      text: "B\u1ECF qua ngh\u1EC9 \u2192",
      cls: "jlp-btn jlp-btn-ghost"
    });
    skipBtn.onclick = () => void onSkip();
  }
};

// src/main.ts
var JapaneseLearningPlugin = class extends import_obsidian2.Plugin {
  async onload() {
    const saved = await this.loadData();
    this.progress = new ProgressManager(saved);
    this.registerView(
      SESSION_PLAYER_VIEW_TYPE,
      (leaf) => new SessionPlayerView(leaf, this)
    );
    this.addRibbonIcon("book-open", "Japanese Learning Player", () => {
      void this.activateView();
    });
    this.addCommand({
      id: "open-japanese-learning-player",
      name: "M\u1EDF Japanese Learning Player (Ti\u1EBFp t\u1EE5c / Ch\u1ECDn b\xE0i)",
      callback: () => {
        void this.activateView();
      }
    });
  }
  async persistProgress() {
    await this.saveData(this.progress.data);
  }
  async activateView() {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(SESSION_PLAYER_VIEW_TYPE)[0];
    if (!leaf) {
      leaf = workspace.getLeaf(false);
      await leaf.setViewState({
        type: SESSION_PLAYER_VIEW_TYPE,
        active: true
      });
    }
    workspace.revealLeaf(leaf);
  }
  onunload() {
    void this.persistProgress();
  }
};
