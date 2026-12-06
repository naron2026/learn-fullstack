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
- Optional Google sign-in (Firebase): progress syncs across devices, and playgrounds can be saved as pens inside projects, with shareable public links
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
js/firebase-config.js  Firebase web config (null = cloud features off)
js/cloud.js         Google sign-in, progress sync and saved projects (Firebase Auth + Firestore)
firestore.rules     Security rules to paste into the Firebase console
js/ai-check.js      AI check: scores challenge code against 5 style rules (fails at 65+)
js/ai-review.js     Builds the same rubric as a prompt for an LLM second opinion
js/sandbox.js       Runs learner code in a sandboxed iframe (web / js / react / node modes)
js/playground.js    Editor + live preview + console component
js/blocks.js        Lesson block renderers: text, code, callout, quiz, challenge…
js/widgets.js       Interactive visual explorers
js/app.js           Router and pages (home, course, lesson, practice, exams, playground, progress)
js/teach.js         Classes, challenge builder, assignments, grading, leaderboards, live games
js/tutor.js         AI tutor in the browser: the "🤖 Explain" button on console errors
api/tutor.js        AI tutor endpoint (Vercel function): quota check, prompt, Groq → Gemini → OpenRouter fallback
content/*.js        One file per course — this is where lessons live
```

## Google sign-in and saved projects (Firebase)

Without a config the site works as before, with progress kept only in the browser. To turn it on:

1. Create a project at https://console.firebase.google.com and add a **Web app**. Copy its config
   object into `js/firebase-config.js`.
2. **Authentication** → Sign-in method → enable **Google**. Under Settings → **Authorized domains**,
   add `learn-fullstacks.vercel.app` (`localhost` is already there; add any other domain you serve from).
3. **Firestore Database** → create a database → **Rules**: paste `firestore.rules` and Publish.

Sign-in needs an `http(s)` address, so use `python3 -m http.server` locally rather than opening the file.

What gets stored:

- `users/{uid}`: the progress record (`Store.data`) and challenge drafts. The first time someone signs in
  on a browser, the progress they made there as a guest is merged into their account, never overwritten.
  Signing out clears it from that browser.
- `projects/{id}`: projects, which are private folders of pens (title only).
- `pens/{id}`: one playground each (title, mode, framework, files) inside a project. New pens start
  blank. They're private unless **Public link** is ticked; anyone opening someone else's public pen can
  save a copy into one of their own projects.

## AI tutor

Console errors in playgrounds get a **🤖 Explain** button. The tutor explains the error in plain English using
only what the lessons up to that point have taught, and gives hints instead of the full fix. A **🤖 Ask tutor**
button (bottom right) opens a chat for questions about the lesson or the code. The chat sees the lesson's text
and the code of the playground the student ran last. The tutor is off in exams, assignments and live games.
Students must be signed in, and each gets 30 questions a day (error explanations and chat messages together).

The API keys stay on the server, in `api/tutor.js`, which runs as a Vercel function. It tries Groq first, then
Gemini, then OpenRouter's free models, and switches when a provider is rate-limited or down. All three have free tiers.

1. Get a free key at https://console.groq.com/keys. Optionally add backups from https://aistudio.google.com/apikey
   and https://openrouter.ai/settings/keys.
2. Vercel → your project → **Settings → Environment Variables**: add `GROQ_API_KEY`, and if you have them
   `GEMINI_API_KEY` and `OPENROUTER_API_KEY`. Redeploy.
3. Publish the updated `firestore.rules`: the `aiUsage` rule is what enforces the daily limit.

Optional variables: `GROQ_MODEL` (default `openai/gpt-oss-120b`), `GEMINI_MODEL` (default `gemini-flash-latest`),
`OPENROUTER_MODEL` (default `openrouter/free`), and `TUTOR_DAILY_LIMIT` (default 30). If you change the limit,
change the `30` in the `aiUsage` rule too.

Testing locally: `python3 -m http.server` can't run `api/`. Use `npx vercel dev` with the keys in a `.env.local` file.
Free tiers send questions and code to the provider, and Gemini's free tier may use them to improve Google's
products, so let students know.

## Classes and challenges (teachers)

Teachers build challenges (multiple choice, code with tests, written answers), add students to a class
by Google email, and assign a challenge either as a **leaderboard** (any time before a due date, ranked by
score then time) or as a **live game** (hosted by the teacher, everyone answers together, faster correct
answers earn more).

To approve a teacher: Firebase console → Firestore Database → Data → **Start collection** `teachers` →
document ID = the teacher's Google email in lowercase (e.g. `teacher@school.edu`), no fields needed.
They see **🧑‍🏫 Teach** in the sidebar after signing out and in again. Students find their classes under
**🏫 Classes**.

Grading runs in the teacher's browser (the free Firebase plan has no server code): multiple choice is
checked against an answer key students can't read, code is graded by re-running the tests on the student's
code, and written answers are marked by hand. Students can't write their own grade or leaderboard row.
Results and the leaderboard update while the teacher has the assignment's page open.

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
