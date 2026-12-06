import type { Attempt, ChoiceId, Question, Score } from "./types";

export const ATTEMPT_KEY = "cc103-from-102-attempt-v1";
export const ARCHIVE_KEY = "cc103-from-102-reports-v1";

export const STORAGE_UNAVAILABLE =
  "This browser cannot save an attempt. Allow site data for this page, then reload.";

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export type PracticeState = {
  storageError: string | null;
  attempt: Attempt | null;
  reports: Attempt[];
};

export type SaveBlock = "other-attempt" | "stale-revision";

export type SaveResult = {
  attempt: Attempt;
  saved: boolean;
  blocked: SaveBlock | null;
  storageError: string | null;
};

export type FinalizeResult = {
  report: Attempt | null;
  reports: Attempt[];
  blocked: boolean;
  storageError: string | null;
};

type ReadResult = { ok: true; value: string | null } | { ok: false };

function readRaw(storage: StorageLike, key: string): ReadResult {
  try {
    return { ok: true, value: storage.getItem(key) };
  } catch {
    return { ok: false };
  }
}

function writeRaw(storage: StorageLike, key: string, value: string): string | null {
  try {
    storage.setItem(key, value);
    return null;
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

function removeRaw(storage: StorageLike, key: string): string | null {
  try {
    storage.removeItem(key);
    return null;
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

function isScore(value: unknown): value is Score {
  if (!value || typeof value !== "object") return false;
  const score = value as Score;
  return typeof score.correct === "number" && typeof score.total === "number" && typeof score.percent === "number";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseAttempt(value: unknown): Attempt | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (record.version !== 1) return null;
  if (typeof record.reportId !== "string" || record.reportId.length === 0) return null;
  if (typeof record.setId !== "string") return null;
  if (record.mode !== "study" && record.mode !== "exam") return null;
  if (record.screen !== "exam" && record.screen !== "results") return null;
  if (!isStringArray(record.questionIds) || record.questionIds.length === 0) return null;
  if (new Set(record.questionIds).size !== record.questionIds.length) return null;
  if (!record.answers || typeof record.answers !== "object" || Array.isArray(record.answers)) return null;
  if (!isStringArray(record.marked)) return null;
  if (typeof record.index !== "number" || !Number.isFinite(record.index)) return null;
  if (typeof record.startedAt !== "number") return null;
  return {
    version: 1,
    reportId: record.reportId,
    revision: typeof record.revision === "number" ? record.revision : 0,
    mode: record.mode,
    setId: record.setId,
    questionIds: record.questionIds,
    answers: record.answers as Attempt["answers"],
    marked: record.marked,
    index: record.index,
    screen: record.screen,
    startedAt: record.startedAt,
    finishedAt: typeof record.finishedAt === "number" ? record.finishedAt : undefined,
    score: isScore(record.score) ? record.score : undefined,
    bankRevision: typeof record.bankRevision === "string" ? record.bankRevision : undefined,
    snapshot: Array.isArray(record.snapshot) ? (record.snapshot as Question[]) : undefined,
  };
}

function parseReports(raw: string | null): Attempt[] {
  if (!raw) return [];
  try {
    const archive = JSON.parse(raw) as { version?: unknown; reports?: unknown };
    if (!archive || archive.version !== 1 || !Array.isArray(archive.reports)) return [];
    const seen = new Set<string>();
    const reports: Attempt[] = [];
    for (const item of archive.reports) {
      const attempt = parseAttempt(item);
      if (!attempt || seen.has(attempt.reportId)) continue;
      if (attempt.screen !== "results" && attempt.score === undefined && attempt.finishedAt === undefined) continue;
      seen.add(attempt.reportId);
      reports.push(attempt);
    }
    return reports;
  } catch {
    return [];
  }
}

function writeReports(storage: StorageLike, reports: Attempt[]): string | null {
  return writeRaw(storage, ARCHIVE_KEY, JSON.stringify({ version: 1, reports }));
}

function cloneQuestion(question: Question): Question {
  return {
    ...question,
    choices: question.choices.map((choice) => ({ ...choice })),
    explanations: { ...question.explanations },
  };
}

export function bankRevision(questions: { id: string; correct: string }[]): string {
  const payload = questions.map((question) => `${question.id}:${question.correct}`).join("\n");
  let hash = 5381;
  for (let index = 0; index < payload.length; index += 1) {
    hash = Math.imul(hash, 33) ^ payload.charCodeAt(index);
  }
  return (hash >>> 0).toString(16);
}

export function scoreQuestions(
  questionIds: string[],
  answers: Record<string, ChoiceId>,
  questions: { id: string; correct: ChoiceId }[],
): Score {
  const byId = new Map(questions.map((question) => [question.id, question]));
  let correct = 0;
  for (const id of questionIds) {
    const question = byId.get(id);
    if (question && answers[id] === question.correct) correct += 1;
  }
  const total = questionIds.length;
  return {
    correct,
    total,
    percent: total === 0 ? 0 : Math.round((correct / total) * 100),
  };
}

export function displayScore(attempt: Attempt, liveQuestions: Question[]): Score {
  if (attempt.score) return attempt.score;
  return scoreQuestions(attempt.questionIds, attempt.answers, attempt.snapshot ?? liveQuestions);
}

export function reviewQuestions(attempt: Attempt, liveById: Map<string, Question>): Question[] {
  const source = attempt.snapshot?.length
    ? new Map(attempt.snapshot.map((question) => [question.id, question]))
    : liveById;
  return attempt.questionIds.flatMap((id) => {
    const question = source.get(id);
    return question ? [question] : [];
  });
}

function seal(attempt: Attempt, liveQuestions: Question[], revision: string): Attempt {
  const byId = new Map(liveQuestions.map((question) => [question.id, question]));
  const snapshot = attempt.questionIds.flatMap((id) => {
    const question = byId.get(id);
    return question ? [cloneQuestion(question)] : [];
  });
  return {
    ...attempt,
    screen: "results",
    finishedAt: attempt.finishedAt ?? Date.now(),
    score: scoreQuestions(attempt.questionIds, attempt.answers, snapshot),
    bankRevision: revision,
    snapshot,
  };
}

export function loadPracticeState(storage: StorageLike, liveQuestions: Question[]): PracticeState {
  const attemptRead = readRaw(storage, ATTEMPT_KEY);
  const archiveRead = readRaw(storage, ARCHIVE_KEY);
  if (!attemptRead.ok || !archiveRead.ok) {
    return { storageError: STORAGE_UNAVAILABLE, attempt: null, reports: [] };
  }

  let reports = parseReports(archiveRead.value);
  let active: Attempt | null = null;
  if (attemptRead.value) {
    try {
      active = parseAttempt(JSON.parse(attemptRead.value) as unknown);
    } catch {
      active = null;
    }
  }

  if (active?.screen === "results") {
    const already = reports.some((report) => report.reportId === active?.reportId);
    if (!already) {
      const sealed = active.score ? active : seal(active, liveQuestions, bankRevision(liveQuestions));
      const nextReports = [sealed, ...reports];
      const writeError = writeReports(storage, nextReports);
      if (writeError) return { storageError: writeError, attempt: null, reports };
      reports = nextReports;
    }
    const removeError = removeRaw(storage, ATTEMPT_KEY);
    if (removeError) return { storageError: removeError, attempt: null, reports };
    active = null;
  }

  const liveIds = new Set(liveQuestions.map((question) => question.id));
  const resumable =
    active && active.screen === "exam" && active.questionIds.every((id) => liveIds.has(id)) ? active : null;
  return { storageError: null, attempt: resumable, reports };
}

export function saveInProgress(
  storage: StorageLike,
  attempt: Attempt,
  options?: { replace?: boolean },
): SaveResult {
  const read = readRaw(storage, ATTEMPT_KEY);
  if (!read.ok) return { attempt, saved: false, blocked: null, storageError: STORAGE_UNAVAILABLE };
  let stored: Attempt | null = null;
  if (read.value) {
    try {
      stored = parseAttempt(JSON.parse(read.value) as unknown);
    } catch {
      stored = null;
    }
  }
  const replace = options?.replace ?? false;
  if (!replace) {
    if (stored && stored.reportId !== attempt.reportId) {
      return { attempt, saved: false, blocked: "other-attempt", storageError: null };
    }
    if (stored && stored.revision !== attempt.revision) {
      return { attempt, saved: false, blocked: "stale-revision", storageError: null };
    }
    if (!stored && attempt.revision !== 0) {
      return { attempt, saved: false, blocked: "stale-revision", storageError: null };
    }
  }

  const next: Attempt = {
    ...attempt,
    screen: "exam",
    revision: replace || !stored ? 1 : stored.revision + 1,
  };
  const storageError = writeRaw(storage, ATTEMPT_KEY, JSON.stringify(next));
  if (storageError) return { attempt, saved: false, blocked: null, storageError };
  return { attempt: next, saved: true, blocked: null, storageError: null };
}

export function finalizeAttempt(
  storage: StorageLike,
  attempt: Attempt,
  liveQuestions: Question[],
  revision: string,
): FinalizeResult {
  const archiveRead = readRaw(storage, ARCHIVE_KEY);
  const attemptRead = readRaw(storage, ATTEMPT_KEY);
  if (!archiveRead.ok || !attemptRead.ok) {
    return { report: null, reports: [], blocked: false, storageError: STORAGE_UNAVAILABLE };
  }
  const reports = parseReports(archiveRead.value);
  let stored: Attempt | null = null;
  if (attemptRead.value) {
    try {
      stored = parseAttempt(JSON.parse(attemptRead.value) as unknown);
    } catch {
      stored = null;
    }
  }
  const existing = reports.find((report) => report.reportId === attempt.reportId);
  const ownsSlot = !stored || stored.reportId === attempt.reportId;
  const newerInSlot = Boolean(stored && stored.reportId === attempt.reportId && stored.revision > attempt.revision);

  if (existing) {
    const storageError = ownsSlot && !newerInSlot ? removeRaw(storage, ATTEMPT_KEY) : null;
    return { report: existing, reports, blocked: false, storageError };
  }
  if (newerInSlot) {
    return { report: null, reports, blocked: true, storageError: null };
  }

  const finished = seal(attempt, liveQuestions, revision);
  const nextReports = [finished, ...reports];
  const writeError = writeReports(storage, nextReports);
  if (writeError) return { report: null, reports, blocked: false, storageError: writeError };
  const storageError = ownsSlot ? removeRaw(storage, ATTEMPT_KEY) : null;
  return { report: finished, reports: nextReports, blocked: false, storageError };
}

export function removeStoredReport(storage: StorageLike, reportId: string): {
  reports: Attempt[];
  storageError: string | null;
} {
  const archiveRead = readRaw(storage, ARCHIVE_KEY);
  if (!archiveRead.ok) return { reports: [], storageError: STORAGE_UNAVAILABLE };
  const reports = parseReports(archiveRead.value).filter((report) => report.reportId !== reportId);
  const storageError = writeReports(storage, reports);
  if (storageError) return { reports: parseReports(archiveRead.value), storageError };
  const attemptRead = readRaw(storage, ATTEMPT_KEY);
  if (attemptRead.ok && attemptRead.value) {
    try {
      const stored = parseAttempt(JSON.parse(attemptRead.value) as unknown);
      if (stored?.reportId === reportId) {
        const removeError = removeRaw(storage, ATTEMPT_KEY);
        if (removeError) return { reports, storageError: removeError };
      }
    } catch {
      // The active slot is unreadable; the archive update already succeeded.
    }
  }
  return { reports, storageError: null };
}
