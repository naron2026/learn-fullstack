/* ==========================================================
   AI review — builds the input for the code-style rubric.
   The same rules run in the browser (js/ai-check.js) and decide pass/fail;
   this copy is for a teacher who wants a second opinion from an LLM.
   ========================================================== */

const AIReview = (() => {
  const RUBRIC = `You review student code on a programming learning platform. Decide whether
the code's style and professionalism are beyond what this student should
write at their level, which may mean it was AI-generated.

INPUTS
- Exercise: {{exercise_statement}}
- Concepts taught so far:
{{concepts_taught}}
- Student code (with line numbers): lines marked [starter] were given to the
  student; never use them as evidence.
{{submission_code}}

RULES (full points or 0; quote the lines as evidence)
1. Beyond the level (25): features, libraries or patterns not in
   concepts_taught.
2. Professional extras (25): docstrings, type hints, input validation,
   try/except or helper functions the exercise did not ask for.
3. Tutorial comments (20): comments on almost every block or on obvious lines.
4. Too-perfect style (15): fully uniform formatting and textbook names, with
   none of the small mistakes normal for a learner.
5. Leftover AI text (15): "Here is", "Example usage", markdown fences,
   "# Output:", explanations written to a reader, or many emojis in code,
   comments or strings (emojis the exercise asks for don't count).

HOW TO JUDGE
- Compare against a learner at this level, not a professional.
- If unsure, give 0. A wrong accusation is worse than a missed case.
- Correct, clean or short code alone is not evidence.
- If the student wrote under 10 lines, halve the total.

OUTPUT: only this JSON.
{
  "score": <0-100>,
  "level": "low" | "medium" | "high",
  "rules": [{"rule": 1, "points": 25, "lines": [4, 5], "evidence": "<quoted code>"}],
  "questions": ["<question about a specific line>", "<question>", "<question>"]
}
Levels: low 0-39, medium 40-64, high 65-100.`;

  const fileName = (mode, k) => ((MODE_INFO[mode] || MODE_INFO.web).tabs.find((t) => t[0] === k) || [k, k])[1];

  // Every lesson up to and including this one, in course order, with the headings it teaches
  function concepts(key) {
    const lines = [];
    let done = false;
    COURSES.forEach((c) => c.lessons.forEach((l) => {
      if (done) return;
      const heads = [];
      l.blocks.forEach((b) => {
        if (b.type !== "text" || !b.md) return;
        b.md.split("\n").forEach((ln) => { const m = ln.match(/^#{2,3}\s+(.+)/); if (m) heads.push(m[1].replace(/[`*]/g, "")); });
      });
      lines.push(`  - ${c.short || c.title} › ${l.title}${heads.length ? ": " + heads.join("; ") : ""}`);
      if (c.id + "/" + l.id === key) done = true;
    }));
    return lines.join("\n");
  }

  // Numbered code per file; lines that are unchanged from the starter code are marked
  function submission(mode, files, starter) {
    return Object.keys(files)
      .filter((k) => files[k] && files[k].trim())
      .map((k) => {
        const given = new Set((starter[k] || "").split("\n").map((s) => s.trim()).filter(Boolean));
        const body = files[k].split("\n").map((ln, i) => String(i + 1).padStart(3) + "| " + (given.has(ln.trim()) ? "[starter] " : "") + ln).join("\n");
        return `--- ${fileName(mode, k)} ---\n${body}`;
      })
      .join("\n") || "(none)";
  }

  // b: the challenge block, id: its "course/lesson#index" id, files: the current code
  function build(b, id, files) {
    const input = {
      exercise_statement: b.prompt,
      concepts_taught: concepts(id.split("#")[0]),
      submission_code: submission(b.mode || "web", files, { html: b.html, css: b.css, js: b.js }),
    };
    return { input, prompt: RUBRIC.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in input ? input[k] : m)) };
  }

  return { build, concepts };
})();
