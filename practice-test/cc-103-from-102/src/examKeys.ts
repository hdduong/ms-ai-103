import type { ChoiceId } from "./types";

export type ExamKeyAction =
  | { type: "next" }
  | { type: "previous" }
  | { type: "mark" }
  | { type: "choose"; choiceId: ChoiceId };

const CHOICE_KEYS: Record<string, ChoiceId> = {
  a: "A",
  b: "B",
  c: "C",
  d: "D",
  "1": "A",
  "2": "B",
  "3": "C",
  "4": "D",
};

export function examKeyAction(
  event: { key: string; metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean },
  options: { finishPrompt: boolean },
): ExamKeyAction | null {
  if (options.finishPrompt) return null;
  const key = event.key.toLowerCase();
  if (key === "arrowright") return { type: "next" };
  if (key === "arrowleft") return { type: "previous" };
  if (event.metaKey || event.ctrlKey || event.altKey) return null;
  if (key === "m") return { type: "mark" };
  const choiceId = CHOICE_KEYS[key];
  if (choiceId) return { type: "choose", choiceId };
  return null;
}
