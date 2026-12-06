import { useEffect, useMemo, useState } from "react";

import { questionById, questions, questionsForSet, setLabel, sets } from "./questions";
import type { Attempt, ChoiceId, Mode, ReportArchive, ReviewFilter, Screen } from "./types";

const ATTEMPT_KEY = "cc103-from-102-attempt-v1";
const ARCHIVE_KEY = "cc103-from-102-reports-v1";
const CHOICE_IDS: ChoiceId[] = ["A", "B", "C", "D"];

function readJson<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function attemptCanRestore(attempt: Attempt | null): attempt is Attempt {
  if (!attempt || attempt.version !== 1 || attempt.questionIds.length === 0) return false;
  const ids = new Set(attempt.questionIds);
  if (ids.size !== attempt.questionIds.length) return false;
  return attempt.questionIds.every((id) => questionById.has(id));
}

function readAttempt() {
  const attempt = readJson<Attempt>(ATTEMPT_KEY);
  return attemptCanRestore(attempt) ? attempt : null;
}

function readReports() {
  const archive = readJson<ReportArchive>(ARCHIVE_KEY);
  if (!archive || archive.version !== 1 || !Array.isArray(archive.reports)) return [];
  return archive.reports.filter(attemptCanRestore);
}

function writeReports(reports: Attempt[]) {
  const archive: ReportArchive = { version: 1, reports };
  localStorage.setItem(ARCHIVE_KEY, JSON.stringify(archive));
}

function scoreAttempt(attempt: Attempt) {
  let correct = 0;
  for (const id of attempt.questionIds) {
    const question = questionById.get(id);
    if (question && attempt.answers[id] === question.correct) correct += 1;
  }
  const total = attempt.questionIds.length;
  return {
    correct,
    total,
    percent: total === 0 ? 0 : Math.round((correct / total) * 100),
  };
}

function formatWhen(timestamp: number) {
  return new Date(timestamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatElapsed(startedAt: number, now: number) {
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, "0")}`;
}

function MicrosoftMark() {
  return (
    <span className="ms-mark" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export function App() {
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>("welcome");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [savedAttempt, setSavedAttempt] = useState<Attempt | null>(null);
  const [reports, setReports] = useState<Attempt[]>([]);
  const [selectedSet, setSelectedSet] = useState("all");
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("wrong");
  const [finishPrompt, setFinishPrompt] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const stored = readAttempt();
    if (stored?.screen === "results") {
      const finished = stored.finishedAt ? stored : { ...stored, finishedAt: Date.now() };
      writeReports([finished, ...readReports().filter((report) => report.reportId !== finished.reportId)]);
      localStorage.removeItem(ATTEMPT_KEY);
      setSavedAttempt(null);
    } else {
      setSavedAttempt(stored && stored.screen === "exam" ? stored : null);
    }
    setReports(readReports());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || screen !== "exam" || !attempt) return;
    localStorage.setItem(ATTEMPT_KEY, JSON.stringify({ ...attempt, screen: "exam" }));
    setSavedAttempt({ ...attempt, screen: "exam" });
  }, [attempt, hydrated, screen]);

  useEffect(() => {
    if (screen !== "exam") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [screen]);

  const activeQuestions = useMemo(
    () => (attempt ? attempt.questionIds.map((id) => questionById.get(id)!) : []),
    [attempt],
  );
  const current = attempt ? activeQuestions[attempt.index] : undefined;

  function begin(mode: Mode) {
    const selected = questionsForSet(selectedSet);
    const next: Attempt = {
      version: 1,
      reportId: crypto.randomUUID(),
      mode,
      setId: selectedSet,
      questionIds: selected.map((question) => question.id),
      answers: {},
      marked: [],
      index: 0,
      screen: "exam",
      startedAt: Date.now(),
    };
    setAttempt(next);
    setScreen("exam");
    setFinishPrompt(false);
    setReviewFilter(mode === "study" ? "all" : "wrong");
    setNow(Date.now());
  }

  function resume(next: Attempt) {
    setAttempt(next);
    setScreen(next.screen === "results" ? "results" : "exam");
    setReviewFilter("wrong");
    setNow(Date.now());
  }

  function choose(choiceId: ChoiceId) {
    if (!attempt || !current || attempt.screen === "results") return;
    setAttempt({
      ...attempt,
      answers: { ...attempt.answers, [current.id]: choiceId },
    });
  }

  function goTo(index: number) {
    if (!attempt) return;
    setAttempt({ ...attempt, index: Math.min(Math.max(index, 0), attempt.questionIds.length - 1) });
  }

  function toggleMarked() {
    if (!attempt || !current) return;
    const marked = attempt.marked.includes(current.id)
      ? attempt.marked.filter((id) => id !== current.id)
      : [...attempt.marked, current.id];
    setAttempt({ ...attempt, marked });
  }

  function requestFinish() {
    if (!attempt) return;
    setFinishPrompt(true);
  }

  function finish() {
    if (!attempt) return;
    const finished: Attempt = { ...attempt, screen: "results", finishedAt: Date.now() };
    writeReports([finished, ...readReports().filter((report) => report.reportId !== finished.reportId)]);
    localStorage.removeItem(ATTEMPT_KEY);
    setFinishPrompt(false);
    setReviewFilter("wrong");
    setReports(readReports());
    setSavedAttempt(readAttempt());
    setAttempt(finished);
    setScreen("results");
  }

  function deleteReport(reportId: string) {
    writeReports(readReports().filter((report) => report.reportId !== reportId));
    const stored = readAttempt();
    if (stored?.reportId === reportId) localStorage.removeItem(ATTEMPT_KEY);
    setReports(readReports());
    setSavedAttempt(readAttempt());
    if (attempt?.reportId === reportId) {
      setAttempt(null);
      setScreen("welcome");
    }
  }

  function exitReport() {
    setAttempt(null);
    setScreen("welcome");
    setReports(readReports());
    setSavedAttempt(readAttempt());
  }

  useEffect(() => {
    if (screen !== "exam" || !attempt || !current) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(attempt.index + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(attempt.index - 1);
      } else if (event.key.toLowerCase() === "m" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        toggleMarked();
      } else {
        const letter = { a: "A", b: "B", c: "C", d: "D", "1": "A", "2": "B", "3": "C", "4": "D" }[
          event.key.toLowerCase()
        ] as ChoiceId | undefined;
        if (letter && attempt.screen !== "results") choose(letter);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [attempt, current, screen]);

  if (!hydrated) {
    return <main className="entry-shell" />;
  }

  if (screen === "welcome" || !attempt) {
    return (
      <main className="entry-shell">
        <header className="entry-header">
          <div className="brand-lockup">
            <MicrosoftMark />
            <span>Mapped practice tests</span>
          </div>
          <span className="header-code">CC-103</span>
        </header>
        <section className="welcome-layout">
          <div className="welcome-copy">
            <span className="eyebrow">AI-102 question map · December 2026</span>
            <h1>Practice the mapped sets.<br />Keep every question as written.</h1>
            <p>
              {questions.length} multiple-choice questions from the AI-102 to AI-103 mapped practice tests.
              Stems, choices, and explanations are the PDF text. Choices stay in A–D order.
            </p>
            <div className="blueprint-strip" aria-label="Practice set summary">
              <div><strong>{questions.length}</strong><span>questions</span></div>
              <div><strong>{sets.length - 1}</strong><span>tests</span></div>
              <div><strong>{sets.find((set) => set.id === "case-studies")?.count ?? 0}</strong><span>case studies</span></div>
              <div><strong>1</strong><span>answer each</span></div>
            </div>
          </div>
          <div className="start-card">
            <div className="practice-badge">Local mapped set</div>
            <h2>Choose a set</h2>
            <div className="set-list" role="radiogroup" aria-label="Practice set">
              <label className={selectedSet === "all" ? "set-option selected" : "set-option"}>
                <input
                  type="radio"
                  name="practice-set"
                  checked={selectedSet === "all"}
                  onChange={() => setSelectedSet("all")}
                />
                <span>All questions</span>
                <strong>{questions.length}</strong>
              </label>
              {sets.map((set) => (
                <label key={set.id} className={selectedSet === set.id ? "set-option selected" : "set-option"}>
                  <input
                    type="radio"
                    name="practice-set"
                    checked={selectedSet === set.id}
                    onChange={() => setSelectedSet(set.id)}
                  />
                  <span>{set.title}</span>
                  <strong>{set.count}</strong>
                </label>
              ))}
            </div>
            <button className="mode-card" type="button" onClick={() => begin("study")}>
              <span className="mode-icon light">∞</span>
              <span>
                <strong>Study run</strong>
                <small>Explanation after each answer · {setLabel(selectedSet)}</small>
              </span>
            </button>
            <button className="mode-card" type="button" onClick={() => begin("exam")}>
              <span className="mode-icon">End</span>
              <span>
                <strong>Check at the end</strong>
                <small>No answers until you finish · {setLabel(selectedSet)}</small>
              </span>
            </button>
            {savedAttempt && (
              <button className="resume-button" type="button" onClick={() => resume(savedAttempt)}>
                <span>Resume saved attempt</span>
                <small>
                  {savedAttempt.mode === "study" ? "Study run" : "Check at the end"} · {setLabel(savedAttempt.setId)} · question {savedAttempt.index + 1} of {savedAttempt.questionIds.length}
                </small>
              </button>
            )}
            {reports.length > 0 && (
              <div className="saved-reports">
                <span>Saved reports</span>
                {reports.map((report) => {
                  const score = scoreAttempt(report);
                  return (
                    <div className="saved-report" key={report.reportId}>
                      <button className="resume-button" type="button" onClick={() => resume(report)}>
                        <span>{setLabel(report.setId)}</span>
                        <small>
                          {report.mode === "study" ? "Study" : "Exam"} · {formatWhen(report.finishedAt ?? report.startedAt)} · {score.correct}/{score.total}
                        </small>
                      </button>
                      <button className="report-delete" type="button" onClick={() => deleteReport(report.reportId)}>
                        Delete
                      </button>
                    </div>
                  );
                })}
                <small>Reports stay in this browser until you delete them.</small>
              </div>
            )}
            <p className="privacy-note">No sign-in. Progress stays in this browser.</p>
          </div>
        </section>
      </main>
    );
  }

  if (screen === "results") {
    const score = scoreAttempt(attempt);
    const domainScores = new Map<string, { correct: number; total: number }>();
    for (const id of attempt.questionIds) {
      const question = questionById.get(id);
      if (!question) continue;
      const row = domainScores.get(question.domain) ?? { correct: 0, total: 0 };
      row.total += 1;
      if (attempt.answers[id] === question.correct) row.correct += 1;
      domainScores.set(question.domain, row);
    }
    const visible = activeQuestions.filter((question) => {
      const chosen = attempt.answers[question.id];
      if (reviewFilter === "wrong") return chosen !== question.correct;
      if (reviewFilter === "marked") return attempt.marked.includes(question.id);
      return true;
    });

    return (
      <main className="results-shell">
        <header className="exam-header">
          <div className="brand-lockup">
            <MicrosoftMark />
            <span>{setLabel(attempt.setId)}</span>
          </div>
          <strong>{score.correct} / {score.total} · {score.percent}%</strong>
          <button className="secondary-button" type="button" onClick={exitReport}>Exit report</button>
        </header>
        <section className="results-layout">
          <div className="score-card">
            <span className="eyebrow">{attempt.mode === "study" ? "Study run" : "Checked at the end"}</span>
            <h1>{score.percent}%</h1>
            <p>{score.correct} correct of {score.total}. Unanswered questions count as incorrect.</p>
            <table>
              <caption className="sr-only">Score by domain</caption>
              <tbody>
                {[...domainScores.entries()].map(([domain, row]) => (
                  <tr key={domain}>
                    <th scope="row">{domain}</th>
                    <td>{row.correct} / {row.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="filter-row" role="group" aria-label="Review filter">
              {(["wrong", "marked", "all"] as ReviewFilter[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={reviewFilter === filter ? "filter selected" : "filter"}
                  onClick={() => setReviewFilter(filter)}
                >
                  {filter === "wrong" ? "Wrong" : filter === "marked" ? "Marked" : "All"}
                </button>
              ))}
            </div>
          </div>
          <div className="review-list">
            {visible.length === 0 && <p className="muted">Nothing in this filter.</p>}
            {visible.map((question) => {
              const chosen = attempt.answers[question.id];
              const right = chosen === question.correct;
              return (
                <article key={question.id} className={right ? "review-item correct" : "review-item incorrect"}>
                  <header>
                    <span>{question.id}</span>
                    <strong>{right ? "Correct" : chosen ? "Incorrect" : "Unanswered"}</strong>
                  </header>
                  <p className="stem">{question.stem}</p>
                  <ol className="choice-list review-choices">
                    {question.choices.map((choice) => {
                      const classes = ["choice"];
                      if (choice.id === question.correct) classes.push("is-correct");
                      if (choice.id === chosen) classes.push("is-selected");
                      if (choice.id === chosen && choice.id !== question.correct) classes.push("is-wrong");
                      return (
                        <li key={choice.id} className={classes.join(" ")}>
                          <span className="letter">{choice.id}</span>
                          <span>{choice.text}</span>
                        </li>
                      );
                    })}
                  </ol>
                  <p className="meta">{question.domain} / {question.action}</p>
                  <div className="explanations">
                    {CHOICE_IDS.map((letter) => (
                      <p key={letter}>
                        <strong>{letter}.</strong> {question.explanations[letter]}
                      </p>
                    ))}
                  </div>
                  <a href={question.learnUrl} target="_blank" rel="noreferrer">Microsoft Learn reference</a>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    );
  }

  if (!current) return <main className="entry-shell" />;

  const selected = attempt.answers[current.id];
  const showFeedback = attempt.mode === "study" && Boolean(selected);
  const unanswered = attempt.questionIds.filter((id) => !attempt.answers[id]).length;

  return (
    <main className="exam-shell">
      <header className="exam-header">
        <div className="brand-lockup">
          <MicrosoftMark />
          <span>{setLabel(attempt.setId)}</span>
        </div>
        <div className="exam-progress">
          <strong>{attempt.index + 1} of {attempt.questionIds.length}</strong>
          <span>{current.id}</span>
        </div>
        <div className="exam-tools">
          <span className="elapsed" aria-label="Elapsed time">{formatElapsed(attempt.startedAt, now)}</span>
          <button className="secondary-button" type="button" onClick={requestFinish}>Finish</button>
        </div>
      </header>
      <div className="exam-layout">
        <nav className="navigator" aria-label="Questions">
          {activeQuestions.map((question, index) => {
            const answered = Boolean(attempt.answers[question.id]);
            const marked = attempt.marked.includes(question.id);
            const classes = ["nav-item"];
            if (index === attempt.index) classes.push("current");
            if (answered) classes.push("answered");
            if (marked) classes.push("marked");
            if (attempt.mode === "study" && answered) {
              classes.push(attempt.answers[question.id] === question.correct ? "right" : "miss");
            }
            return (
              <button key={question.id} type="button" className={classes.join(" ")} onClick={() => goTo(index)}>
                <span className="sr-only">{question.id}</span>
                {index + 1}
              </button>
            );
          })}
        </nav>
        <section className="question-card" aria-labelledby="question-stem">
          <div className="question-kicker">
            <span>{current.setTitle}</span>
            <span>{current.id}</span>
          </div>
          <h1 id="question-stem">{current.stem}</h1>
          <div className="choice-list" role="radiogroup" aria-label={current.id}>
            {current.choices.map((choice) => {
              const classes = ["choice-button"];
              if (selected === choice.id) classes.push("selected");
              if (showFeedback && choice.id === current.correct) classes.push("is-correct");
              if (showFeedback && selected === choice.id && choice.id !== current.correct) classes.push("is-wrong");
              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected === choice.id}
                  className={classes.join(" ")}
                  onClick={() => choose(choice.id)}
                >
                  <span className="letter">{choice.id}</span>
                  <span>{choice.text}</span>
                </button>
              );
            })}
          </div>
          {showFeedback && (
            <div className={selected === current.correct ? "feedback correct" : "feedback incorrect"} role="status">
              <strong>{selected === current.correct ? "Correct" : `Correct choice ${current.correct}`}</strong>
              <p className="meta">{current.domain} / {current.action}</p>
              {CHOICE_IDS.map((letter) => (
                <p key={letter}>
                  <strong>{letter}.</strong> {current.explanations[letter]}
                </p>
              ))}
              <a href={current.learnUrl} target="_blank" rel="noreferrer">Microsoft Learn reference</a>
            </div>
          )}
          <footer className="question-actions">
            <button className="secondary-button" type="button" onClick={() => goTo(attempt.index - 1)} disabled={attempt.index === 0}>
              Previous
            </button>
            <button className={attempt.marked.includes(current.id) ? "secondary-button marked" : "secondary-button"} type="button" onClick={toggleMarked}>
              {attempt.marked.includes(current.id) ? "Marked" : "Mark for review"}
            </button>
            {attempt.index < attempt.questionIds.length - 1 ? (
              <button className="primary-button" type="button" onClick={() => goTo(attempt.index + 1)}>Next</button>
            ) : (
              <button className="primary-button" type="button" onClick={requestFinish}>Finish</button>
            )}
          </footer>
        </section>
      </div>
      {finishPrompt && (
        <div className="dialog-backdrop" role="presentation">
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="finish-title">
            <h2 id="finish-title">Finish {setLabel(attempt.setId)}?</h2>
            <p>
              {unanswered === 0
                ? "The report keeps this attempt until you delete it."
                : `${unanswered} unanswered question${unanswered === 1 ? "" : "s"} will be counted incorrect.`}
            </p>
            <div className="question-actions">
              <button className="secondary-button" type="button" onClick={() => setFinishPrompt(false)}>Keep going</button>
              <button className="primary-button" type="button" onClick={finish}>Open report</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
