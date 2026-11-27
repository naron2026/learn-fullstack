# Codeflow Academy

An interactive full-stack web development course that runs entirely in the browser:
**HTML → CSS → Bootstrap → Tailwind CSS → JavaScript → React → Node.js/Express → Next.js**.

- 50 lessons across 8 courses, with live, editable code playgrounds
- 50 auto-graded coding challenges (with hints and solutions)
- 182 quiz questions, plus a final exam per course and a full-stack mega exam
- Interactive explorers: box model, Flexbox, Grid, specificity, DOM tree, JSX compiler, Next.js router
- Bootstrap 5.3 and Tailwind CSS v4 available in web playgrounds (`libs: ["bootstrap"]` / `["tailwind"]`)
- Tailwind CSS utilities in every React playground (`className="p-4 bg-sky-100 rounded-xl"`), without Tailwind's reset so plain JSX keeps normal styling
- Font Awesome 7.3 icons in every web and React playground, no setup: `<i class="fa-solid fa-heart"></i>`
- A simulated Node.js runtime (`fs`, `path`, `events`, `http`, `express`, …) so backend lessons run in the browser
- XP, levels, streaks and progress saved in `localStorage` (export/import on the Progress page)
- Dark/light theme, search (press `/`), mobile layout

## Running it

No build step and no install. Either:

- Double-click `index.html`, or
- Serve the folder locally: `python3 -m http.server 8000`, then open http://localhost:8000

An internet connection is needed for the code editor (CodeMirror), fonts, and the React/Babel
runtime used by React and Next.js lessons, and for Bootstrap/Tailwind. Without it, editors fall back to plain text boxes.

## Project structure

```
index.html          App shell; loads libraries, engine and content
css/style.css       All styling (design tokens at the top, light theme via [data-theme])
js/core.js          Course registry, markdown renderer, utilities, progress store
js/ai-check.js      AI check: scores challenge code against 5 style rules (fails at 65+)
js/ai-review.js     Builds the same rubric as a prompt for an LLM second opinion
js/sandbox.js       Runs learner code in a sandboxed iframe (web / js / react / node modes)
js/playground.js    Editor + live preview + console component
js/blocks.js        Lesson block renderers: text, code, callout, quiz, challenge…
js/widgets.js       Interactive visual explorers
js/app.js           Router and pages (home, course, lesson, practice, exams, playground, progress)
content/*.js        One file per course — this is where lessons live
```

## Adding or editing a lesson

Each course file calls `addCourse({...})` with a list of lessons. A lesson is a list of blocks:

```js
{ type: "text", md: "## Heading\nSome **markdown** with `code`." },
{ type: "code", lang: "js", code: "console.log('hi')" },
{ type: "callout", kind: "tip", md: "tip | warn | info" },
{ type: "playground", mode: "web", html: "...", css: "...", js: "..." },   // mode: web | js | react | node
{ type: "playground", mode: "web", libs: ["tailwind"], html: "..." },        // libs: bootstrap | tailwind (web mode)
{ type: "playground", title: "…", explain: "- markdown bullets\n\n**Try this:** …", js: "..." },  // shown under it
{ type: "widget", name: "flexbox" },          // boxModel | flexbox | grid | specificity | domTree | jsx | nextRouter
{ type: "quiz", questions: [
  { q: "Question?", options: ["A", "B"], answer: 1, explain: "Why B." },
  { q: "Fill in:", type: "fill", answers: ["</p>"] },
] },
{ type: "challenge", title: "…", mode: "js", prompt: "markdown", js: "starter code",
  tests: [{ name: "adds numbers", code: "return add(2, 3) === 5;" }],
  hint: "…", solution: { js: "…" } },
```

Challenge `tests` are async function bodies that run inside the sandbox after the learner's code.
They can use `document`, `sleep(ms)`, `logs` (captured console output), and in Node mode
`request(url, { method, body, headers })` to call the learner's server.

## AI check

When tests run, `js/ai-check.js` scores the learner's code (starter lines don't count) against five
rules. Each rule scores full points or 0, and when unsure it scores 0:

| Rule | Points | What it looks for |
|---|---|---|
| Beyond the level | 25 | 2+ features no lesson up to this one has shown (e.g. `reduce`, `async`, `@container`) |
| Professional extras | 25 | JSDoc, type annotations, PropTypes, `"use strict"`, wrappers, validation, try/throw the exercise didn't ask for |
| Tutorial comments | 20 | 3+ comment lines, at least 40% as many as code lines |
| Too-perfect style | 15 | 12+ lines with fully uniform indentation, quotes, semicolons and spacing |
| Leftover AI text | 15 | “Here is…”, “Example usage”, ```` ``` ````, `// Output:`, or 3+ emojis the exercise didn't ask for |

Under 10 lines written halves the total. **65+ = AI detected**: the challenge fails (and an earlier solve
and its XP are taken back). 40–64 shows a warning. A feature counts as taught when it appears anywhere in
the lessons up to the challenge's lesson, so new lessons update this automatically.

For medium and high results, **Copy review request** copies the same rubric filled in with the exercise,
concepts taught and numbered code (`js/ai-review.js`), for a teacher who wants an LLM's second opinion.
