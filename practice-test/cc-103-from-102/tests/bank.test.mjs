import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const bank = JSON.parse(
  readFileSync(new URL("../src/bank.json", import.meta.url), "utf8"),
);

const expectedCounts = {
  "test-1": 44,
  "test-2": 39,
  "test-3": 32,
  "test-4": 31,
  "test-5": 34,
  "test-6": 32,
  "test-7": 41,
  "case-studies": 7,
};

test("the bank has every mapped question once", () => {
  assert.equal(bank.length, 260);
  assert.equal(new Set(bank.map((question) => question.id)).size, 260);
  const counts = {};
  for (const question of bank) counts[question.setId] = (counts[question.setId] ?? 0) + 1;
  assert.deepEqual(counts, expectedCounts);
});

test("each item keeps four original choices and a key", () => {
  for (const question of bank) {
    assert.deepEqual(question.choices.map((choice) => choice.id), ["A", "B", "C", "D"]);
    assert.ok(["A", "B", "C", "D"].includes(question.correct));
    for (const letter of ["A", "B", "C", "D"]) {
      assert.equal(typeof question.explanations[letter], "string");
      assert.ok(question.explanations[letter].length > 0);
      assert.ok(question.choices.find((choice) => choice.id === letter).text.length > 0);
    }
    assert.ok(question.stem.length > 0);
    assert.match(question.learnUrl, /^https:\/\/learn\.microsoft\.com\//);
    assert.ok(["Reuse", "Update", "Added"].includes(question.action));
  }
});

test("printed question text is unchanged", () => {
  const first = bank.find((question) => question.id === "T1-Q02");
  assert.equal(first.stem, "How can an app identify questions in a live audio feed?");
  assert.deepEqual(
    first.choices.map((choice) => choice.text),
    [
      "Run language identification and treat a change in locale as a question.",
      "Classify each pause in the audio as a question boundary.",
      "Feed the audio stream into a speech recognizer, then classify the resulting utterances as questions when needed.",
      "Translate all speech to text and use translation confidence as the question score.",
    ],
  );
  assert.equal(first.correct, "C");

  const resource = bank.find((question) => question.id === "T4-Q26");
  assert.equal(
    resource.choices.find((choice) => choice.id === resource.correct).text,
    "/subscriptions/{sub}/resourceGroups/{rg}/providers/Microsoft.CognitiveServices/accounts/{name}",
  );

  const categories = bank.find((question) => question.id === "CS-Q01");
  assert.equal(
    categories.stem,
    "You are configuring the categories array of the v3 Entity Recognition skill. Which values request people, companies, and places in incident reports?",
  );
  assert.equal(categories.choices.find((choice) => choice.id === "C").text, "Person, Organization, Location");
  assert.equal(categories.correct, "C");
});
