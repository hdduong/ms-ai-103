import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Children, createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  moveOrderItem,
  orderInsertIndex,
  orderMoveIndex,
  QuestionInput,
  reorderOrderItem,
} from "../app/ExamSimulator";

import {
  createOptionOrderMap,
  orderByIds,
} from "../app/optionShuffle";
import { questions, type Question } from "../app/questions";

function sourceIds(question: Question) {
  if (question.type === "single" || question.type === "multi" || question.type === "order") {
    return question.options.map((option) => option.id);
  }
  if (question.type === "match") {
    return question.choices.map((choice) => choice.id);
  }
  return undefined;
}

test("option order is seeded, repeatable, and does not mutate the question bank", () => {
  const originalOrders = new Map(
    questions.flatMap((question) => {
      const ids = sourceIds(question);
      return ids ? [[question.id, ids] as const] : [];
    }),
  );

  const first = createOptionOrderMap(questions, 123_456);
  const repeated = createOptionOrderMap(questions, 123_456);
  const anotherAttempt = createOptionOrderMap(questions, 654_321);

  assert.deepEqual(first, repeated);
  assert.ok(
    Object.keys(first).some(
      (id) =>
        JSON.stringify(first[Number(id)]) !==
        JSON.stringify(anotherAttempt[Number(id)]),
    ),
    "a new attempt seed should change at least one question's option order",
  );

  for (const question of questions) {
    const ids = sourceIds(question);
    if (!ids) continue;
    const displayedOrder = first[question.id];
    assert.ok(Array.isArray(displayedOrder));

    assert.deepEqual(
      [...displayedOrder].sort(),
      [...ids].sort(),
      `question ${question.id} should retain exactly the same option IDs`,
    );
    assert.deepEqual(
      sourceIds(question),
      originalOrders.get(question.id),
      `question ${question.id} should not be mutated`,
    );
  }
});

test("single-answer correct positions are balanced across the displayed letters", () => {
  for (const seed of [1, 2, 99, 123_456, 0xffff_ffff]) {
    const orderMap = createOptionOrderMap(questions, seed);
    const groups = new Map<number, Extract<Question, { type: "single" }>[]>();

    for (const question of questions) {
      if (question.type !== "single") continue;
      const group = groups.get(question.options.length) ?? [];
      group.push(question);
      groups.set(question.options.length, group);
    }

    for (const [optionCount, group] of groups) {
      const counts = Array.from({ length: optionCount }, () => 0);
      for (const question of group) {
        const displayedOrder = orderMap[question.id];
        assert.ok(Array.isArray(displayedOrder));
        const correctPosition = displayedOrder.indexOf(question.correct);
        assert.ok(correctPosition >= 0);
        counts[correctPosition] += 1;
      }

      assert.ok(
        Math.max(...counts) - Math.min(...counts) <= 1,
        `seed ${seed}, ${optionCount}-choice questions should be balanced: ${counts.join(", ")}`,
      );
    }
  }
});

test("multi-select correct answers never occupy the first N displayed choices", () => {
  for (const seed of [1, 2, 99, 123_456, 0xffff_ffff]) {
    const orderMap = createOptionOrderMap(questions, seed);

    for (const question of questions) {
      if (question.type !== "multi") continue;
      const correct = new Set(question.correct);
      const displayedOrder = orderMap[question.id];
      assert.ok(Array.isArray(displayedOrder));
      const displayedPrefix = displayedOrder.slice(0, question.selectCount);

      assert.equal(
        displayedPrefix.every((id) => correct.has(id)),
        false,
        `question ${question.id} should not reveal the answer as its first ${question.selectCount} choices`,
      );
    }
  }
});

test("ordering questions never start solved, including when a shuffle would return the key", () => {
  const items = questions.filter((question) => question.type === "order");
  for (let seed = 1; seed <= 64; seed++) {
    const displayed = createOptionOrderMap(items, seed);
    for (const question of items) {
      assert.notDeepEqual(displayed[question.id], question.correct, `question ${question.id}, seed ${seed}`);
    }
  }
});

type MoveButtonProps = {
  children?: ReactNode;
  "aria-label"?: string;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  onDragStart?: (event: unknown) => void;
  onPointerDown?: (event: unknown) => void;
};

function findElement(node: ReactNode, match: (props: MoveButtonProps) => boolean): MoveButtonProps | undefined {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<MoveButtonProps>(child)) continue;
    if (match(child.props)) return child.props;
    const found = findElement(child.props.children, match);
    if (found) return found;
  }
}

function moveButton(node: ReactNode, label: string) {
  return findElement(node, (props) => props["aria-label"] === label);
}

test("ordering controls reorder without recording until the list is confirmed", () => {
  const question = questions.find((item) => item.type === "order");
  assert.ok(question);
  const initial = createOptionOrderMap([question], 123_456)[question.id];
  assert.ok(Array.isArray(initial));
  const original = [...initial];
  const labels = question.options.map(({ id, text }) => ({
    id,
    html: renderToStaticMarkup(createElement("span", null, text)),
  }));
  let answer: string[] | undefined;
  let draft: string[] | undefined;
  const recorded: string[][] = [];

  function input() {
    return QuestionInput({
      question: question!,
      optionOrder: initial,
      answer,
      draftOrder: draft,
      onSetAnswer(value) {
        if (value == null) {
          answer = undefined;
          return;
        }
        assert.ok(Array.isArray(value));
        recorded.push(value);
        answer = value;
        draft = undefined;
      },
      onReorder(value) {
        draft = value;
      },
      onSetMapAnswer: assert.fail,
      onToggleMulti: assert.fail,
    });
  }

  function displayedIds(markup: string) {
    const rows = markup.match(/<li\b[\s\S]*?<\/li>/g) ?? [];
    return rows.map((row) => labels.find((label) => row.includes(label.html))?.id);
  }

  const fresh = input();
  const freshMarkup = renderToStaticMarkup(fresh);
  assert.match(freshMarkup, /Confirm this order/);
  assert.doesNotMatch(freshMarkup, /Order recorded/);
  assert.match(freshMarkup, /order-handle/);
  const handle = findElement(fresh, (props) => props.className === "order-handle");
  assert.equal(handle?.onPointerDown instanceof Function, true);
  const row = findElement(fresh, (props) => props.onDragStart !== undefined);
  assert.equal(row?.onPointerDown, undefined);
  assert.deepEqual(displayedIds(freshMarkup), original);
  for (const label of ["Move item 1 up", `Move item ${initial.length} down`]) {
    const button = moveButton(fresh, label);
    assert.equal(button?.disabled, true);
    assert.ok(button?.onClick);
    button.onClick();
  }
  assert.equal(answer, undefined);
  assert.equal(draft, undefined);
  assert.deepEqual(recorded, []);

  const down = moveButton(fresh, "Move item 1 down");
  assert.ok(down?.onClick);
  down.onClick();
  const expected = [original[1], original[0], ...original.slice(2)];
  assert.deepEqual(draft, expected);
  assert.equal(answer, undefined);
  assert.deepEqual(recorded, []);
  assert.deepEqual(initial, original);

  const moved = input();
  const movedMarkup = renderToStaticMarkup(moved);
  assert.match(movedMarkup, /Confirm this order/);
  assert.doesNotMatch(movedMarkup, /Order recorded/);
  assert.deepEqual(displayedIds(movedMarkup), expected);
  const confirm = findElement(moved, (props) => props.className === "confirm-order");
  assert.ok(confirm?.onClick);
  confirm.onClick();
  assert.deepEqual(answer, expected);
  assert.equal(draft, undefined);
  assert.deepEqual(recorded, [expected]);

  // Restore the same JSON value that the attempt stores and pass it back through QuestionInput.
  const saved: string[] = JSON.parse(JSON.stringify(answer));
  answer = saved;
  draft = undefined;
  const resumed = input();
  const resumedMarkup = renderToStaticMarkup(resumed);
  assert.match(resumedMarkup, /Order recorded/);
  assert.doesNotMatch(resumedMarkup, /Confirm this order/);
  assert.deepEqual(displayedIds(resumedMarkup), saved);
  const up = moveButton(resumed, "Move item 2 up");
  assert.ok(up?.onClick);
  up.onClick();
  assert.equal(answer, undefined);
  assert.deepEqual(draft, original);
  assert.deepEqual(recorded, [expected]);
  assert.deepEqual(saved, expected);

  const edited = input();
  const editedMarkup = renderToStaticMarkup(edited);
  assert.match(editedMarkup, /Confirm this order/);
  assert.doesNotMatch(editedMarkup, /Order recorded/);
  assert.deepEqual(displayedIds(editedMarkup), original);
  const confirmAgain = findElement(edited, (props) => props.className === "confirm-order");
  assert.ok(confirmAgain?.onClick);
  confirmAgain.onClick();
  assert.deepEqual(answer, original);
  assert.equal(draft, undefined);
  assert.deepEqual(recorded, [expected, original]);
});

test("build-list drop index uses row midpoints and reorder moves one item", () => {
  const rows = [
    { top: 0, height: 60 },
    { top: 68, height: 60 },
    { top: 136, height: 60 },
    { top: 204, height: 60 },
  ];
  assert.equal(orderInsertIndex(rows, 10), 0);
  assert.equal(orderInsertIndex(rows, 40), 1);
  assert.equal(orderInsertIndex(rows, 250), rows.length);
  assert.equal(orderInsertIndex([], 10), 0);
  const three = rows.slice(0, 3);
  // A short drag that stays inside the source row, including one that moves upward, does not reorder.
  assert.equal(orderMoveIndex(three, 0, 42), null);
  assert.equal(orderMoveIndex(three, 1, 110), null);
  // Passing the next row's midpoint moves one slot. It does not skip ahead after the source is removed.
  assert.equal(orderMoveIndex(rows, 0, 120), 1);
  assert.equal(orderMoveIndex(three, 0, 110), 1);
  assert.equal(orderMoveIndex(three, 0, 180), 2);
  assert.equal(orderMoveIndex(rows, 0, 250), 3);
  assert.equal(orderMoveIndex(three, 2, 20), 0);
  assert.equal(orderMoveIndex(three, 2, 40), 1);
  assert.deepEqual(reorderOrderItem(["a", "b", "c", "d"], 0, 3), ["b", "c", "d", "a"]);
  assert.deepEqual(reorderOrderItem(["a", "b", "c", "d"], 3, 0), ["d", "a", "b", "c"]);
  assert.deepEqual(reorderOrderItem(["a", "b", "c", "d"], 3, 2), ["a", "b", "d", "c"]);
  assert.equal(reorderOrderItem(["a", "b", "c"], 1, 1), null);
  assert.deepEqual(moveOrderItem(["a", "b", "c"], 0, 1), ["b", "a", "c"]);
  assert.equal(moveOrderItem(["a", "b", "c"], 0, -1), null);
  assert.equal(moveOrderItem(["a", "b", "c"], 2, 1), null);
});

test("build-list touch scrolling stays available outside the drag handle", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const rowRule = css.match(/\.order-answer li \{[^}]*\}/)?.[0] ?? "";
  const handleRule = css.match(/\.order-handle \{[^}]*\}/)?.[0] ?? "";
  assert.equal(rowRule.includes("touch-action"), false);
  assert.match(handleRule, /touch-action:\s*none/);
});

test("code-completion choices are shuffled independently for every blank", () => {
  const codeQuestions = questions.filter(
    (question): question is Extract<Question, { type: "code" }> =>
      question.type === "code",
  );

  for (const question of codeQuestions) {
    for (const blank of question.blanks) {
      const correctPositions = new Set<number>();

      for (let seed = 1; seed <= 32; seed += 1) {
        const optionOrder = createOptionOrderMap(questions, seed)[question.id];
        assert.ok(!Array.isArray(optionOrder));
        assert.deepEqual(
          [...optionOrder[blank.id]].sort(),
          blank.options.map((option) => option.id).sort(),
        );
        correctPositions.add(
          optionOrder[blank.id].indexOf(question.correct[blank.id]),
        );
      }

      assert.ok(
        correctPositions.size >= 2,
        `question ${question.id}, blank ${blank.id} should not keep one correct position`,
      );
    }
  }
});

test("ordered IDs control display order without changing answer IDs", () => {
  const items = [
    { id: "a", text: "Alpha" },
    { id: "b", text: "Beta" },
    { id: "c", text: "Gamma" },
  ];

  assert.deepEqual(
    orderByIds(items, ["c", "a", "b"]),
    [items[2], items[0], items[1]],
  );
});
