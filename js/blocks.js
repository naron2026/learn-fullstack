/* ==========================================================
   Blocks — renderers for lesson content
   ========================================================== */

const Blocks = {
  render(block, ctx) {
    const fn = Blocks[block.type];
    if (!fn) return U.el(`<div class="callout warn"><div>Unknown block type: ${U.esc(block.type)}</div></div>`);
    const el = fn(block, ctx);
    el.classList.add("block");
    return el;
  },

  text(b) {
    return U.el(`<div class="prose">${U.md(b.md)}</div>`);
  },

  callout(b) {
    const icons = { tip: "💡", warn: "⚠️", info: "ℹ️" };
    return U.el(`<div class="callout ${b.kind || "info"}"><span class="ci">${icons[b.kind || "info"]}</span><div class="prose">${U.md(b.md)}</div></div>`);
  },

  code(b) {
    const lang = b.lang || "js";
    const runMode = b.run !== undefined ? b.run : { html: "web", js: "js", jsx: "react" }[lang];
    const el = U.el(`
      <div class="codeblock">
        <div class="codeblock-head"><span class="lang">${U.esc(b.title || lang)}</span><span class="sp"></span>
          <button data-act="copy">Copy</button>${runMode ? '<button data-act="try">Try it ▶</button>' : ""}
        </div>
        <pre></pre>
      </div>`);
    U.highlight(el.querySelector("pre"), b.code.replace(/^\n|\s+$/g, ""), lang);
    el.addEventListener("click", (e) => {
      const act = e.target.dataset.act;
      if (act === "copy") U.copy(b.code.trim());
      if (act === "try") {
        const files = runMode === "web" ? { html: b.code.trim(), css: "", js: "" } : { js: b.code.trim() };
        App.openPlayground(runMode, files, b.libs);
      }
    });
    return el;
  },

  playground(b) {
    const pg = new Playground(Object.assign({ penName: b.title || document.title.split(" · ")[0] }, b));
    const wrap = document.createElement("div");
    wrap.className = "bk-pg";
    wrap.appendChild(pg.el);
    // What the example's code does, plus something to try
    if (b.explain) wrap.appendChild(U.el(`<div class="pg-explain prose"><h4>💡 How it works</h4>${U.md(b.explain)}</div>`));
    return wrap;
  },

  widget(b) {
    return Widgets.render(b);
  },

  /* ---------- Quiz ---------- */
  quiz(b, ctx) {
    const id = ctx.key + "#" + ctx.index;
    const prev = Store.quiz(id);
    const el = U.el(`
      <div class="quiz">
        <div class="quiz-head"><span class="pill quiz-pill">Quiz</span><h3>${U.esc(b.title || "Check your understanding")}</h3><span class="sp"></span>
          ${prev ? `<span class="tag ${prev.score === prev.total ? "ok" : ""}">Best: ${prev.score}/${prev.total}</span>` : ""}
        </div>
        <div class="qs"></div>
        <div class="quiz-foot"><span class="score-ring">0 / ${b.questions.length} answered</span><span class="sp"></span><button class="btn sm" data-act="retry">↺ Retry</button></div>
      </div>`);
    const qs = el.querySelector(".qs");
    const foot = el.querySelector(".score-ring");
    let answered = 0, correct = 0;
    const build = () => {
      qs.innerHTML = ""; answered = 0; correct = 0;
      foot.textContent = "0 / " + b.questions.length + " answered";
      b.questions.forEach((q, i) => {
        qs.appendChild(Blocks.question(q, i, (ok) => {
          answered++; if (ok) correct++;
          foot.innerHTML = answered < b.questions.length
            ? `${answered} / ${b.questions.length} answered`
            : `Score: <span style="color:${correct === b.questions.length ? "var(--ok)" : "var(--text)"}">${correct} / ${b.questions.length}</span> ${correct === b.questions.length ? "🎉 Perfect!" : correct >= b.questions.length / 2 ? "👍 Nice work" : "📚 Review and retry"}`;
          if (answered === b.questions.length) {
            Store.saveQuiz(id, correct, b.questions.length);
            if (correct === b.questions.length) U.confetti();
            if (ctx.onChange) ctx.onChange();
          }
        }));
      });
    };
    build();
    el.querySelector('[data-act="retry"]').addEventListener("click", build);
    return el;
  },

  /* A single question; onAnswer(isCorrect) called once */
  question(q, i, onAnswer) {
    const el = U.el(`<div class="q"><p class="q-text"><span class="qn">${i + 1}.</span>${U.inline(q.q)}</p></div>`);
    if (q.code) el.appendChild(Blocks.code({ code: q.code, lang: q.lang || "js", run: null }));
    const explain = U.el(`<div class="explain"></div>`);
    const reveal = (ok, extra) => {
      explain.innerHTML = (ok ? '<b class="good">✓ Correct!</b> ' : '<b class="badc">✗ Not quite.</b> ') + (extra || "") + U.inline(q.explain || "");
      explain.classList.add("show");
      onAnswer(ok);
    };
    if (q.type === "fill") {
      const row = U.el(`<div class="fill"><input type="text" placeholder="${U.esc(q.placeholder || "Type your answer…")}" autocomplete="off" spellcheck="false"><button class="btn sm primary">Check</button></div>`);
      const input = row.querySelector("input"), btn = row.querySelector("button");
      const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, " ").replace(/;$/, "").replace(/["']/g, '"');
      const check = () => {
        if (!input.value.trim() || input.disabled) return;
        const ok = q.answers.some((a) => norm(a) === norm(input.value));
        input.disabled = true; btn.disabled = true;
        input.classList.add(ok ? "correct" : "wrong");
        reveal(ok, ok ? "" : "Answer: <code>" + U.esc(q.answers[0]) + "</code>. ");
      };
      btn.addEventListener("click", check);
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
      el.appendChild(row);
    } else {
      const opts = U.el(`<div class="opts"></div>`);
      q.options.forEach((o, j) => {
        const b = U.el(`<button class="opt"><span class="key">${String.fromCharCode(65 + j)}</span><span>${U.inline(o)}</span></button>`);
        b.addEventListener("click", () => {
          const all = opts.querySelectorAll(".opt");
          all.forEach((x) => (x.disabled = true));
          all[q.answer].classList.add("correct");
          if (j !== q.answer) b.classList.add("wrong");
          reveal(j === q.answer);
        });
        opts.appendChild(b);
      });
      el.appendChild(opts);
    }
    el.appendChild(explain);
    return el;
  },

  /* ---------- Challenge ---------- */
  challenge(b, ctx) {
    const id = ctx.key + "#" + ctx.index;
    const solved = Store.isChallengeDone(id);
    const el = U.el(`
      <div class="challenge ${solved ? "solved" : ""}" id="block-${ctx.index}">
        <div class="ch-head"><span class="pill ch-pill">Challenge</span><h3>${U.esc(b.title)}</h3><span class="sp"></span>
          <span class="status">${solved ? '<span class="pill ok">✓ Solved</span>' : '<span class="tag">+30 XP</span>'}</span></div>
        <div class="ch-body prose">${U.md(b.prompt)}</div>
        <div class="ch-pg"></div>
        <div class="tests"><div class="tests-head"><span>Tests</span><span class="tcount">0 / ${b.tests.length} passing</span></div></div>
        <div class="ch-actions">
          <button class="btn primary" data-act="check">✓ Run tests</button>
          ${b.hint ? '<button class="btn" data-act="hint">💡 Hint</button>' : ""}
        </div>
        <div class="ch-extra"></div>
      </div>`);
    const testsBox = el.querySelector(".tests");
    const rows = b.tests.map((t) => {
      const r = U.el(`<div class="test pending"><span class="ti">○</span><span>${U.inline(t.name)}</span></div>`);
      testsBox.appendChild(r);
      return r;
    });
    const count = el.querySelector(".tcount");
    const extra = el.querySelector(".ch-extra");
    const checkBtn = el.querySelector('[data-act="check"]');
    // "AI check" row, shown with the test results
    const aiRow = U.el(`<div class="ai-check" hidden></div>`);
    testsBox.appendChild(aiRow);
    // Scores the code against the AI rules; r.fails means the challenge must not count as passed
    const showAICheck = (testsPass) => {
      const files = pg.collect();
      const names = Object.fromEntries((MODE_INFO[b.mode || "web"] || MODE_INFO.web).tabs);
      const r = AICheck.check(b, id, files, names, pg.formatted);
      aiRow.hidden = false;
      aiRow.className = "ai-check " + r.level;
      aiRow.innerHTML = `<span class="ai-icon">${r.icon}</span><div class="ai-main"><strong>AI check: ${r.title}</strong> <span class="ai-score">${r.score} / 100</span>
        <span class="ai-detail">${r.fails ? `This counts as a <strong>fail</strong>${testsPass ? ", even though the tests pass" : ""}. ` : ""}${U.esc(r.detail)}</span>
        ${r.rules.length ? `<ul>${r.rules.map((x) => `<li><strong>${U.esc(x.name)}</strong> (+${x.points}): ${U.esc(x.note)}${x.hits.length ? `<br><code>${x.hits.map(U.esc).join("</code><br><code>")}</code>` : ""}</li>`).join("")}</ul>` : ""}
        ${r.short && r.rules.length ? '<span class="ai-detail">Fewer than 10 lines written, so the score is halved.</span>' : ""}
        ${r.level !== "low" ? '<div class="ai-actions"><button class="btn sm" data-review="copy" title="Copy the filled-in rubric to paste into an AI reviewer">📋 Copy review request</button></div>' : ""}</div>`;
      const copy = aiRow.querySelector('[data-review="copy"]');
      if (copy) copy.addEventListener("click", () => U.copy(AIReview.build(b, id, files).prompt));
      return r;
    };
    const setStatus = (state) => {
      el.classList.toggle("solved", state === "solved");
      el.classList.toggle("failed", state === "failed");
      el.querySelector(".status").innerHTML = state === "solved" ? '<span class="pill ok">✓ Solved</span>'
        : state === "failed" ? '<span class="pill bad">✗ Failed: AI check</span>' : '<span class="tag">+30 XP</span>';
    };

    const pg = new Playground({
      mode: b.mode || "web",
      libs: b.libs,
      html: b.html, css: b.css, js: b.js,
      title: b.mode === "react" ? "Your component" : "Your code",
      penName: b.title,
      height: b.height,
      tests: b.tests,
      testsEl: testsBox,
      draftId: "ch:" + id,
      live: true,
      brief: b.prompt,
      onCheck: () => check(),
      onReset: () => { pg.formatted = false; aiRow.hidden = true; testsBox.classList.remove("ai-failed"); if (el.classList.contains("failed")) setStatus("none"); },
      onTests: (results) => {
        checkBtn.disabled = false;
        checkBtn.textContent = "✓ Run tests";
        let pass = 0;
        results.forEach((r, i) => {
          const row = rows[i];
          row.className = "test " + (r.pass ? "pass" : "fail");
          row.querySelector(".ti").textContent = r.pass ? "✓" : "✗";
          const old = row.querySelector(".err"); if (old) old.remove();
          if (r.error) row.lastElementChild.appendChild(U.el(`<span class="err">${U.esc(r.error)}</span>`));
          if (r.pass) pass++;
        });
        const aiResult = showAICheck(pass === results.length);
        count.textContent = pass + " / " + results.length + " passing" + (aiResult.fails ? " · failed AI check" : "");
        testsBox.classList.toggle("ai-failed", aiResult.fails);
        if (aiResult.fails) {
          // AI detected: not a pass, and an earlier solve of this challenge is taken back
          setStatus("failed");
          if (Store.revokeChallenge(id)) U.toast("Challenge marked as not solved (−30 XP): AI check failed", "bad");
          else U.toast("Not passed: the AI check flagged this code", "bad");
          if (ctx.onChange) ctx.onChange();
          return;
        }
        if (pg.expanded && pass < results.length) U.toast(pass + " / " + results.length + " tests passing");
        if (pass === results.length) {
          setStatus("solved");
          if (Store.completeChallenge(id)) U.confetti();
          else U.toast("All tests pass ✓", "ok");
          if (ctx.onChange) ctx.onChange();
        }
      },
    });
    el.querySelector(".ch-pg").appendChild(pg.el);
    const check = () => {
      checkBtn.disabled = true;
      checkBtn.textContent = "Running…";
      rows.forEach((r) => { r.className = "test pending"; r.querySelector(".ti").textContent = "…"; });
      pg.run(true);
      setTimeout(() => { if (checkBtn.disabled) { checkBtn.disabled = false; checkBtn.textContent = "✓ Run tests"; } }, 5000);
    };
    el.addEventListener("click", (e) => {
      const act = e.target.dataset && e.target.dataset.act;
      if (act === "check" && !e.target.closest(".pg")) {
        check();
      } else if (act === "hint") {
        extra.innerHTML = U.md("💡 **Hint:** " + b.hint);
        extra.classList.add("show");
      }
    });
    return el;
  },
};
