/* ==========================================================
   Teach — classes, the challenge builder, assignments, grading,
   leaderboards and live (Kahoot-style) games.

   Teachers are approved by the site owner (a doc in Firestore's
   `teachers` collection named after their email). Data access is
   Cloud.classroom in js/cloud.js; app.js routes #/teach…, #/classes
   and #/assignment/… here.

   Grading happens in the teacher's browser: multiple choice against
   the answer key (which students can't read), code by re-running the
   tests on the student's code, written answers by hand. Students
   can't write their own grade or leaderboard row.
   ========================================================== */

const Teach = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = U.esc;
  const main = () => document.getElementById("main");
  const CR = () => window.Cloud.classroom;
  const TYPES = { mcq: "Multiple choice", code: "Code", written: "Written" };
  const SECONDS = { mcq: 20, written: 90, code: 300 };
  const COLORS = ["#e11d48", "#2563eb", "#d97706", "#16a34a", "#7c3aed", "#0891b2"];
  const SHAPES = ["▲", "◆", "●", "■", "★", "⬟"];
  const newId = () => Math.random().toString(36).slice(2, 10);
  const duration = (ms) => {
    if (ms == null || isNaN(ms)) return "–";
    const s = Math.max(0, Math.round(ms / 1000));
    return s < 60 ? s + "s" : Math.floor(s / 60) + "m " + String(s % 60).padStart(2, "0") + "s";
  };
  const dateTime = (ms) => (ms ? new Date(ms).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "No deadline");
  const maxPoints = (a, scale = 1) => a.questions.reduce((n, q) => n + (+q.points || 0) * scale, 0);
  const emptyFiles = () => ({ html: "", css: "", js: "" });

  // Listeners and timers of the page on screen; stopped when you navigate away
  let stops = [];
  const leave = () => { stops.forEach((f) => { try { f(); } catch (e) {} }); stops = []; };
  const keep = (f) => { stops.push(f); return f; };
  // A listener on #main (which outlives pages) that's removed when the page goes away
  const onMain = (type, fn) => { main().addEventListener(type, fn); keep(() => main().removeEventListener(type, fn)); };

  // Signed in (and an approved teacher, if `teacher`), or explain what's missing and resolve to false
  async function guard(teacher) {
    const hash = location.hash;
    main().innerHTML = '<div class="container"><p class="muted-note">Loading…</p></div>';
    const C = await App.cloudReady();
    if (location.hash !== hash) return false;
    if (!C.enabled) { main().innerHTML = App.centerNote("🏫", "Classes aren't available", "Sign-in isn't set up on this site yet."); return false; }
    if (!C.user) {
      main().innerHTML = App.centerNote("🏫", "Sign in to continue", "Classes, challenges and leaderboards use your Google account.", '<button class="btn primary" data-signin>Sign in with Google</button>');
      App.bindSignIn(main());
      return false;
    }
    if (teacher && !C.teacher) {
      main().innerHTML = App.centerNote("🧑‍🏫", "Teacher access needed", `Ask the site owner to approve <b>${esc(C.user.email)}</b> as a teacher, then sign out and in again.`, '<a class="btn" href="#/classes">My classes</a>');
      return false;
    }
    return true;
  }
  const failed = (e, what) => {
    console.warn("[classroom]", e);
    main().innerHTML = App.centerNote("⚠️", "Couldn't load " + what, e && e.code === "permission-denied"
      ? "The database refused access. If you're the site owner, publish the latest firestore.rules." : "Check your connection and refresh.");
  };

  /* ---------- Grading helpers (teacher's browser) ---------- */
  // Runs a code answer against its tests in a hidden sandbox; resolves to { passed, total }
  function runTests(q, files) {
    return new Promise((resolve) => {
      const tests = q.tests || [];
      if (!tests.length) return resolve({ passed: 0, total: 0 });
      const frame = document.createElement("iframe");
      let done = false;
      const finish = (results) => {
        if (done) return;
        done = true;
        Sandbox.dispose(run);
        frame.remove();
        resolve({ passed: results.filter((r) => r.pass).length, total: tests.length });
      };
      const run = Sandbox.newRun((m) => { if (m.type === "tests") finish(m.results); });
      frame.setAttribute("sandbox", "allow-scripts");
      frame.setAttribute("aria-hidden", "true");
      frame.style.cssText = "position:fixed;left:-10000px;top:0;width:800px;height:600px;visibility:hidden";
      frame.srcdoc = Sandbox.build(Object.assign({ mode: q.mode || "web", tests, run, libs: [] }, emptyFiles(), files));
      document.body.appendChild(frame);
      setTimeout(() => finish([]), 10000);
    });
  }

  // Points for one submitted answer. `scale` and `speed` are for live games (100× points, faster = more).
  async function scoreAnswer(q, answer, key, scale = 1, speed = 1) {
    if (answer == null) return { points: 0 };
    if (q.type === "mcq") return { points: answer.choice === (key.answers[q.id] || {}).correct ? Math.round(q.points * scale * speed * 10) / 10 : 0 };
    if (q.type === "code") {
      const r = await runTests(q, answer.code || {});
      return { points: r.total ? Math.round(q.points * scale * speed * (r.passed / r.total) * 10) / 10 : 0, tests: r.passed + "/" + r.total };
    }
    return { points: null }; // written: the teacher gives points
  }

  // The grade and leaderboard row for a submission, from its per-question points
  async function saveGrade(a, sub, points, extra = {}, scale = 1) {
    const vals = a.questions.map((q) => points[q.id]);
    const grade = Object.assign({}, sub.grade || {}, extra, {
      points, total: vals.reduce((n, p) => n + (p || 0), 0), max: maxPoints(a, scale),
      pending: a.questions.filter((q) => points[q.id] == null && q.type === "written").length, gradedAt: Date.now(),
    });
    await CR().setGrade(a.id, sub.id, grade);
    await CR().setBoard(a.id, sub.id, {
      name: sub.name, score: grade.total, max: grade.max, pending: grade.pending,
      timeMs: sub.submittedAt && sub.startedAt ? sub.submittedAt - sub.startedAt : null, updatedAt: Date.now(),
    });
    return grade;
  }

  /* ---------- Leaderboard ---------- */
  const ranked = (rows) => rows.slice().sort((x, y) => (y.score || 0) - (x.score || 0) || (x.timeMs == null) - (y.timeMs == null) || (x.timeMs || 0) - (y.timeMs || 0));
  function boardHtml(rows, me, opts = {}) {
    const list = ranked(rows).slice(0, opts.limit || 100);
    if (!list.length) return `<div class="empty-card"><p>${esc(opts.empty || "No scores yet.")}</p></div>`;
    const medal = ["🥇", "🥈", "🥉"];
    return `<ol class="tc-board">${list.map((r, i) => `
      <li class="${r.id === me ? "me" : ""}">
        <span class="tc-rank">${medal[i] || i + 1}</span>
        <span class="tc-name">${esc(r.name || "Student")}${r.id === me ? " <small>(you)</small>" : ""}</span>
        ${r.pending ? '<span class="tag" title="Written answers still being graded">grading…</span>' : ""}
        <span class="tc-score">${Math.round(r.score || 0)}${opts.live ? "" : `<small> / ${Math.round(r.max || 0)}</small>`}</span>
        ${opts.live ? "" : `<span class="tc-time" title="Time taken">⏱ ${duration(r.timeMs)}</span>`}
      </li>`).join("")}</ol>`;
  }

  /* ---------- Teacher home: classes and the challenge library ---------- */
  async function teachHome() {
    App.renderSidebar();
    if (!await guard(true)) return;
    let classes, challenges;
    try { [classes, challenges] = await Promise.all([CR().teachingClasses(), CR().myChallenges()]); } catch (e) { return failed(e, "your classes"); }
    const newest = (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
    main().innerHTML = `
      <div class="container">
        <h1 class="lesson-title">🧑‍🏫 Teach</h1>
        <p class="lesson-sub">Build challenges, add students to your classes, then assign a challenge as a leaderboard or play it as a live game.</p>
        <div class="section-title"><h2>Classes</h2></div>
        <form class="pj-new" id="new-class"><input class="pj-title" name="clsName" maxlength="80" required placeholder="New class name, e.g. Web Design A" aria-label="New class name"><button class="btn primary">+ New class</button></form>
        ${classes.length ? `<table class="list-table"><thead><tr><th>Class</th><th>Students</th><th>Created</th></tr></thead><tbody>
          ${classes.sort(newest).map((c) => `<tr><td><a href="#/teach/class/${c.id}"><strong>🏫 ${esc(c.name)}</strong></a></td><td>${(c.studentEmails || []).length}</td><td>${App.shortDate(c.createdAt)}</td></tr>`).join("")}
        </tbody></table>` : '<div class="empty-card"><p>No classes yet. Name one above to create it.</p></div>'}
        <div class="section-title"><h2>Challenges</h2><p>Mix multiple choice, code and written questions.</p></div>
        <div class="filters"><a class="btn sm primary" href="#/teach/challenge/new">+ New challenge</a></div>
        ${challenges.length ? `<table class="list-table"><thead><tr><th>Challenge</th><th>Questions</th><th>Points</th><th>Updated</th></tr></thead><tbody>
          ${challenges.sort(newest).map((c) => `<tr><td><a href="#/teach/challenge/${c.id}"><strong>${esc(c.title)}</strong></a></td>
            <td>${c.questions.length} <small class="muted-note">(${Object.keys(TYPES).map((t) => c.questions.filter((q) => q.type === t).length + " " + TYPES[t].toLowerCase()).filter((x) => !x.startsWith("0")).join(", ")})</small></td>
            <td>${c.questions.reduce((n, q) => n + (+q.points || 0), 0)}</td><td>${App.shortDate(c.updatedAt)}</td></tr>`).join("")}
        </tbody></table>` : '<div class="empty-card"><p>No challenges yet. Create one, then assign it to a class.</p></div>'}
      </div>`;
    $("#new-class").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("button");
      btn.disabled = true;
      try { location.hash = "#/teach/class/" + await CR().createClass(e.target.elements.clsName.value.trim()); }
      catch (err) { console.warn(err); btn.disabled = false; U.toast("Couldn't create the class", "bad"); }
    });
  }

  /* ---------- A class: students, assignments, assign a challenge ---------- */
  const parseEmails = (text) => [...new Set(text.split(/[\s,;]+/).map((s) => s.trim().toLowerCase()).filter((s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s)))];

  async function classPage(id) {
    App.renderSidebar();
    if (!await guard(true)) return;
    let cls, assignments, challenges;
    try { [cls, assignments, challenges] = await Promise.all([CR().getClass(id), CR().classAssignments(id), CR().myChallenges()]); } catch (e) { return failed(e, "this class"); }
    if (!cls) { main().innerHTML = App.centerNote("🔒", "Class not found", "It may have been deleted.", '<a class="btn" href="#/teach">Teach</a>'); return; }
    const emails = cls.studentEmails || [];
    main().innerHTML = `
      <div class="container">
        <div class="crumbs"><a href="#/teach">Teach</a> / <span>${esc(cls.name)}</span></div>
        <div class="pj-head"><h1 class="lesson-title" id="cls-name">🏫 ${esc(cls.name)}</h1><button class="btn sm ghost" id="rename">✏️ Rename</button></div>

        <div class="section-title"><h2>Students <span class="tag">${emails.length}</span></h2><p>One Google email per line. Students sign in with these accounts and find this class under 🏫 Classes.</p></div>
        <textarea class="tc-emails" id="emails" rows="6" spellcheck="false" placeholder="student1@gmail.com&#10;student2@gmail.com">${esc(emails.join("\n"))}</textarea>
        <div class="filters"><button class="btn sm primary" id="save-emails">Save students</button><span class="muted-note" id="emails-note"></span></div>

        <div class="section-title"><h2>Assignments</h2></div>
        ${assignments.length ? `<table class="list-table"><thead><tr><th>Challenge</th><th>Mode</th><th>Due</th><th></th></tr></thead><tbody>
          ${assignments.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).map((a) => `<tr><td><a href="#/teach/assignment/${a.id}"><strong>${esc(a.title)}</strong></a></td>
            <td>${a.mode === "live" ? '<span class="tag">⚡ Live game</span>' : '<span class="tag">🏆 Leaderboard</span>'}</td>
            <td>${a.mode === "live" ? "–" : dateTime(a.dueAt)}</td><td><a class="btn sm" href="#/teach/assignment/${a.id}">${a.mode === "live" ? "Host" : "Results"} →</a></td></tr>`).join("")}
        </tbody></table>` : '<div class="empty-card"><p>Nothing assigned yet.</p></div>'}

        <div class="section-title"><h2>Assign a challenge</h2></div>
        ${challenges.length ? `<form class="tc-assign" id="assign">
          <label>Challenge<select class="pj-select" name="challenge">${challenges.map((c) => `<option value="${c.id}">${esc(c.title)} (${c.questions.length} questions)</option>`).join("")}</select></label>
          <fieldset><legend>Mode</legend>
            <label class="tc-radio"><input type="radio" name="mode" value="async" checked><span><b>🏆 Leaderboard</b><small>Students take it whenever they like before the deadline. Ranked by score, then time taken.</small></span></label>
            <label class="tc-radio"><input type="radio" name="mode" value="live"><span><b>⚡ Live game</b><small>You host it: everyone gets the same question at once, faster correct answers earn more.</small></span></label>
          </fieldset>
          <label class="tc-due">Due date (optional)<input type="datetime-local" name="due" class="pj-title"></label>
          <div><button class="btn primary">Assign to ${esc(cls.name)}</button></div>
        </form>` : '<div class="empty-card"><p>Create a challenge first. <a href="#/teach/challenge/new">+ New challenge</a></p></div>'}

        <div class="pj-danger"><button class="btn sm ghost" id="del-class" style="color:var(--bad)">Delete class</button></div>
      </div>`;
    document.title = cls.name + " · Codeflow Academy";

    $("#save-emails").addEventListener("click", async (e) => {
      const list = parseEmails($("#emails").value);
      e.target.disabled = true;
      try {
        await CR().updateClass(id, { studentEmails: list });
        $("#emails").value = list.join("\n");
        $("#emails-note").textContent = "Saved " + list.length + " student" + (list.length === 1 ? "" : "s");
      } catch (err) { console.warn(err); U.toast("Couldn't save the students", "bad"); }
      e.target.disabled = false;
    });
    $("#rename").addEventListener("click", () => {
      const h = $("#cls-name");
      h.innerHTML = `<input class="pj-title pj-rename" maxlength="80" aria-label="Class name" value="${esc(cls.name)}">`;
      const input = h.querySelector("input");
      input.focus(); input.select();
      let done = false;
      const finish = async (keep) => {
        if (done) return;
        done = true;
        const name = input.value.trim();
        if (keep && name && name !== cls.name) {
          try { await CR().updateClass(id, { name }); cls.name = name; } catch (err) { console.warn(err); U.toast("Couldn't rename the class", "bad"); }
        }
        h.textContent = "🏫 " + cls.name;
        $(".crumbs span").textContent = cls.name;
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") finish(true); else if (e.key === "Escape") finish(false); });
      input.addEventListener("blur", () => finish(true));
    });
    const form = $("#assign");
    if (form) {
      const due = form.querySelector(".tc-due");
      form.addEventListener("change", () => { due.hidden = form.mode.value === "live"; });
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = form.querySelector(".btn.primary");
        btn.disabled = true;
        try {
          const challenge = challenges.find((c) => c.id === form.challenge.value);
          const dueAt = form.mode.value === "async" && form.due.value ? new Date(form.due.value).getTime() : null;
          location.hash = "#/teach/assignment/" + await CR().assign({ cls: Object.assign({}, cls, { studentEmails: parseEmails($("#emails").value) }), challenge, mode: form.mode.value, dueAt });
        } catch (err) { console.warn(err); btn.disabled = false; U.toast("Couldn't assign the challenge", "bad"); }
      });
    }
    App.confirmClick($("#del-class"), "Click again: deletes the class and its assignments", async () => {
      await CR().deleteClass(id); U.toast("Class deleted"); location.hash = "#/teach";
    });
  }

  /* ---------- Challenge builder ---------- */
  const blankQuestion = (type) => ({
    id: newId(), type, prompt: "", points: type === "code" ? 20 : 10, seconds: SECONDS[type],
    ...(type === "mcq" ? { options: ["", ""], correct: 0 } : {}),
    ...(type === "code" ? { mode: "web", starter: emptyFiles(), tests: [{ name: "", code: "" }] } : {}),
    ...(type === "written" ? { sample: "" } : {}),
  });

  function questionEditor(q, i, n) {
    let body = "";
    if (q.type === "mcq") {
      body = `<div class="tq-opts">${q.options.map((o, j) => `
        <div class="tq-opt"><input type="radio" name="correct-${q.id}" data-correct="${j}"${q.correct === j ? " checked" : ""} aria-label="Option ${j + 1} is correct" title="Correct answer">
          <span class="tq-shape" style="background:${COLORS[j]}">${SHAPES[j]}</span>
          <input class="pj-title" data-opt="${j}" value="${esc(o)}" placeholder="Option ${j + 1}" aria-label="Option ${j + 1}">
          ${q.options.length > 2 ? `<button type="button" class="btn sm ghost" data-act="del-opt" data-j="${j}" aria-label="Remove option ${j + 1}">✕</button>` : ""}</div>`).join("")}</div>
        <div class="tq-row">${q.options.length < 6 ? '<button type="button" class="btn sm" data-act="add-opt">+ Option</button>' : ""}<span class="muted-note">Tick the correct answer.</span></div>`;
    } else if (q.type === "code") {
      const files = q.mode === "web" ? [["html", "index.html"], ["css", "style.css"], ["js", "script.js"]] : [["js", "script.js"]];
      body = `<div class="tq-row"><label class="tq-small">Language <select class="pj-select" data-f="mode"><option value="web"${q.mode === "web" ? " selected" : ""}>Web (HTML, CSS, JS)</option><option value="js"${q.mode === "js" ? " selected" : ""}>JavaScript</option></select></label></div>
        <details class="tq-starter"${files.some(([k]) => q.starter[k]) ? " open" : ""}><summary>Starter code (optional)</summary>
          ${files.map(([k, name]) => `<label class="tq-label">${name}<textarea class="tq-code" data-starter="${k}" rows="3" spellcheck="false">${esc(q.starter[k] || "")}</textarea></label>`).join("")}
        </details>
        <div class="tq-label">Tests <small class="muted-note">Each is JavaScript that runs after the student's code and returns true to pass. You can use <code>document</code>, <code>logs</code> (console output) and <code>await sleep(ms)</code>.</small></div>
        ${q.tests.map((t, j) => `<div class="tq-test">
          <input class="pj-title" data-test-name="${j}" value="${esc(t.name)}" placeholder="What it checks, e.g. has a heading" aria-label="Test ${j + 1} name">
          <textarea class="tq-code" data-test-code="${j}" rows="2" spellcheck="false" placeholder="return document.querySelector('h1') !== null;" aria-label="Test ${j + 1} code">${esc(t.code)}</textarea>
          ${q.tests.length > 1 ? `<button type="button" class="btn sm ghost" data-act="del-test" data-j="${j}" aria-label="Remove test ${j + 1}">✕</button>` : ""}</div>`).join("")}
        <div class="tq-row"><button type="button" class="btn sm" data-act="add-test">+ Test</button><button type="button" class="btn sm ghost" data-act="try-tests">▶ Check tests against the starter code</button><span class="muted-note" data-tests-result></span></div>`;
    } else {
      body = `<label class="tq-label">Model answer <small class="muted-note">Only you see this, when grading.</small><textarea data-f="sample" rows="2">${esc(q.sample || "")}</textarea></label>`;
    }
    return `<section class="tq-card" data-qi="${i}">
      <div class="tq-head"><span class="tag">${i + 1} · ${TYPES[q.type]}</span><span class="sp"></span>
        <label class="tq-small">Points <input type="number" min="0" max="1000" data-f="points" value="${q.points}"></label>
        <label class="tq-small" title="Time to answer in live games">⏱ <input type="number" min="5" max="3600" data-f="seconds" value="${q.seconds}"> s</label>
        <button type="button" class="btn sm ghost" data-act="up"${i === 0 ? " disabled" : ""} aria-label="Move up">↑</button>
        <button type="button" class="btn sm ghost" data-act="down"${i === n - 1 ? " disabled" : ""} aria-label="Move down">↓</button>
        <button type="button" class="btn sm ghost" data-act="del" style="color:var(--bad)">Delete</button></div>
      <label class="tq-label">Question<textarea data-f="prompt" rows="2" placeholder="${q.type === "code" ? "Describe what to build…" : "Ask your question…"}">${esc(q.prompt)}</textarea></label>
      ${body}
    </section>`;
  }

  async function builder(id) {
    App.renderSidebar();
    if (!await guard(true)) return;
    let ch = { title: "", description: "", questions: [] };
    if (id !== "new") {
      try { ch = await CR().getChallenge(id); } catch (e) { return failed(e, "this challenge"); }
      if (!ch) { main().innerHTML = App.centerNote("🔒", "Challenge not found", "It may have been deleted.", '<a class="btn" href="#/teach">Teach</a>'); return; }
    }
    let dirty = false;
    main().innerHTML = `
      <div class="container">
        <div class="crumbs"><a href="#/teach">Teach</a> / <span>${id === "new" ? "New challenge" : esc(ch.title)}</span></div>
        <h1 class="lesson-title">🧩 ${id === "new" ? "New challenge" : "Edit challenge"}</h1>
        <input class="pj-title tc-big" id="ch-title" maxlength="100" placeholder="Challenge title, e.g. HTML basics quiz" value="${esc(ch.title)}" aria-label="Challenge title">
        <textarea class="tc-desc" id="ch-desc" rows="2" placeholder="Instructions for students (optional)" aria-label="Instructions">${esc(ch.description || "")}</textarea>
        <div id="questions"></div>
        <div class="tq-add"><span class="muted-note">Add a question:</span>
          <button type="button" class="btn sm" data-add="mcq">☑ Multiple choice</button>
          <button type="button" class="btn sm" data-add="code">⌨ Code</button>
          <button type="button" class="btn sm" data-add="written">✍ Written</button></div>
        <div class="tc-savebar"><span class="muted-note" id="ch-total"></span><span class="sp"></span>
          ${id !== "new" ? '<button class="btn sm ghost" id="ch-delete" style="color:var(--bad)">Delete challenge</button>' : ""}
          <button class="btn primary" id="ch-save">💾 Save challenge</button></div>
      </div>`;
    const box = $("#questions");
    const total = () => { $("#ch-total").textContent = ch.questions.length + " question" + (ch.questions.length === 1 ? "" : "s") + " · " + ch.questions.reduce((n, q) => n + (+q.points || 0), 0) + " points"; };
    const render = () => { box.innerHTML = ch.questions.map((q, i) => questionEditor(q, i, ch.questions.length)).join("") || '<div class="empty-card"><p>No questions yet. Add one below.</p></div>'; total(); };
    render();
    main().querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
      ch.questions.push(blankQuestion(b.dataset.add));
      dirty = true;
      render();
      const cards = box.querySelectorAll(".tq-card");
      cards[cards.length - 1].scrollIntoView({ block: "center", behavior: "smooth" });
      cards[cards.length - 1].querySelector("[data-f=prompt]").focus({ preventScroll: true });
    }));
    $("#ch-title").addEventListener("input", (e) => { ch.title = e.target.value; dirty = true; });
    $("#ch-desc").addEventListener("input", (e) => { ch.description = e.target.value; dirty = true; });
    box.addEventListener("input", (e) => {
      const card = e.target.closest(".tq-card");
      if (!card) return;
      const q = ch.questions[+card.dataset.qi], t = e.target, d = t.dataset;
      dirty = true;
      if (d.f === "points" || d.f === "seconds") q[d.f] = Math.max(0, +t.value || 0);
      else if (d.f) q[d.f] = t.value;
      else if (d.opt) q.options[+d.opt] = t.value;
      else if (d.correct) q.correct = +d.correct;
      else if (d.starter) q.starter[d.starter] = t.value;
      else if (d.testName) q.tests[+d.testName].name = t.value;
      else if (d.testCode) q.tests[+d.testCode].code = t.value;
      if (d.f === "points") total();
      if (d.f === "mode") render();
    });
    box.addEventListener("change", (e) => { if (e.target.dataset.correct) { ch.questions[+e.target.closest(".tq-card").dataset.qi].correct = +e.target.dataset.correct; dirty = true; } });
    box.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      const i = +b.closest(".tq-card").dataset.qi, q = ch.questions[i], act = b.dataset.act, j = +b.dataset.j;
      dirty = true;
      if (act === "up" || act === "down") { const k = act === "up" ? i - 1 : i + 1; [ch.questions[i], ch.questions[k]] = [ch.questions[k], ch.questions[i]]; }
      else if (act === "del") { if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "Delete?"; return; } ch.questions.splice(i, 1); }
      else if (act === "add-opt") q.options.push("");
      else if (act === "del-opt") { q.options.splice(j, 1); if (q.correct >= q.options.length) q.correct = 0; else if (q.correct > j) q.correct--; }
      else if (act === "add-test") q.tests.push({ name: "", code: "" });
      else if (act === "del-test") q.tests.splice(j, 1);
      else if (act === "try-tests") {
        const out = b.parentElement.querySelector("[data-tests-result]");
        out.textContent = "Running…";
        const r = await runTests({ mode: q.mode, tests: q.tests.filter((t) => t.code.trim()) }, q.starter);
        out.textContent = r.total ? `Starter code passes ${r.passed} of ${r.total} tests` + (r.passed === r.total ? " (students would get full points without changing anything)" : "") : "Add test code first";
        return;
      }
      render();
    });
    const check = () => {
      if (!ch.title.trim()) return "Give the challenge a title";
      if (!ch.questions.length) return "Add at least one question";
      for (const [i, q] of ch.questions.entries()) {
        const n = "Question " + (i + 1) + ": ";
        if (!q.prompt.trim()) return n + "write the question";
        if (q.type === "mcq" && q.options.filter((o) => o.trim()).length < 2) return n + "add at least two options";
        if (q.type === "mcq" && !(q.options[q.correct] || "").trim()) return n + "tick a correct answer that isn't empty";
        if (q.type === "code" && !q.tests.some((t) => t.code.trim())) return n + "add at least one test";
      }
      return null;
    };
    $("#ch-save").addEventListener("click", async (e) => {
      const err = check();
      if (err) return U.toast(err, "bad");
      e.target.disabled = true;
      try {
        // Empty options and tests are dropped (the correct answer index follows its option)
        const questions = ch.questions.map((q) => {
          if (q.type === "mcq") { const keepIdx = q.options.map((o, k) => (o.trim() ? k : -1)).filter((k) => k >= 0); return Object.assign({}, q, { options: keepIdx.map((k) => q.options[k].trim()), correct: keepIdx.indexOf(q.correct) }); }
          if (q.type === "code") return Object.assign({}, q, { tests: q.tests.filter((t) => t.code.trim()).map((t, k) => ({ name: t.name.trim() || "Test " + (k + 1), code: t.code })) });
          return q;
        });
        const saved = await CR().saveChallenge(id === "new" ? null : id, { title: ch.title.trim(), description: ch.description.trim(), questions });
        dirty = false;
        U.toast("Challenge saved", "ok");
        if (id === "new") location.hash = "#/teach/challenge/" + saved; else ch.questions = questions;
      } catch (err2) { console.warn(err2); U.toast("Couldn't save the challenge", "bad"); }
      e.target.disabled = false;
    });
    if ($("#ch-delete")) App.confirmClick($("#ch-delete"), "Click again to delete", async () => { await CR().deleteChallenge(id); U.toast("Challenge deleted"); location.hash = "#/teach"; });
    const warn = (e) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    keep(() => window.removeEventListener("beforeunload", warn));
  }

  /* ---------- Teacher: results, grading, leaderboard (leaderboard mode) ---------- */
  async function results(aid) {
    App.renderSidebar();
    if (!await guard(true)) return;
    let a, key;
    try { [a, key] = await Promise.all([CR().getAssignment(aid), CR().getKey(aid)]); } catch (e) { return failed(e, "this assignment"); }
    if (!a || !key) { main().innerHTML = App.centerNote("🔒", "Assignment not found", "It may have been deleted.", '<a class="btn" href="#/teach">Teach</a>'); return; }
    if (a.mode === "live") return liveHost(a, key);
    main().innerHTML = `
      <div class="container">
        <div class="crumbs"><a href="#/teach">Teach</a> / <a href="#/teach/class/${a.classId}">${esc(a.className)}</a> / <span>${esc(a.title)}</span></div>
        <h1 class="lesson-title">🏆 ${esc(a.title)}</h1>
        <p class="lesson-sub">Leaderboard · ${a.questions.length} questions · ${maxPoints(a)} points · Due: ${dateTime(a.dueAt)}</p>
        <div class="filters">
          <label class="pj-public"><input type="checkbox" id="reveal"${a.reveal ? " checked" : ""}> Show correct answers to students who submitted</label>
          <span class="sp" style="flex:1"></span>
          <button class="btn sm ghost" id="regrade" title="Grade every submission again (for example after editing the due date)">↻ Regrade all</button>
          <button class="btn sm ghost" id="del-assign" style="color:var(--bad)">Delete assignment</button>
        </div>
        <div class="tc-grid">
          <section><div class="section-title"><h2>Students</h2><p id="grading-note" class="muted-note">Submissions are graded automatically while this page is open.</p></div><div id="subs"></div></section>
          <section><div class="section-title"><h2>Leaderboard</h2></div><div id="board"></div></section>
        </div>
      </div>`;
    document.title = a.title + " · Codeflow Academy";
    let subs = [], open = null;
    const grading = new Set();
    // Grade submitted work that hasn't been graded yet, one at a time
    let queue = Promise.resolve();
    const autoGrade = (sub, force) => {
      if (!sub.submitted || grading.has(sub.id) || (sub.grade && !force)) return;
      grading.add(sub.id);
      queue = queue.then(async () => {
        $("#grading-note").textContent = "Grading " + sub.name + "…";
        const points = {}, tests = {};
        for (const [i, q] of a.questions.entries()) {
          const r = q.type === "written" ? { points: sub.grade && sub.grade.points ? sub.grade.points[q.id] : null }
            : await scoreAnswer(q, (sub.answers || [])[i], key);
          points[q.id] = r.points == null ? null : r.points;
          if (r.tests) tests[q.id] = r.tests;
        }
        try { await saveGrade(a, sub, points, { tests }); } catch (e) { console.warn("[classroom] grading failed", e); }
        grading.delete(sub.id);
        $("#grading-note").textContent = "Submissions are graded automatically while this page is open.";
      });
    };
    const statusOf = (s) => !s ? '<span class="tag">Not started</span>' : !s.submitted ? '<span class="tag">In progress</span>'
      : !s.grade ? '<span class="tag">Grading…</span>' : s.grade.pending ? '<span class="tag" style="color:var(--warn)">✍ Needs grading</span>' : '<span class="tag ok">✓ Graded</span>';
    // Don't redraw under the teacher's cursor while they type points; catch up when they leave the box
    let stale = false;
    const renderSubs = () => {
      const typing = document.activeElement && document.activeElement.matches("#subs input");
      if (typing) { stale = true; return; }
      stale = false;
      const byEmail = Object.fromEntries(subs.map((s) => [s.email, s]));
      const emails = [...new Set((a.studentEmails || []).concat(subs.map((s) => s.email)))];
      $("#subs").innerHTML = emails.length ? `<table class="list-table"><thead><tr><th>Student</th><th>Status</th><th>Score</th><th>Time</th></tr></thead><tbody>
        ${emails.map((em) => {
          const s = byEmail[em];
          return `<tr class="${s ? "tc-clickable" : ""}" ${s ? `data-sub="${s.id}"` : ""}><td><strong>${esc(s ? s.name : em)}</strong><br><small class="muted-note">${esc(em)}</small></td><td>${statusOf(s)}</td>
            <td>${s && s.grade ? Math.round(s.grade.total * 10) / 10 + " / " + s.grade.max : "–"}</td><td>${s && s.submitted ? duration(s.submittedAt - s.startedAt) : "–"}</td></tr>
            ${s && open === s.id ? `<tr class="tc-review-row"><td colspan="4">${reviewHtml(a, key, s)}</td></tr>` : ""}`;
        }).join("")}</tbody></table>` : '<div class="empty-card"><p>This class has no students yet.</p></div>';
    };
    keep(CR().watchSubmissions(aid, (list) => { subs = list; renderSubs(); subs.forEach((s) => autoGrade(s)); }));
    $("#subs").addEventListener("focusout", () => setTimeout(() => { if (stale) renderSubs(); }, 0));
    keep(CR().watchBoard(aid, (rows) => { $("#board").innerHTML = boardHtml(rows, null, { empty: "Scores appear here as students submit." }); }));
    $("#subs").addEventListener("click", (e) => {
      if (e.target.closest(".tc-review")) return;
      const row = e.target.closest("[data-sub]");
      if (!row) return;
      open = open === row.dataset.sub ? null : row.dataset.sub;
      renderSubs();
    });
    // Written answers: the teacher's points, saved with the rest of the grade
    $("#subs").addEventListener("submit", async (e) => {
      e.preventDefault();
      const s = subs.find((x) => x.id === e.target.dataset.grade);
      const points = Object.assign({}, s.grade ? s.grade.points : {});
      e.target.querySelectorAll("[data-manual]").forEach((inp) => {
        const q = a.questions.find((x) => x.id === inp.dataset.manual);
        points[q.id] = inp.value === "" ? null : Math.min(+q.points, Math.max(0, +inp.value));
      });
      try { await saveGrade(a, s, points); U.toast("Points saved", "ok"); } catch (err) { console.warn(err); U.toast("Couldn't save the points", "bad"); }
    });
    $("#reveal").addEventListener("change", (e) => CR().updateAssignment(aid, { reveal: e.target.checked }).catch(() => U.toast("Couldn't change that", "bad")));
    $("#regrade").addEventListener("click", () => { subs.forEach((s) => autoGrade(s, true)); U.toast("Regrading " + subs.filter((s) => s.submitted).length + " submissions"); });
    App.confirmClick($("#del-assign"), "Click again: deletes all submissions too", async () => {
      await CR().deleteAssignment(aid); U.toast("Assignment deleted"); location.hash = "#/teach/class/" + a.classId;
    });
  }

  // One student's answers with points; written answers get a points box
  function reviewHtml(a, key, s, scale = 1) {
    const points = (s.grade && s.grade.points) || {}, tests = (s.grade && s.grade.tests) || {};
    return `<form class="tc-review" data-grade="${s.id}">${a.questions.map((q, i) => {
      const ans = a.mode === "live" ? ((s.live || {})[i] || {}).value : (s.answers || [])[i];
      const k = key.answers[q.id] || {}, max = q.points * scale;
      let shown = "";
      if (q.type === "mcq") {
        const choice = ans == null ? null : a.mode === "live" ? ans : ans.choice;
        shown = `<ul class="tc-options">${q.options.map((o, j) => `<li class="${j === k.correct ? "correct" : ""} ${j === choice ? "picked" : ""}">${j === choice ? "➜ " : ""}${esc(o)}${j === k.correct ? " ✓" : ""}</li>`).join("")}</ul>`;
      } else if (q.type === "code") {
        const files = ans == null ? null : a.mode === "live" ? ans : ans.code;
        shown = files ? ["html", "css", "js"].filter((f) => (files[f] || "").trim()).map((f) => `<div class="tc-file">${f}</div><pre class="tc-code">${esc(files[f])}</pre>`).join("") || "<em>Empty</em>" : "<em>No answer</em>";
        if (tests[q.id]) shown += `<p class="muted-note">Tests passed: <b>${tests[q.id]}</b></p>`;
      } else {
        const text = ans == null ? "" : a.mode === "live" ? ans : ans.text;
        shown = text ? `<blockquote class="tc-written">${esc(text)}</blockquote>` : "<em>No answer</em>";
        if (k.sample) shown += `<p class="muted-note">Model answer: ${esc(k.sample)}</p>`;
      }
      const pts = points[q.id];
      return `<div class="tc-q"><div class="tc-qhead"><b>${i + 1}. ${esc(q.prompt)}</b><span class="sp"></span>
        ${q.type === "written" ? `<label class="tq-small">Points <input type="number" min="0" max="${max}" step="0.5" data-manual="${q.id}" value="${pts == null ? "" : pts}" placeholder="–"> / ${max}</label>`
          : `<span class="tag ${pts === max ? "ok" : ""}">${pts == null ? "–" : pts} / ${max}</span>`}</div>${shown}</div>`;
    }).join("")}
    ${a.questions.some((q) => q.type === "written") ? '<div><button class="btn sm primary">Save points</button></div>' : ""}</form>`;
  }

  /* ---------- Teacher: hosting a live game ---------- */
  function liveHost(a, key) {
    let subs = [], board = [], timer = null, revealing = false;
    const SCALE = 100;
    document.title = a.title + " (live) · Codeflow Academy";
    const q = () => a.questions[a.live.index];
    const answeredCount = () => subs.filter((s) => (s.live || {})[a.live.index]).length;
    const view = () => {
      // Don't redraw under the teacher's cursor while they type points for written answers
      if (document.activeElement && document.activeElement.matches("#live-review input")) return;
      clearInterval(timer);
      const L = a.live, top = `<div class="crumbs"><a href="#/teach">Teach</a> / <a href="#/teach/class/${a.classId}">${esc(a.className)}</a> / <span>${esc(a.title)}</span></div>`;
      let html = "";
      if (L.state === "lobby") {
        html = `<div class="tl-stage"><div class="tl-kicker">⚡ Live game</div><h1>${esc(a.title)}</h1>
          <p class="lesson-sub">Students open <b>🏫 Classes</b> and join <b>${esc(a.title)}</b>.</p>
          <div class="tl-count"><b>${subs.length}</b> joined</div>
          <div class="tl-chips">${subs.map((s) => `<span class="tl-chip">${esc(s.name)}</span>`).join("") || '<span class="muted-note">Waiting for students…</span>'}</div>
          <button class="btn primary tl-go" data-go="start"${a.questions.length ? "" : " disabled"}>Start game ▶</button></div>`;
      } else if (L.state === "question" || L.state === "reveal") {
        const Q = q(), reveal = L.state === "reveal";
        const counts = Q.type === "mcq" ? Q.options.map((o, j) => subs.filter((s) => ((s.live || {})[L.index] || {}).value === j).length) : [];
        html = `<div class="tl-stage">
          <div class="tl-top"><span class="tag">Question ${L.index + 1} / ${a.questions.length} · ${TYPES[Q.type]}</span><span class="sp"></span>
            ${reveal ? "" : `<span class="tl-timer" id="tl-timer"></span>`}<span class="tl-answered"><b>${answeredCount()}</b> / ${subs.length} answered</span></div>
          <h1 class="tl-prompt">${esc(Q.prompt)}</h1>
          ${Q.type === "mcq" ? `<div class="tl-options">${Q.options.map((o, j) => `<div class="tl-option ${reveal ? (j === key.answers[Q.id].correct ? "right" : "wrong") : ""}" style="--c:${COLORS[j]}">
            <span class="tl-shape">${SHAPES[j]}</span><span>${esc(o)}</span>${reveal ? `<b class="tl-n">${counts[j]}</b>` : ""}</div>`).join("")}</div>`
            : `<p class="muted-note">${Q.type === "code" ? "Students are writing code. Their tests run when you reveal." : "Students are writing an answer. Give points afterwards in the results below."}</p>`}
          ${reveal ? `<div class="section-title"><h2>Leaderboard</h2></div>${boardHtml(board, null, { live: true, limit: 10 })}` : ""}
          <div class="tl-actions">${reveal
            ? (L.index + 1 < a.questions.length ? '<button class="btn primary tl-go" data-go="next">Next question ▶</button>' : '<button class="btn primary tl-go" data-go="end">Finish game 🏁</button>')
            : '<button class="btn primary tl-go" data-go="reveal">Reveal answer</button>'}</div></div>`;
      } else {
        const podium = ranked(board).slice(0, 3);
        html = `<div class="tl-stage"><div class="tl-kicker">🏁 Game over</div><h1>${esc(a.title)}</h1>
          <div class="tl-podium">${[1, 0, 2].map((p) => podium[p] ? `<div class="tl-place p${p + 1}"><span>${["🥇", "🥈", "🥉"][p]}</span><b>${esc(podium[p].name)}</b><small>${Math.round(podium[p].score)}</small><i></i></div>` : "").join("")}</div>
          ${boardHtml(board, null, { live: true })}</div>
          <div class="section-title"><h2>Review answers</h2><p>Give points for written answers here; the leaderboard updates.</p></div>
          <div id="live-review">${subs.map((s) => `<details class="tc-live-sub"><summary><b>${esc(s.name)}</b> <span class="muted-note">${esc(s.email)}</span></summary>${reviewHtml(a, key, s, SCALE)}</details>`).join("")}</div>`;
      }
      main().innerHTML = `<div class="container wide">${top}${html}</div>`;
      if (L.state === "question") {
        const limit = q().seconds * 1000;
        const tick = () => {
          const left = Math.max(0, limit - (Date.now() - L.startedAt));
          const t = $("#tl-timer");
          if (t) t.textContent = Math.ceil(left / 1000) + "s";
          if (!left || (subs.length && answeredCount() >= subs.length)) reveal();
        };
        tick();
        timer = setInterval(tick, 250);
      }
    };
    keep(() => clearInterval(timer));
    // Score the current question for everyone (faster correct answers earn more), then show the answer
    const reveal = async () => {
      if (revealing || a.live.state !== "question") return;
      revealing = true;
      clearInterval(timer);
      const i = a.live.index, Q = a.questions[i], limit = Q.seconds * 1000;
      for (const s of subs) {
        const ans = (s.live || {})[i];
        const late = !ans || ans.at - a.live.startedAt > limit + 2000;
        const speed = ans ? 1 - Math.min(1, Math.max(0, (ans.at - a.live.startedAt) / limit)) / 2 : 0;
        const value = ans && ans.value;
        const r = late ? { points: Q.type === "written" ? null : 0 }
          : await scoreAnswer(Q, Q.type === "mcq" ? { choice: value } : Q.type === "code" ? { code: value } : { text: value }, key, SCALE, speed);
        const points = Object.assign({}, s.grade ? s.grade.points : {}, { [Q.id]: r.points });
        const tests = Object.assign({}, s.grade ? s.grade.tests : {}, r.tests ? { [Q.id]: r.tests } : {});
        try { await saveGrade(a, s, points, { tests }, SCALE); } catch (e) { console.warn("[classroom] live scoring failed", e); }
      }
      await CR().setLive(a.id, { state: "reveal", correct: Q.type === "mcq" ? key.answers[Q.id].correct : null });
      revealing = false;
    };
    onMain("click", (e) => {
      const b = e.target.closest("[data-go]");
      if (!b) return;
      b.disabled = true;
      const act = b.dataset.go;
      if (act === "start") CR().setLive(a.id, { state: "question", index: 0, startedAt: "now", correct: null });
      else if (act === "next") CR().setLive(a.id, { state: "question", index: a.live.index + 1, startedAt: "now", correct: null });
      else if (act === "reveal") reveal();
      else if (act === "end") CR().setLive(a.id, { state: "ended" });
    });
    onMain("submit", async (e) => {
      if (!e.target.dataset.grade) return;
      e.preventDefault();
      const s = subs.find((x) => x.id === e.target.dataset.grade);
      const points = Object.assign({}, s.grade ? s.grade.points : {});
      e.target.querySelectorAll("[data-manual]").forEach((inp) => {
        const Q = a.questions.find((x) => x.id === inp.dataset.manual);
        points[Q.id] = inp.value === "" ? null : Math.min(Q.points * SCALE, Math.max(0, +inp.value));
      });
      try { await saveGrade(a, s, points, {}, SCALE); U.toast("Points saved", "ok"); } catch (err) { console.warn(err); U.toast("Couldn't save the points", "bad"); }
    });
    // Re-render on state changes only; answer counts update in place
    let shown = "";
    const refresh = () => {
      const sig = a.live.state + ":" + a.live.index + ":" + (a.live.state === "lobby" || a.live.state === "ended" ? subs.length + ":" + board.length : "");
      if (sig !== shown || a.live.state === "reveal" || a.live.state === "ended") { shown = sig; view(); return; }
      const n = $(".tl-answered b");
      if (n) n.textContent = answeredCount();
      const c = $(".tl-count b");
      if (c) c.textContent = subs.length;
    };
    keep(CR().watchAssignment(a.id, (x) => { if (x) { a = x; refresh(); } }));
    keep(CR().watchSubmissions(a.id, (list) => { subs = list; refresh(); }));
    keep(CR().watchBoard(a.id, (rows) => { board = rows; if (a.live.state === "reveal" || a.live.state === "ended") view(); }));
    view();
  }

  /* ---------- Students: my classes ---------- */
  async function classesPage() {
    App.renderSidebar();
    if (!await guard(false)) return;
    const C = window.Cloud;
    let classes, assignments, subs;
    try {
      [classes, assignments] = await Promise.all([CR().myClasses(), CR().myAssignments()]);
      subs = Object.fromEntries(await Promise.all(assignments.map(async (a) => [a.id, await CR().getSubmission(a.id).catch(() => null)])));
    } catch (e) { return failed(e, "your classes"); }
    const status = (a) => {
      const s = subs[a.id];
      if (a.mode === "live") return a.live.state === "ended" ? '<span class="tag">Finished</span>' : a.live.state === "lobby" ? '<span class="tag ok">Open: join now</span>' : '<span class="tag ok">● Live now</span>';
      if (s && s.submitted) return s.grade ? `<span class="tag ok">✓ ${Math.round(s.grade.total * 10) / 10} / ${s.grade.max}</span>` : '<span class="tag ok">✓ Submitted</span>';
      if (a.dueAt && Date.now() > a.dueAt) return '<span class="tag">Closed</span>';
      return s ? '<span class="tag">In progress</span>' : '<span class="tag">To do</span>';
    };
    main().innerHTML = `
      <div class="container">
        <h1 class="lesson-title">🏫 My classes</h1>
        <p class="lesson-sub">Challenges your teachers assigned to you.${C.teacher ? ' You\'re a teacher too: manage your own classes in <a href="#/teach">🧑‍🏫 Teach</a>.' : ""}</p>
        ${classes.length ? classes.map((c) => {
          const mine = assignments.filter((a) => a.classId === c.id).sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
          return `<section class="tc-class"><div class="section-title"><h2>${esc(c.name)}</h2><p>Teacher: ${esc(c.teacherName || "–")}</p></div>
            ${mine.length ? `<table class="list-table"><thead><tr><th>Challenge</th><th>Mode</th><th>Due</th><th>Status</th></tr></thead><tbody>
              ${mine.map((a) => `<tr><td><a href="#/assignment/${a.id}"><strong>${esc(a.title)}</strong></a></td><td>${a.mode === "live" ? "⚡ Live" : "🏆 Leaderboard"}</td>
                <td>${a.mode === "live" ? "–" : dateTime(a.dueAt)}</td><td>${status(a)}</td></tr>`).join("")}</tbody></table>`
              : '<div class="empty-card"><p>Nothing assigned yet.</p></div>'}</section>`;
        }).join("") : `<div class="empty-card"><p>You're not in any class yet. Ask your teacher to add <b>${esc(C.user.email)}</b> to their class.</p></div>`}
      </div>`;
  }

  /* ---------- Students: taking a challenge (leaderboard mode) ---------- */
  async function assignmentPage(aid) {
    App.renderSidebar();
    if (!await guard(false)) return;
    let a, sub;
    try { [a, sub] = await Promise.all([CR().getAssignment(aid), CR().getSubmission(aid)]); } catch (e) { return failed(e, "this challenge"); }
    if (!a) { main().innerHTML = App.centerNote("🔒", "Challenge not found", "It may have been deleted, or you're not in this class.", '<a class="btn" href="#/classes">My classes</a>'); return; }
    if (a.teacherId === window.Cloud.user.uid) { location.hash = "#/teach/assignment/" + aid; return; }
    document.title = a.title + " · Codeflow Academy";
    if (a.mode === "live") return livePlayer(a, sub);
    const me = window.Cloud.user.uid;
    const closed = () => a.dueAt && Date.now() > a.dueAt;
    const header = `<div class="crumbs"><a href="#/classes">My classes</a> / <span>${esc(a.className)}</span></div>
      <h1 class="lesson-title">🏆 ${esc(a.title)}</h1>
      <p class="lesson-sub">${a.questions.length} questions · ${maxPoints(a)} points · Due: ${dateTime(a.dueAt)}</p>
      ${a.description ? `<div class="prose">${U.md(a.description)}</div>` : ""}`;
    const boardBox = '<div class="section-title"><h2>Leaderboard</h2><p>Ranked by score, then by time taken. Updates when your teacher\'s grading runs.</p></div><div id="board"></div>';
    const wire = () => keep(CR().watchBoard(aid, (rows) => { const b = $("#board"); if (b) b.innerHTML = boardHtml(rows, me, { empty: "No scores yet. Be the first!" }); }));

    if (!sub) {
      main().innerHTML = `<div class="container">${header}
        <div class="tc-start">${closed() ? "<p><b>This challenge is closed.</b> The due date has passed.</p>"
          : `<p>Your time starts when you press <b>Start</b> and stops when you submit. Score comes first on the leaderboard; time breaks ties.</p><button class="btn primary" id="start">Start ▶</button>`}</div>${boardBox}</div>`;
      wire();
      if ($("#start")) $("#start").addEventListener("click", async (e) => {
        e.target.disabled = true;
        try { await CR().startSubmission(aid, a.questions.length); assignmentPage(aid); } catch (err) { console.warn(err); e.target.disabled = false; U.toast("Couldn't start", "bad"); }
      });
      return;
    }
    if (sub.submitted) return submittedView(a, sub, header, boardBox, wire);

    const answers = a.questions.map((q, i) => (sub.answers || [])[i] || null);
    main().innerHTML = `<div class="container">${header}<div id="qs"></div>
      <div class="tc-savebar"><span class="muted-note" id="save-note">Your answers save automatically.</span><span class="sp"></span>
        <button class="btn primary" id="submit"${closed() ? " disabled" : ""}>${closed() ? "Closed" : "Submit answers"}</button></div>${boardBox}</div>`;
    wire();
    const qs = $("#qs");
    let timer = null;
    const save = () => {
      $("#save-note").textContent = "Saving…";
      clearTimeout(timer);
      timer = setTimeout(() => CR().saveAnswers(aid, answers).then(() => { $("#save-note").textContent = "Saved"; }, () => { $("#save-note").textContent = "Couldn't save. Check your connection."; }), 800);
    };
    a.questions.forEach((q, i) => {
      const card = U.el(`<section class="tq-card tq-take"><div class="tq-head"><span class="tag">${i + 1} · ${TYPES[q.type]}</span><span class="sp"></span><span class="tag">${q.points} pts</span></div><div class="prose">${U.md(q.prompt)}</div></section>`);
      if (q.type === "mcq") {
        card.appendChild(U.el(`<div class="tq-choices">${q.options.map((o, j) => `<label class="tq-choice" style="--c:${COLORS[j]}"><input type="radio" name="q${i}" value="${j}"${answers[i] && answers[i].choice === j ? " checked" : ""}><span class="tq-shape" style="background:${COLORS[j]}">${SHAPES[j]}</span><span>${esc(o)}</span></label>`).join("")}</div>`));
        card.addEventListener("change", (e) => { answers[i] = { choice: +e.target.value }; save(); });
      } else if (q.type === "written") {
        const ta = U.el(`<textarea class="tc-desc" rows="4" placeholder="Your answer">${esc(answers[i] ? answers[i].text : "")}</textarea>`);
        ta.addEventListener("input", () => { answers[i] = { text: ta.value }; save(); });
        card.appendChild(ta);
      } else {
        const files = Object.assign(emptyFiles(), q.starter, answers[i] ? answers[i].code : {});
        const out = U.el('<div class="tq-row"><button type="button" class="btn sm">✓ Run tests</button><span class="muted-note"></span></div>');
        const pg = new Playground(Object.assign({ mode: q.mode, title: "Your code", height: 300, tests: q.tests, live: true, copyable: false, tutor: false,
          onTests: (results) => { out.lastChild.innerHTML = results.map((r) => (r.pass ? "✓ " : "✗ ") + esc(r.name)).join(" · ") + ` (${results.filter((r) => r.pass).length}/${results.length})`; } }, files));
        const keepCode = () => { answers[i] = { code: Object.assign({}, pg.collect()) }; save(); };
        pg.el.addEventListener("keyup", keepCode);
        out.firstChild.addEventListener("click", () => pg.run(true));
        card.appendChild(pg.el);
        card.appendChild(out);
      }
      qs.appendChild(card);
    });
    App.confirmClick($("#submit"), "Click again to submit (you can't change answers after)", async () => {
      clearTimeout(timer);
      await CR().submit(aid, answers);
      U.toast("Submitted!", "ok");
      assignmentPage(aid);
    });
  }

  async function submittedView(a, sub, header, boardBox, wire) {
    const key = a.reveal ? await CR().getKey(a.id).catch(() => null) : null;
    const points = (sub.grade && sub.grade.points) || {};
    main().innerHTML = `<div class="container">${header}
      <div class="tc-start"><p><b>✓ Submitted</b> ${dateTime(sub.submittedAt)} · time taken ${duration(sub.submittedAt - sub.startedAt)}</p>
        <p>${sub.grade ? `Score: <b>${Math.round(sub.grade.total * 10) / 10} / ${sub.grade.max}</b>${sub.grade.pending ? " (written answers still being graded)" : ""}` : "Waiting for your teacher's grading."}</p></div>
      ${a.questions.map((q, i) => {
        const ans = (sub.answers || [])[i], k = key ? key.answers[q.id] || {} : null;
        let shown = "";
        if (q.type === "mcq") shown = `<ul class="tc-options">${q.options.map((o, j) => `<li class="${k && j === k.correct ? "correct" : ""} ${ans && ans.choice === j ? "picked" : ""}">${ans && ans.choice === j ? "➜ " : ""}${esc(o)}${k && j === k.correct ? " ✓" : ""}</li>`).join("")}</ul>`;
        else if (q.type === "written") shown = ans && ans.text ? `<blockquote class="tc-written">${esc(ans.text)}</blockquote>` : "<em>No answer</em>";
        else shown = ans && ans.code ? ["html", "css", "js"].filter((f) => (ans.code[f] || "").trim()).map((f) => `<div class="tc-file">${f}</div><pre class="tc-code">${esc(ans.code[f])}</pre>`).join("") : "<em>No answer</em>";
        return `<section class="tq-card"><div class="tq-head"><b>${i + 1}. ${esc(q.prompt)}</b><span class="sp"></span><span class="tag">${points[q.id] == null ? "–" : points[q.id]} / ${q.points}</span></div>${shown}</section>`;
      }).join("")}
      ${boardBox}</div>`;
    wire();
  }

  /* ---------- Students: playing a live game ---------- */
  function livePlayer(a, sub) {
    let board = [], shown = "", timer = null;
    const me = window.Cloud.user.uid;
    const view = () => {
      clearInterval(timer);
      const L = a.live, top = `<div class="crumbs"><a href="#/classes">My classes</a> / <span>${esc(a.className)}</span></div>`;
      let html;
      if (!sub) {
        html = L.state === "ended" ? `<div class="tl-stage"><h1>${esc(a.title)}</h1><p class="lesson-sub">This game has finished.</p>${boardHtml(board, me, { live: true })}</div>`
          : `<div class="tl-stage"><div class="tl-kicker">⚡ Live game</div><h1>${esc(a.title)}</h1><p class="lesson-sub">${esc(a.className)}</p><button class="btn primary tl-go" id="join">Join game</button></div>`;
      } else if (L.state === "lobby") {
        html = `<div class="tl-stage"><div class="tl-kicker">⚡ You're in!</div><h1>${esc(a.title)}</h1><p class="lesson-sub">Waiting for your teacher to start…</p><div class="tl-pulse"></div></div>`;
      } else if (L.state === "question") {
        const Q = a.questions[L.index], mine = (sub.live || {})[L.index];
        html = `<div class="tl-stage"><div class="tl-top"><span class="tag">Question ${L.index + 1} / ${a.questions.length}</span><span class="sp"></span><span class="tl-timer" id="tl-timer"></span></div>
          <h1 class="tl-prompt">${esc(Q.prompt)}</h1>
          ${mine ? '<div class="tl-sent">✓ Answer sent. Waiting for the others…</div>'
            : Q.type === "mcq" ? `<div class="tl-options play">${Q.options.map((o, j) => `<button class="tl-option" style="--c:${COLORS[j]}" data-pick="${j}"><span class="tl-shape">${SHAPES[j]}</span><span>${esc(o)}</span></button>`).join("")}</div>`
            : Q.type === "written" ? '<textarea class="tc-desc" id="tl-text" rows="4" placeholder="Your answer"></textarea><div class="tl-actions"><button class="btn primary" id="tl-send">Send answer</button></div>'
            : '<div id="tl-code"></div><div class="tl-actions"><button class="btn primary" id="tl-send">Send code</button></div>'}</div>`;
      } else if (L.state === "reveal") {
        const Q = a.questions[L.index], pts = sub.grade && sub.grade.points ? sub.grade.points[Q.id] : undefined;
        const rank = ranked(board).findIndex((r) => r.id === me) + 1;
        html = `<div class="tl-stage"><div class="tl-result ${pts > 0 ? "good" : pts === 0 ? "bad" : ""}">${pts == null ? "✍ Your teacher will grade this one" : pts > 0 ? "✓ Correct! +" + Math.round(pts) : "✗ Not this time"}</div>
          <h1 class="tl-prompt">${esc(Q.prompt)}</h1>
          ${Q.type === "mcq" && L.correct != null ? `<div class="tl-options">${Q.options.map((o, j) => `<div class="tl-option ${j === L.correct ? "right" : "wrong"}" style="--c:${COLORS[j]}"><span class="tl-shape">${SHAPES[j]}</span><span>${esc(o)}</span></div>`).join("")}</div>` : ""}
          ${rank ? `<p class="tl-rank">You're <b>#${rank}</b> of ${board.length}</p>` : ""}${boardHtml(board, me, { live: true, limit: 5 })}</div>`;
      } else {
        const rank = ranked(board).findIndex((r) => r.id === me) + 1;
        html = `<div class="tl-stage"><div class="tl-kicker">🏁 Game over</div><h1>${rank ? (rank <= 3 ? ["🥇", "🥈", "🥉"][rank - 1] + " " : "") + "You finished #" + rank : esc(a.title)}</h1>${boardHtml(board, me, { live: true })}</div>`;
      }
      main().innerHTML = `<div class="container wide">${top}${html}</div>`;
      if (sub && L.state === "question" && !(sub.live || {})[L.index]) {
        const Q = a.questions[L.index], limit = Q.seconds * 1000;
        let pg = null;
        if (Q.type === "code") { pg = new Playground(Object.assign({ mode: Q.mode, title: "Your code", height: 320, tests: Q.tests, live: true, copyable: false, tutor: false }, emptyFiles(), Q.starter)); $("#tl-code").appendChild(pg.el); }
        const send = (value) => {
          main().querySelectorAll("[data-pick], #tl-send").forEach((b) => { b.disabled = true; });
          CR().liveAnswer(a.id, L.index, value).catch((e) => { console.warn(e); U.toast("Couldn't send your answer", "bad"); });
        };
        main().querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => send(+b.dataset.pick)));
        if ($("#tl-send")) $("#tl-send").addEventListener("click", () => send(Q.type === "code" ? Object.assign({}, pg.collect()) : $("#tl-text").value));
        const tick = () => {
          const left = Math.max(0, limit - (Date.now() - L.startedAt));
          const t = $("#tl-timer");
          if (t) t.textContent = Math.ceil(left / 1000) + "s";
          if (!left) { clearInterval(timer); main().querySelectorAll("[data-pick], #tl-send").forEach((b) => { b.disabled = true; }); if (t) t.textContent = "Time's up"; }
        };
        tick();
        timer = setInterval(tick, 250);
      } else if (L.state === "question") {
        const t = $("#tl-timer"), limit = a.questions[L.index].seconds * 1000;
        const tick = () => { if (t) t.textContent = Math.ceil(Math.max(0, limit - (Date.now() - L.startedAt)) / 1000) + "s"; };
        tick();
        timer = setInterval(tick, 250);
      }
      if ($("#join")) $("#join").addEventListener("click", async (e) => {
        e.target.disabled = true;
        try { await CR().startSubmission(a.id, a.questions.length); } catch (err) { console.warn(err); e.target.disabled = false; U.toast("Couldn't join", "bad"); }
      });
    };
    keep(() => clearInterval(timer));
    // Re-render when the game moves on or my answer/points change, not on every keystroke elsewhere
    const refresh = () => {
      const L = a.live;
      const sig = [!!sub, L.state, L.index, sub && (sub.live || {})[L.index] ? 1 : 0, sub && sub.grade ? JSON.stringify(sub.grade.points) : "", L.state !== "question" ? board.map((r) => r.id + r.score).join() : ""].join("|");
      if (sig !== shown) { shown = sig; view(); }
    };
    keep(CR().watchAssignment(a.id, (x) => { if (x) { a = x; refresh(); } }));
    keep(CR().watchSubmission(a.id, (s) => { sub = s; refresh(); }));
    keep(CR().watchBoard(a.id, (rows) => { board = rows; refresh(); }));
    refresh();
  }

  /* ---------- Routes ---------- */
  function route(parts) {
    leave();
    const [p0, p1, p2] = parts;
    if (p0 === "classes") return classesPage();
    if (p0 === "assignment" && p1) return assignmentPage(p1);
    if (p0 === "teach" && !p1) return teachHome();
    if (p0 === "teach" && p1 === "class" && p2) return classPage(p2);
    if (p0 === "teach" && p1 === "challenge" && p2) return builder(p2);
    if (p0 === "teach" && p1 === "assignment" && p2) return results(p2);
    return false;
  }

  return { route, leave, handles: (p0) => p0 === "teach" || p0 === "classes" || p0 === "assignment" };
})();
