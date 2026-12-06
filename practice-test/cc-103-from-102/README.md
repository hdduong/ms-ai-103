# CC-103 from AI-102

Browser practice for the December 2026 [AI-102 to AI-103 mapped practice tests](../AI-102_to_AI-103_Mapped_Practice_Tests.pdf).

Published at https://hdduong.github.io/ms-ai-103/cc-103-from-102/.

The app contains the PDF’s 260 multiple-choice questions: seven tests plus the case studies. Stems, choices, and explanations are the printed text. Choices stay in A–D order, and the correct letter is the answer key’s correct choice. This is not a Microsoft exam and it is not affiliated with Microsoft.

## Run

Requires Node.js 22.13 or newer.

```bash
npm ci
npm test
npm run dev
```

Open http://localhost:5174/. On Windows you can double-click `Start Exam.cmd`.

Study run shows the explanation after you answer. Check at the end hides the key until you finish. A finished report stays in this browser until you delete it, and it keeps the score and question text from the moment it was submitted. Exit report does not delete it. Starting a new attempt replaces only the unfinished run. A stale browser tab does not replace a newer attempt or a score that was already submitted. If the browser blocks site data, the app explains that instead of staying blank.

`npm run extract` rebuilds `src/bank.json` from the PDF with `scripts/extract_bank.py`. It joins wrapped lines and does not rewrite wording.
