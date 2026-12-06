import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test, { describe } from "node:test";
import { Children, createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  moveOrderItem,
  orderInsertIndex,
  orderListY,
  orderMoveIndex,
  QuestionInput,
  releaseActiveOrderDrag,
  reorderOrderItem,
  restoredOrderDrafts,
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
  // Question pane scrolled 120px: release just below the third row's visible midpoint.
  // Content coordinates still land on that row. The old viewport boxes do not.
  const scrolledRows = [100, 170, 240, 310, 380].map((top) => ({
    top: orderListY(top, 100, 0),
    height: 60,
  }));
  const visibleDrop = orderListY(151, -20, 0);
  assert.equal(orderMoveIndex(scrolledRows, 0, visibleDrop), 2);
  assert.equal(orderMoveIndex(scrolledRows, 0, orderListY(151, 100, 120)), 2);
  assert.equal(
    orderMoveIndex(
      [100, 170, 240, 310, 380].map((top) => ({ top, height: 60 })),
      0,
      151,
    ),
    null,
  );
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

type OrderDomNode = {
  parentElement: OrderDomNode | null;
  children: OrderDomNode[];
  scrollTop: number;
  top: number;
  height: number;
  classes: Set<string>;
  style: { transform: string; zIndex: string };
  classList: {
    add: (name: string) => void;
    remove: (name: string) => void;
    toggle: (name: string, force?: boolean) => boolean;
  };
  getBoundingClientRect: () => { top: number; height: number };
  setPointerCapture: () => void;
};

function installOrderDom() {
  const listeners = new Map<string, Set<(event: { pointerId?: number; clientY?: number; cancelable?: boolean; preventDefault?: () => void }) => void>>();

  class OrderElement implements OrderDomNode {
    parentElement: OrderDomNode | null = null;
    children: OrderDomNode[] = [];
    scrollTop = 0;
    top = 0;
    height = 0;
    classes = new Set<string>();
    style = { transform: "", zIndex: "" };
    classList = {
      add: (name: string) => {
        this.classes.add(name);
      },
      remove: (name: string) => {
        this.classes.delete(name);
      },
      toggle: (name: string, force?: boolean) => {
        const on = force ?? !this.classes.has(name);
        if (on) this.classes.add(name);
        else this.classes.delete(name);
        return on;
      },
    };

    getBoundingClientRect() {
      return { top: this.top, height: this.height };
    }

    setPointerCapture() {}
  }

  const previousHtml = globalThis.HTMLElement;
  const previousWindow = globalThis.window;
  const fakeWindow = {
    addEventListener(type: string, fn: (event: { pointerId?: number; clientY?: number; cancelable?: boolean; preventDefault?: () => void }) => void) {
      const set = listeners.get(type) ?? new Set();
      set.add(fn);
      listeners.set(type, set);
    },
    removeEventListener(type: string, fn: (event: { pointerId?: number; clientY?: number; cancelable?: boolean; preventDefault?: () => void }) => void) {
      listeners.get(type)?.delete(fn);
    },
  };
  globalThis.HTMLElement = OrderElement as unknown as typeof HTMLElement;
  globalThis.window = fakeWindow as unknown as typeof globalThis.window;

  return {
    createList(tops: number[], listTop: number) {
      const list = new OrderElement();
      list.top = listTop;
      list.height = 400;
      list.children = tops.map((top) => {
        const row = new OrderElement();
        row.top = top;
        row.height = 60;
        row.parentElement = list;
        return row;
      });
      const handle = new OrderElement();
      handle.parentElement = list.children[0] ?? null;
      return { list, rows: list.children, handle };
    },
    dispatch(type: string, event: { pointerId?: number; clientY?: number; cancelable?: boolean; preventDefault?: () => void }) {
      for (const fn of [...(listeners.get(type) ?? [])]) fn(event);
    },
    listenerCount(type: string) {
      return listeners.get(type)?.size ?? 0;
    },
    restore() {
      globalThis.HTMLElement = previousHtml;
      globalThis.window = previousWindow;
    },
  };
}

function orderQuestion(id: number) {
  const question = questions.find((item) => item.id === id);
  assert.ok(question);
  assert.equal(question.type, "order");
  if (question.type !== "order") throw new Error(`question ${id} should be an ordering question`);
  return question;
}

function pressOrderHandle(view: ReactNode, handle: OrderDomNode, clientY: number) {
  const props = findElement(view, (item) => item.className === "order-handle");
  assert.equal(props?.onPointerDown instanceof Function, true);
  props?.onPointerDown?.({
    isPrimary: true,
    button: 0,
    pointerId: 1,
    clientY,
    currentTarget: handle,
    preventDefault() {},
  });
}

describe("build-list drag sessions", { concurrency: false }, () => {
  test("releasing the pointer after the exam editor closes keeps the archived result", () => {
    const question = orderQuestion(21);
    const confirmed = [...question.correct];
    const dom = installOrderDom();
    const tops = [0, 68, 136, 204, 272];
    let answers: Record<number, string[]> = { 21: [...confirmed] };
    let drafts: Record<number, string[]> = {};

    function displayedResult(current: Record<number, string[]>) {
      const answer = current[21];
      const answered = answer?.length === confirmed.length ? 1 : 0;
      const correct = answered && confirmed.every((id, index) => answer?.[index] === id) ? 1 : 0;
      return { correct: `${correct}/4`, answered: `${answered}/4`, order: answer ? [...answer] : [] };
    }

    function input() {
      return QuestionInput({
        question,
        optionOrder: confirmed,
        answer: answers[21],
        draftOrder: drafts[21],
        onSetAnswer(value) {
          if (value == null) {
            const next = { ...answers };
            delete next[21];
            answers = next;
            return;
          }
          if (Array.isArray(value)) answers = { ...answers, 21: value };
        },
        onReorder(order) {
          drafts = { ...drafts, 21: order };
        },
        onSetMapAnswer: assert.fail,
        onToggleMulti: assert.fail,
      });
    }

    try {
      const layout = dom.createList(tops, 0);
      pressOrderHandle(input(), layout.handle, 20);
      assert.equal(dom.listenerCount("pointerup"), 1);
      dom.dispatch("pointerup", { pointerId: 1, clientY: 180 });
      assert.deepEqual(drafts[21], reorderOrderItem(confirmed, 0, 2));
      assert.deepEqual(displayedResult(answers), { correct: "0/4", answered: "0/4", order: [] });

      answers = { 21: [...confirmed] };
      drafts = {};
      const held = dom.createList(tops, 0);
      pressOrderHandle(input(), held.handle, 20);
      releaseActiveOrderDrag();
      const archived = {
        answers: structuredClone(answers),
        drafts: structuredClone(drafts),
        result: displayedResult(answers),
      };
      assert.equal(dom.listenerCount("pointerup"), 0);
      dom.dispatch("pointerup", { pointerId: 1, clientY: 180 });
      assert.deepEqual(answers, archived.answers);
      assert.deepEqual(drafts, archived.drafts);
      assert.deepEqual(displayedResult(answers), archived.result);
      assert.deepEqual(archived.result, { correct: "1/4", answered: "1/4", order: confirmed });
      const simulator = readFileSync(new URL("../app/ExamSimulator.tsx", import.meta.url), "utf8");
      assert.match(
        simulator,
        /const finishExam = useCallback\(\(\) => \{[\s\S]*?releaseActiveOrderDrag\(\);[\s\S]*?const finishedAt/,
      );
      assert.match(
        simulator,
        /releaseActiveOrderDrag\(\);\s*\};\s*\}, \[currentId, screen\]\)/,
      );
    } finally {
      releaseActiveOrderDrag();
      dom.restore();
    }
  });

  test("a scroll during the drag drops on the row the pointer is over", () => {
    const question = orderQuestion(21);
    const order = [...question.correct];
    const dom = installOrderDom();
    let draft: string[] | undefined;
    const view = QuestionInput({
      question,
      optionOrder: order,
      onSetAnswer() {},
      onReorder(value) {
        draft = value;
      },
      onSetMapAnswer: assert.fail,
      onToggleMulti: assert.fail,
    });

    try {
      const { list, rows, handle } = dom.createList([100, 170, 240, 310, 380], 100);
      pressOrderHandle(view, handle, 130);
      for (const row of [list, ...rows]) row.top -= 120;
      dom.dispatch("scroll", {});
      assert.equal(rows[1]?.classes.has("is-drop-target"), true);
      assert.equal(rows[2]?.classes.has("is-drop-target"), false);
      dom.dispatch("pointermove", { pointerId: 1, clientY: 151, cancelable: true, preventDefault() {} });
      assert.equal(rows[2]?.classes.has("is-drop-target"), true);
      assert.equal(rows[1]?.classes.has("is-drop-target"), false);
      dom.dispatch("pointerup", { pointerId: 1, clientY: 151 });
      assert.deepEqual(draft, reorderOrderItem(order, 0, 2));
    } finally {
      releaseActiveOrderDrag();
      dom.restore();
    }
  });
});

test("an edited build-list resumes as a draft and still needs confirmation", () => {
  const question = orderQuestion(21);
  const initial = ["s5", "s4", "s3", "s2", "s1"];
  const revised = ["s2", "s1", "s3", "s4", "s5"];
  const saved: {
    answers: Record<number, string | string[]>;
    orderDrafts?: Record<number, string[]>;
  } = JSON.parse(JSON.stringify({
    answers: { 4: "a" },
    orderDrafts: { 21: revised },
  }));
  const drafts = restoredOrderDrafts(saved);
  const answers = saved.answers ?? {};
  assert.deepEqual(drafts[21], revised);
  assert.equal(Object.hasOwn(answers, "21"), false);
  assert.deepEqual(Object.keys(answers), ["4"]);

  const labels = question.options.map(({ id, text }) => ({
    id,
    html: renderToStaticMarkup(createElement("span", null, text)),
  }));
  function displayedIds(node: ReactNode) {
    const rows = renderToStaticMarkup(node).match(/<li\b[\s\S]*?<\/li>/g) ?? [];
    return rows.map((row) => labels.find((label) => row.includes(label.html))?.id);
  }

  const resumed = QuestionInput({
    question,
    optionOrder: initial,
    answer: Array.isArray(answers[21]) ? answers[21] : undefined,
    draftOrder: drafts[21],
    onSetAnswer: assert.fail,
    onReorder: assert.fail,
    onSetMapAnswer: assert.fail,
    onToggleMulti: assert.fail,
  });
  const markup = renderToStaticMarkup(resumed);
  assert.match(markup, /Confirm this order/);
  assert.doesNotMatch(markup, /Order recorded/);
  assert.deepEqual(displayedIds(resumed), revised);

  const legacy: { orderDrafts?: Record<number, string[]> } = JSON.parse(JSON.stringify({
    answers: { 21: question.correct },
  }));
  assert.deepEqual(restoredOrderDrafts(legacy), {});
  assert.deepEqual(restoredOrderDrafts({ orderDrafts: null }), {});
  const recorded = QuestionInput({
    question,
    optionOrder: initial,
    answer: [...question.correct],
    draftOrder: restoredOrderDrafts(legacy)[21],
    onSetAnswer: assert.fail,
    onReorder: assert.fail,
    onSetMapAnswer: assert.fail,
    onToggleMulti: assert.fail,
  });
  const recordedMarkup = renderToStaticMarkup(recorded);
  assert.match(recordedMarkup, /Order recorded/);
  assert.doesNotMatch(recordedMarkup, /Confirm this order/);
  assert.deepEqual(displayedIds(recorded), [...question.correct]);

  const simulator = readFileSync(new URL("../app/ExamSimulator.tsx", import.meta.url), "utf8");
  assert.match(simulator, /setOrderDrafts\(restoredOrderDrafts\(saved\)\)/);
  assert.match(simulator, /answers,\s*orderDrafts,/);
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
