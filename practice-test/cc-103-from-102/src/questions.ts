import bank from "./bank.json";
import type { Question } from "./types";

export const questions = bank as Question[];

export const questionById = new Map(questions.map((question) => [question.id, question]));

export const sets = questions.reduce<{ id: string; title: string; count: number }[]>((list, question) => {
  const existing = list.find((set) => set.id === question.setId);
  if (existing) {
    existing.count += 1;
    return list;
  }
  list.push({ id: question.setId, title: question.setTitle, count: 1 });
  return list;
}, []);

export function questionsForSet(setId: string) {
  if (setId === "all") return questions;
  return questions.filter((question) => question.setId === setId);
}

export function setLabel(setId: string) {
  if (setId === "all") return "All questions";
  return sets.find((set) => set.id === setId)?.title ?? setId;
}
