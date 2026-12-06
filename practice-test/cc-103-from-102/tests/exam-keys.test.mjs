import assert from "node:assert/strict";
import test from "node:test";

import { examKeyAction } from "../src/examKeys.ts";

test("the finish confirmation ignores answers, navigation, and marking", () => {
  for (const key of ["c", "C", "ArrowRight", "ArrowLeft", "m", "1"]) {
    assert.equal(examKeyAction({ key }, { finishPrompt: true }), null);
  }
  assert.deepEqual(examKeyAction({ key: "c" }, { finishPrompt: false }), { type: "choose", choiceId: "C" });
  assert.deepEqual(examKeyAction({ key: "ArrowRight" }, { finishPrompt: false }), { type: "next" });
  assert.deepEqual(examKeyAction({ key: "m" }, { finishPrompt: false }), { type: "mark" });
});

test("modified letter keys do not select an answer", () => {
  assert.equal(examKeyAction({ key: "c", ctrlKey: true }, { finishPrompt: false }), null);
  assert.equal(examKeyAction({ key: "c", metaKey: true }, { finishPrompt: false }), null);
  assert.equal(examKeyAction({ key: "d", altKey: true }, { finishPrompt: false }), null);
  assert.equal(examKeyAction({ key: "m", ctrlKey: true }, { finishPrompt: false }), null);
  assert.deepEqual(examKeyAction({ key: "ArrowRight", ctrlKey: true }, { finishPrompt: false }), { type: "next" });
  assert.deepEqual(examKeyAction({ key: "1" }, { finishPrompt: false }), { type: "choose", choiceId: "A" });
});
