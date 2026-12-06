"""Extract the mapped practice PDF into bank.json without rewriting wording.

Line wraps inside a block or a continuation block are joined with a single space.
That is layout, not a wording change. Stems, choices, and explanations stay as extracted.
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT.parent / "AI-102_to_AI-103_Mapped_Practice_Tests.pdf"
OUT = ROOT / "src" / "bank.json"

QUESTION_ID = re.compile(r"^((?:T\d+|CS)-Q\d+)\.\s+(.*)$", re.S)
KEY_HEADER = re.compile(r"^((?:T\d+|CS)-Q\d+)\s+·\s+Correct choice\s+([A-D])$")
DOMAIN_ACTION = re.compile(r"^(.+?)\s+/\s+(Reuse|Update|Added)$")
CHOICE = re.compile(r"^([A-D])\.\s+(.*)$", re.S)
ANSWER = re.compile(r"^Answer\.\s+(.*)$", re.S)

SETS = {
    "T1": ("test-1", "Test 1"),
    "T2": ("test-2", "Test 2"),
    "T3": ("test-3", "Test 3"),
    "T4": ("test-4", "Test 4"),
    "T5": ("test-5", "Test 5"),
    "T6": ("test-6", "Test 6"),
    "T7": ("test-7", "Test 7"),
    "CS": ("case-studies", "Case studies"),
}


def clean(text: str) -> str:
    lines = [line.strip() for line in text.replace("\u00a0", " ").splitlines()]
    parts = [line for line in lines if line]
    if not parts:
        return ""
    joined = parts[0]
    for line in parts[1:]:
        # A path or identifier that the PDF broke inside a token, such as
        # ".../a" + "ccounts/{name}". Ordinary wrapped words stay separated.
        previous = joined.split()[-1] if joined.split() else ""
        if any(mark in previous for mark in ("/", "{", "}")) and line[:1].isalnum():
            joined = f"{joined}{line}"
        else:
            joined = f"{joined} {line}"
    return joined


def content_blocks(page: pymupdf.Page):
    for block in page.get_text("blocks"):
        x0, y0, _x1, _y1, text, _block_no, block_type = block
        if block_type != 0 or y0 < 50 or y0 > 740:
            continue
        value = clean(text)
        if value:
            yield float(x0), float(y0), value


def parse_questions(doc: pymupdf.Document) -> list[dict]:
    questions: list[dict] = []
    current: dict | None = None
    target: str | None = None

    def finish() -> None:
        nonlocal current, target
        if current is not None:
            questions.append(current)
        current = None
        target = None

    for page_index in range(1, 54):
        for x0, _y0, text in content_blocks(doc[page_index]):
            question_match = QUESTION_ID.match(text)
            choice_match = CHOICE.match(text)
            if question_match:
                finish()
                question_id = question_match.group(1)
                prefix = question_id.split("-", 1)[0]
                set_id, set_title = SETS[prefix]
                current = {
                    "id": question_id,
                    "setId": set_id,
                    "setTitle": set_title,
                    "stem": question_match.group(2).strip(),
                    "choices": {},
                }
                target = "stem"
            elif choice_match and current is not None and x0 < 55:
                letter = choice_match.group(1)
                current["choices"][letter] = choice_match.group(2).strip()
                target = letter
            elif current is not None and x0 >= 55 and target:
                if target == "stem":
                    current["stem"] = f"{current['stem']} {text}".strip()
                else:
                    current["choices"][target] = f"{current['choices'][target]} {text}".strip()
    finish()
    return questions


def parse_keys(doc: pymupdf.Document) -> dict[str, dict]:
    keys: dict[str, dict] = {}
    current: dict | None = None
    target: str | None = None

    def finish() -> None:
        nonlocal current, target
        if current is not None:
            keys[current["id"]] = current
        current = None
        target = None

    for page_index in range(54, doc.page_count):
        page = doc[page_index]
        learn_links = [
            (link["from"].y0, link["uri"])
            for link in page.get_links()
            if link.get("uri")
        ]
        for x0, y0, text in content_blocks(page):
            header = KEY_HEADER.match(text)
            domain = DOMAIN_ACTION.match(text)
            answer = ANSWER.match(text)
            choice = CHOICE.match(text)
            if header:
                finish()
                current = {
                    "id": header.group(1),
                    "correct": header.group(2),
                    "domain": "",
                    "action": "",
                    "answerText": "",
                    "explanations": {},
                    "learnUrl": "",
                }
                target = None
            elif current is None:
                continue
            elif domain and x0 < 55 and not current["domain"]:
                current["domain"] = domain.group(1).strip()
                current["action"] = domain.group(2)
                target = None
            elif answer and x0 < 55:
                current["answerText"] = answer.group(1).strip()
                target = "answer"
            elif choice and x0 < 55:
                letter = choice.group(1)
                current["explanations"][letter] = choice.group(2).strip()
                target = letter
            elif text.startswith("Microsoft Learn reference"):
                nearby = [uri for link_y, uri in learn_links if abs(link_y - y0) < 12]
                current["learnUrl"] = nearby[0] if nearby else ""
                target = None
            elif x0 >= 55 and target == "answer":
                current["answerText"] = f"{current['answerText']} {text}".strip()
            elif x0 >= 55 and target in {"A", "B", "C", "D"}:
                current["explanations"][target] = f"{current['explanations'][target]} {text}".strip()
    finish()
    return keys


def commit_bank(problems: list[str], bank: list, destination: Path) -> None:
    """Write a validated bank atomically. Any problem leaves the previous file untouched."""
    if problems:
        raise SystemExit(1)
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.with_name(f"{destination.name}.tmp")
    try:
        temporary.write_text(json.dumps(bank, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        os.replace(temporary, destination)
    except Exception:
        temporary.unlink(missing_ok=True)
        raise


def main() -> None:
    import pymupdf

    doc = pymupdf.open(PDF)
    questions = parse_questions(doc)
    keys = parse_keys(doc)
    problems: list[str] = []
    bank = []
    for question in questions:
        key = keys.get(question["id"])
        if key is None:
            problems.append(f"{question['id']}: missing answer key")
            continue
        letters = list(question["choices"])
        if letters != ["A", "B", "C", "D"]:
            problems.append(f"{question['id']}: choices {letters}")
        if set(key["explanations"]) != {"A", "B", "C", "D"}:
            problems.append(f"{question['id']}: explanations {sorted(key['explanations'])}")
        if not key["domain"] or not key["action"]:
            problems.append(f"{question['id']}: missing domain or action")
        if not key["learnUrl"]:
            problems.append(f"{question['id']}: missing Learn URL")
        correct_text = question["choices"].get(key["correct"], "")
        if correct_text != key["answerText"]:
            problems.append(
                f"{question['id']}: answer text differs\n  choice: {correct_text}\n  answer: {key['answerText']}"
            )
        bank.append(
            {
                "id": question["id"],
                "setId": question["setId"],
                "setTitle": question["setTitle"],
                "stem": question["stem"],
                "choices": [
                    {"id": letter, "text": question["choices"][letter]}
                    for letter in ("A", "B", "C", "D")
                ],
                "correct": key["correct"],
                "domain": key["domain"],
                "action": key["action"],
                "explanations": key["explanations"],
                "learnUrl": key["learnUrl"],
            }
        )

    missing_keys = sorted(set(keys) - {question["id"] for question in questions})
    if missing_keys:
        problems.append(f"keys without questions: {missing_keys}")
    if len(bank) != 260:
        problems.append(f"expected 260 questions, got {len(bank)}")

    print(f"problems {len(problems)}")
    for problem in problems[:30]:
        print(problem)
    commit_bank(problems, bank, OUT)
    print(f"wrote {len(bank)} questions to {OUT}")


if __name__ == "__main__":
    main()
