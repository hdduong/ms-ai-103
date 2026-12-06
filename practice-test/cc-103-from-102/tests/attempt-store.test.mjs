import assert from "node:assert/strict";
import test from "node:test";

import {
  ARCHIVE_KEY,
  ATTEMPT_KEY,
  STORAGE_UNAVAILABLE,
  bankRevision,
  displayScore,
  finalizeAttempt,
  loadPracticeState,
  reviewQuestions,
  saveInProgress,
} from "../src/attemptStore.ts";

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}

function question(id, correct = "A", setId = "test-1") {
  return {
    id,
    setId,
    setTitle: setId,
    stem: `Stem ${id}`,
    choices: ["A", "B", "C", "D"].map((letter) => ({ id: letter, text: `${id} ${letter}` })),
    correct,
    domain: "Domain",
    action: "Reuse",
    explanations: { A: "a", B: "b", C: "c", D: "d" },
    learnUrl: "https://learn.microsoft.com/example",
  };
}

function attempt(overrides = {}) {
  return {
    version: 1,
    reportId: "report-a",
    revision: 0,
    mode: "exam",
    setId: "case-studies",
    questionIds: ["CS-Q01"],
    answers: {},
    marked: [],
    index: 0,
    screen: "exam",
    startedAt: 1,
    ...overrides,
  };
}

const caseQuestions = Array.from({ length: 7 }, (_unused, index) =>
  question(`CS-Q0${index + 1}`, index === 0 ? "A" : "B", "case-studies"),
);

test("a stale tab cannot clear a newer attempt", () => {
  const storage = memoryStorage();
  const caseStudy = saveInProgress(
    storage,
    attempt({ reportId: "case-studies", setId: "case-studies", questionIds: ["CS-Q01"] }),
    { replace: true },
  );
  const testRun = saveInProgress(
    storage,
    attempt({ reportId: "test-1", setId: "test-1", questionIds: ["T1-Q02"], revision: 0 }),
    { replace: true },
  );
  const staleSave = saveInProgress(storage, {
    ...caseStudy.attempt,
    answers: { "CS-Q01": "C" },
  });

  assert.equal(staleSave.blocked, "other-attempt");
  assert.equal(JSON.parse(storage.getItem(ATTEMPT_KEY)).reportId, "test-1");

  const finished = finalizeAttempt(
    storage,
    { ...caseStudy.attempt, answers: { "CS-Q01": "A" } },
    [question("CS-Q01", "A", "case-studies"), question("T1-Q02", "C")],
    "bank-a",
  );

  assert.equal(finished.report.reportId, "case-studies");
  assert.equal(finished.report.score.correct, 1);
  assert.equal(JSON.parse(storage.getItem(ATTEMPT_KEY)).reportId, "test-1");

  const loaded = loadPracticeState(storage, [question("CS-Q01", "A", "case-studies"), question("T1-Q02", "C")]);
  assert.equal(loaded.attempt.reportId, testRun.attempt.reportId);
  assert.equal(loaded.attempt.setId, "test-1");
  assert.equal(loaded.reports[0].reportId, "case-studies");
});

test("finishing a stale copy does not replace the submitted score", () => {
  const storage = memoryStorage();
  const started = saveInProgress(
    storage,
    attempt({ questionIds: caseQuestions.map((item) => item.id), answers: {} }),
    { replace: true },
  );
  const submitted = finalizeAttempt(storage, started.attempt, caseQuestions, "bank-a");
  assert.equal(submitted.report.score.correct, 0);
  assert.equal(submitted.report.score.total, 7);

  const stale = finalizeAttempt(
    storage,
    { ...started.attempt, answers: { "CS-Q01": "A" } },
    caseQuestions,
    "bank-a",
  );
  assert.equal(stale.report.score.correct, 0);
  const loaded = loadPracticeState(storage, caseQuestions);
  assert.equal(loaded.reports.length, 1);
  assert.equal(loaded.reports[0].score.correct, 0);
  assert.equal(loaded.reports[0].score.total, 7);
});

test("an older revision cannot submit over a newer copy of the same attempt", () => {
  const storage = memoryStorage();
  const started = saveInProgress(
    storage,
    attempt({ questionIds: caseQuestions.map((item) => item.id) }),
    { replace: true },
  );
  const newer = saveInProgress(storage, {
    ...started.attempt,
    answers: { "CS-Q01": "A" },
  });
  assert.equal(newer.saved, true);

  const staleFinish = finalizeAttempt(storage, started.attempt, caseQuestions, "bank-a");
  assert.equal(staleFinish.blocked, true);
  assert.equal(staleFinish.report, null);
  assert.equal(loadPracticeState(storage, caseQuestions).reports.length, 0);
  assert.equal(loadPracticeState(storage, caseQuestions).attempt.revision, newer.attempt.revision);

  const freshFinish = finalizeAttempt(storage, newer.attempt, caseQuestions, "bank-a");
  assert.equal(freshFinish.report.score.correct, 1);
  assert.equal(loadPracticeState(storage, caseQuestions).reports[0].score.correct, 1);
});

test("a saved report keeps its score after the bank changes", () => {
  const storage = memoryStorage();
  const original = [question("Q1", "A"), question("Q2", "B")];
  const started = saveInProgress(
    storage,
    attempt({ reportId: "original", setId: "test-1", questionIds: ["Q1", "Q2"], answers: { Q1: "A" } }),
    { replace: true },
  );
  const finished = finalizeAttempt(storage, started.attempt, original, bankRevision(original));
  assert.equal(finished.report.score.correct, 1);

  const revised = [question("Q2", "A")];
  const inProgress = saveInProgress(
    storage,
    attempt({ reportId: "in-progress", setId: "test-1", questionIds: ["Q1"], revision: 0 }),
    { replace: true },
  );
  const hidden = loadPracticeState(storage, revised);
  assert.equal(hidden.attempt, null);
  assert.equal(hidden.reports[0].reportId, "original");
  assert.equal(hidden.reports[0].score.correct, 1);

  const replacement = saveInProgress(
    storage,
    attempt({ reportId: "replacement", setId: "test-1", questionIds: ["Q2"], revision: 0 }),
    { replace: true },
  );
  finalizeAttempt(storage, replacement.attempt, revised, bankRevision(revised));
  const loaded = loadPracticeState(storage, revised);
  const report = loaded.reports.find((item) => item.reportId === "original");
  assert.ok(report);
  assert.equal(report.score.correct, 1);
  assert.equal(report.bankRevision, bankRevision(original));
  assert.equal(displayScore(report, [question("Q1", "B"), question("Q2", "A")]).correct, 1);
  assert.equal(reviewQuestions(report, new Map(revised.map((item) => [item.id, item]))).find((item) => item.id === "Q1").correct, "A");
  assert.equal(inProgress.attempt.questionIds[0], "Q1");
});

test("storage failures stay visible and do not blank startup", () => {
  const denied = {
    getItem() {
      throw new DOMException("blocked", "SecurityError");
    },
    setItem() {
      throw new DOMException("blocked", "SecurityError");
    },
    removeItem() {
      throw new DOMException("blocked", "SecurityError");
    },
  };
  const loaded = loadPracticeState(denied, []);
  assert.equal(loaded.storageError, STORAGE_UNAVAILABLE);
  assert.equal(loaded.attempt, null);
  assert.deepEqual(loaded.reports, []);

  const storage = memoryStorage();
  const started = saveInProgress(storage, attempt(), { replace: true });
  const before = storage.getItem(ATTEMPT_KEY);
  storage.setItem = () => {
    throw new DOMException("full", "QuotaExceededError");
  };
  const failed = saveInProgress(storage, { ...started.attempt, index: 4 });
  assert.equal(failed.storageError, STORAGE_UNAVAILABLE);
  assert.equal(failed.saved, false);
  assert.equal(storage.getItem(ATTEMPT_KEY), before);

  storage.getItem = (key) => (key === ATTEMPT_KEY ? "{" : null);
  const corrupt = loadPracticeState(storage, [question("CS-Q01")]);
  assert.equal(corrupt.storageError, null);
  assert.equal(corrupt.attempt, null);
});

test("an attempt saved before revisions existed can resume", () => {
  const storage = memoryStorage();
  const legacy = attempt({ questionIds: ["CS-Q01"] });
  delete legacy.revision;
  storage.setItem(ATTEMPT_KEY, JSON.stringify(legacy));
  const loaded = loadPracticeState(storage, [question("CS-Q01", "A", "case-studies")]);
  assert.equal(loaded.attempt.revision, 0);
  const moved = saveInProgress(storage, { ...loaded.attempt, index: 1 });
  assert.equal(moved.saved, true);
  assert.equal(moved.attempt.index, 1);
  assert.equal(moved.attempt.revision, 1);
  assert.equal(storage.getItem(ARCHIVE_KEY), null);
});
