import assert from "node:assert/strict";
import test from "node:test";

import { createEmptySelectionHistory, recordVisitedItem, startHistoryAttempt } from "../app/questionHistory";
import { deleteReportById, upsertReportById } from "../app/reportArchive";
import { savedQuestionIdsStillExist } from "../app/questionSelection";

test("a second tab cannot restore a report deleted in the first", () => {
  const storedAfterDelete = deleteReportById(
    [
      { reportId: "A" },
      { reportId: "B" },
    ],
    "A",
  );
  const staleTab = [
    { reportId: "A" },
    { reportId: "B" },
  ];
  const opened = storedAfterDelete.find((report) => report.reportId === "B");

  assert.ok(opened);
  assert.deepEqual(
    storedAfterDelete.map((report) => report.reportId),
    ["B"],
  );
  assert.equal(staleTab.some((report) => report.reportId === "A"), true);

  const afterFinishInSecondTab = upsertReportById(storedAfterDelete, { reportId: "C" });
  assert.deepEqual(
    afterFinishInSecondTab.map((report) => report.reportId),
    ["C", "B"],
  );
});

test("a saved study run survives when every saved id still exists", () => {
  const known = new Set([1, 2, 3]);
  assert.equal(savedQuestionIdsStillExist([1, 2], known), true);
  assert.equal(savedQuestionIdsStillExist([1, 4], known), false);
  assert.equal(savedQuestionIdsStillExist([1, 1], known), false);
});

test("study exposure is recorded per visited question", () => {
  const started = startHistoryAttempt(createEmptySelectionHistory());
  const afterFirst = recordVisitedItem(started, {
    questionId: 4,
    caseStudyId: "litware",
  });

  assert.equal(Object.keys(afterFirst.questions).length, 1);
  assert.equal(afterFirst.questions[4].seenCount, 1);
  assert.equal(afterFirst.caseStudies.litware.seenCount, 1);
  assert.equal(Object.keys(afterFirst.decisionSets).length, 0);
  assert.equal(afterFirst.attemptsStarted, 1);
});
