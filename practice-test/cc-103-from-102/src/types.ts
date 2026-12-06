export type ChoiceId = "A" | "B" | "C" | "D";

export type Question = {
  id: string;
  setId: string;
  setTitle: string;
  stem: string;
  choices: { id: ChoiceId; text: string }[];
  correct: ChoiceId;
  domain: string;
  action: "Reuse" | "Update" | "Added";
  explanations: Record<ChoiceId, string>;
  learnUrl: string;
};

export type Mode = "study" | "exam";
export type Screen = "welcome" | "exam" | "results";
export type ReviewFilter = "all" | "wrong" | "marked";

export type Score = {
  correct: number;
  total: number;
  percent: number;
};

export type Attempt = {
  version: 1;
  reportId: string;
  revision: number;
  mode: Mode;
  setId: string;
  questionIds: string[];
  answers: Record<string, ChoiceId>;
  marked: string[];
  index: number;
  screen: "exam" | "results";
  startedAt: number;
  finishedAt?: number;
  score?: Score;
  bankRevision?: string;
  snapshot?: Question[];
};

export type ReportArchive = {
  version: 1;
  reports: Attempt[];
};
