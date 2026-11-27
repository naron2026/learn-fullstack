/* ==========================================================
   App — routing, pages, sidebar, search
   ========================================================== */

const App = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const main = $("#main");
  const sidebar = $("#sidebar");
  const course = (id) => COURSES.find((c) => c.id === id);
  const lessonKey = (c, l) => c.id + "/" + l.id;
  let pendingPlayground = null;
  let playgroundBack = null; // { hash, title, scroll } of the lesson that opened the playground
  let restoreScroll = null;

  /* ---------- Progress helpers ---------- */
  function courseProgress(c) {
    const done = c.lessons.filter((l) => Store.isLessonDone(lessonKey(c, l))).length;
    return { done, total: c.lessons.length, pct: Math.round((done / c.lessons.length) * 100) };
  }
  function countBlocks(c, type) {
    return c.lessons.reduce((n, l) => n + l.blocks.filter((b) => b.type === type).length, 0);
  }
  function allChallenges() {
    const out = [];
    COURSES.forEach((c) => c.lessons.forEach((l) => l.blocks.forEach((b, i) => {
      if (b.type === "challenge") out.push({ c, l, b, i, id: lessonKey(c, l) + "#" + i });
    })));
    return out;
  }
  function badge(c, size = "") {
    return `<span class="badge ${size}" style="--c:${c.color};${c.textColor ? "color:" + c.textColor : ""}">${c.icon}</span>`;
  }

  /* ---------- Top bar ---------- */
  function updateTop() {
    $("#xp").textContent = Store.data.xp + " XP";
    $("#level").textContent = "Lv " + Store.level();
    $("#streak").textContent = "🔥 " + Store.streak();
  }

  /* ---------- Sidebar ---------- */
  function renderSidebar(ctx = {}) {
    const route = location.hash || "#/";
    const links = [
      ["#/", "🏠", "Home"],
      ["#/playground", "🧪", "Playground"],
      ["#/practice", "🎯", "Practice"],
      ["#/quiz", "🧠", "Quizzes & Exams"],
      ["#/progress", "📈", "My Progress"],
    ];
    let html = `<div class="nav-group">${links.map(([h, i, t]) => `<a class="nav-link ${route === h || (h !== "#/" && route.startsWith(h)) ? "active" : ""}" href="${h}" title="${t}"><span>${i}</span><span class="nav-label">${t}</span></a>`).join("")}</div>`;
    if (ctx.course) {
      const c = ctx.course;
      html += `<div class="nav-group"><div class="nav-title">${U.esc(c.title)}</div>` +
        c.lessons.map((l, i) => {
          const done = Store.isLessonDone(lessonKey(c, l));
          return `<a class="nav-link ${done ? "done" : ""} ${ctx.lesson === l ? "active" : ""}" href="#/lesson/${c.id}/${l.id}" title="${U.esc(l.title)}"><span class="num">${done ? "✓" : i + 1}</span><span class="nav-label">${U.esc(l.title)}</span></a>`;
        }).join("") +
        `<a class="nav-link" href="#/quiz/${c.id}" title="Final exam"><span class="num">★</span><span class="nav-label">Final exam</span></a></div>`;
    }
    html += `<div class="nav-group"><div class="nav-title">Learning path</div>` +
      COURSES.map((c) => {
        const p = courseProgress(c);
        return `<a class="nav-link ${ctx.course === c && !ctx.lesson ? "active" : ""}" href="#/course/${c.id}" title="${U.esc(c.title)}">${badge(c, "sm")}<span class="nav-label">${U.esc(c.short || c.title)}</span><span class="mini-bar"><i style="width:${p.pct}%"></i></span></a>`;
      }).join("") + `</div>`;
    sidebar.innerHTML = html;
  }

  /* ---------- Pages ---------- */
  function home() {
    renderSidebar();
    const lessons = COURSES.reduce((n, c) => n + c.lessons.length, 0);
    const doneLessons = Object.keys(Store.data.lessons).length;
    const ch = allChallenges();
    const doneCh = ch.filter((x) => Store.isChallengeDone(x.id)).length;
    const last = Store.data.last && Store.data.last.split("/");
    const lc = last && course(last[0]);
    const ll = lc && lc.lessons.find((l) => l.id === last[1]);
    const next = (() => {
      for (const c of COURSES) for (const l of c.lessons) if (!Store.isLessonDone(lessonKey(c, l))) return { c, l };
      return null;
    })();
    const resume = ll ? { c: lc, l: ll, label: "Continue where you left off" } : next ? { c: next.c, l: next.l, label: "Start here" } : null;

    main.innerHTML = `
      <div class="container wide">
        <section class="hero">
          <div class="hero-code"><span class="c">// your journey</span><br><span class="k">const</span> skills = [<span class="s">'HTML'</span>, <span class="s">'CSS'</span>, <span class="s">'JS'</span>,<br>&nbsp;&nbsp;<span class="s">'React'</span>, <span class="s">'Node'</span>, <span class="s">'Next.js'</span>];<br><br><span class="k">for</span> (<span class="k">const</span> s <span class="k">of</span> skills) {<br>&nbsp;&nbsp;<span class="f">learn</span>(s);<br>&nbsp;&nbsp;<span class="f">practice</span>(s);<br>&nbsp;&nbsp;<span class="f">build</span>(s);<br>}<br><br><span class="f">console</span>.<span class="f">log</span>(<span class="s">'Full-stack dev 🚀'</span>);</div>
          <h1>Learn full-stack web development <span class="grad">by doing</span>.</h1>
          <p>From your first HTML tag to deploying a Next.js app. Every lesson has live code you can edit, auto-graded challenges, and quizzes. No setup, right in your browser.</p>
          <div class="hero-actions">
            ${resume ? `<a class="btn primary" href="#/lesson/${resume.c.id}/${resume.l.id}">${doneLessons ? "Continue learning →" : "Start learning →"}</a>` : `<a class="btn primary" href="#/progress">🎓 You finished everything!</a>`}
            <a class="btn" href="#/playground">Open playground</a>
            <a class="btn ghost" href="#/practice">Practice challenges</a>
          </div>
        </section>

        <div class="stats-row">
          <div class="stat"><b>${doneLessons}<span style="font-size:1rem;color:var(--muted)"> / ${lessons}</span></b><span>Lessons completed</span></div>
          <div class="stat"><b>${doneCh}<span style="font-size:1rem;color:var(--muted)"> / ${ch.length}</span></b><span>Challenges solved</span></div>
          <div class="stat"><b>${Store.data.xp}</b><span>XP · Level ${Store.level()}</span></div>
          <div class="stat"><b>🔥 ${Store.streak()}</b><span>Day streak</span></div>
        </div>

        ${resume ? `<a class="continue-card" href="#/lesson/${resume.c.id}/${resume.l.id}">${badge(resume.c, "lg")}<div class="grow"><small>${resume.label}</small><div style="font-weight:700;font-size:1.1rem">${U.esc(resume.l.title)}</div><small>${U.esc(resume.c.title)} · ${resume.l.minutes || 10} min</small></div><span class="btn primary">Go →</span></a>` : ""}

        <div class="section-title"><h2>The learning path</h2><p>Follow it in order, or jump to what you need.</p></div>
        <div class="path">
          ${COURSES.map((c, i) => {
            const p = courseProgress(c);
            return `<a class="course-card" href="#/course/${c.id}" style="--c:${c.color}">
              <span class="step">STEP ${i + 1}</span>
              ${badge(c, "lg")}
              <h3>${U.esc(c.title)}</h3>
              <p>${U.esc(c.description)}</p>
              <div class="meta"><span>📘 ${c.lessons.length} lessons</span><span>🎯 ${countBlocks(c, "challenge")} challenges</span><span>${U.esc(c.level)}</span></div>
              <div class="bar"><i style="width:${p.pct}%"></i></div>
            </a>`;
          }).join("")}
        </div>

        <div class="section-title"><h2>How you'll learn</h2></div>
        <div class="features">
          <div class="feature"><div class="ico">📖</div><h4>Bite-sized lessons</h4><p>Clear explanations with real-world examples and annotated code.</p></div>
          <div class="feature"><div class="ico">⚡</div><h4>Live code editors</h4><p>Edit any example and see the result instantly, including React and Node.</p></div>
          <div class="feature"><div class="ico">🎯</div><h4>Auto-graded challenges</h4><p>Write code to pass real tests. Hints and solutions when you're stuck.</p></div>
          <div class="feature"><div class="ico">🧠</div><h4>Quizzes & exams</h4><p>Quick checks in every lesson plus a final exam for each course.</p></div>
          <div class="feature"><div class="ico">🎛️</div><h4>Visual explorers</h4><p>Play with Flexbox, Grid, the box model, the DOM and Next.js routing.</p></div>
          <div class="feature"><div class="ico">🏆</div><h4>XP, levels & streaks</h4><p>Your progress is saved in this browser automatically.</p></div>
        </div>
      </div>`;
  }

  function coursePage(id) {
    const c = course(id);
    if (!c) return notFound();
    renderSidebar({ course: c });
    const p = courseProgress(c);
    const exam = Store.quiz("exam:" + c.id);
    main.innerHTML = `
      <div class="container" style="--c:${c.color}">
        <div class="crumbs"><a href="#/">Home</a> / <span>${U.esc(c.title)}</span></div>
        <div class="course-head" style="margin-top:14px">${badge(c, "lg")}<div><h1>${U.esc(c.title)}</h1><p>${U.esc(c.description)}</p></div></div>
        <div style="display:flex;align-items:center;gap:12px;margin:18px 0 6px"><div class="bar" style="flex:1"><i style="width:${p.pct}%"></i></div><small style="color:var(--muted)">${p.done}/${p.total} lessons · ${p.pct}%</small></div>
        ${c.intro ? `<div class="prose" style="margin-top:18px">${U.md(c.intro)}</div>` : ""}
        <div class="lesson-list">
          ${c.lessons.map((l, i) => {
            const k = lessonKey(c, l);
            const done = Store.isLessonDone(k);
            const nq = l.blocks.filter((b) => b.type === "quiz").length;
            const nc = l.blocks.filter((b) => b.type === "challenge").length;
            const solved = l.blocks.filter((b, j) => b.type === "challenge" && Store.isChallengeDone(k + "#" + j)).length;
            return `<a class="lesson-row ${done ? "done" : ""}" href="#/lesson/${c.id}/${l.id}">
              <span class="n">${done ? "✓" : i + 1}</span>
              <div class="grow"><h3>${U.esc(l.title)}</h3><p>${U.esc(l.summary || "")}</p></div>
              <div class="tags"><span class="tag">⏱ ${l.minutes || 10}m</span>${nq ? `<span class="tag">🧠 Quiz</span>` : ""}${nc ? `<span class="tag ${solved === nc ? "ok" : ""}">🎯 ${solved}/${nc}</span>` : ""}</div>
            </a>`;
          }).join("")}
          <a class="lesson-row" href="#/quiz/${c.id}"><span class="n">★</span><div class="grow"><h3>Final exam</h3><p>10 random questions from the whole course. Prove what you know.</p></div><div class="tags">${exam ? `<span class="tag ${exam.score === exam.total ? "ok" : ""}">Best ${exam.score}/${exam.total}</span>` : '<span class="tag">Not taken</span>'}</div></a>
        </div>
      </div>`;
  }

  function lessonPage(cid, lid, blockIndex) {
    const c = course(cid);
    const idx = c ? c.lessons.findIndex((l) => l.id === lid) : -1;
    if (idx < 0) return notFound();
    const l = c.lessons[idx];
    const key = lessonKey(c, l);
    Store.setLast(key);
    renderSidebar({ course: c, lesson: l });
    const prev = c.lessons[idx - 1], next = c.lessons[idx + 1];
    const nextCourse = !next && COURSES[COURSES.indexOf(c) + 1];
    main.innerHTML = `
      <div class="container">
        <div class="crumbs"><a href="#/">Home</a> / <a href="#/course/${c.id}">${U.esc(c.title)}</a> / <span>Lesson ${idx + 1}</span></div>
        <h1 class="lesson-title">${U.esc(l.title)}</h1>
        <p class="lesson-sub">${U.esc(l.summary || "")}</p>
        <div class="lesson-meta"><span class="tag">⏱ ${l.minutes || 10} min</span><span class="tag">${U.esc(c.short || c.title)}</span><span class="tag lesson-status">${Store.isLessonDone(key) ? "✓ Completed" : "In progress"}</span></div>
        <div class="lesson-blocks"></div>
        <div class="lesson-foot">
          ${prev ? `<a class="nav-card" href="#/lesson/${c.id}/${prev.id}"><small>← Previous</small>${U.esc(prev.title)}</a>` : ""}
          <span class="sp"></span>
          <button class="btn ${Store.isLessonDone(key) ? "" : "ok"}" id="complete">${Store.isLessonDone(key) ? "✓ Completed" : "✓ Mark complete"}</button>
          ${next ? `<a class="nav-card next" href="#/lesson/${c.id}/${next.id}" data-next><small>Next →</small>${U.esc(next.title)}</a>`
            : `<a class="nav-card next" href="#/quiz/${c.id}" data-next><small>Finish →</small>Take the final exam</a>`}
        </div>
        ${!next && nextCourse ? `<p style="text-align:right;color:var(--muted);font-size:.9rem;margin-top:10px">Then continue to <a href="#/course/${nextCourse.id}">${U.esc(nextCourse.title)}</a></p>` : ""}
      </div>`;
    const box = $(".lesson-blocks");
    l.blocks.forEach((b, i) => box.appendChild(Blocks.render(b, { key, index: i, onChange: () => renderSidebar({ course: c, lesson: l }) })));
    const complete = () => {
      if (Store.completeLesson(key)) {
        $("#complete").textContent = "✓ Completed";
        $("#complete").classList.remove("ok");
        $(".lesson-status").textContent = "✓ Completed";
        renderSidebar({ course: c, lesson: l });
        if (courseProgress(c).done === c.lessons.length) { U.confetti(); U.toast("🎓 You completed " + c.title + "!", "ok"); }
      }
    };
    $("#complete").addEventListener("click", complete);
    $("[data-next]").addEventListener("click", complete);
    if (blockIndex != null) setTimeout(() => { const t = document.getElementById("block-" + blockIndex); if (t) t.scrollIntoView({ block: "start" }); }, 80);
  }

  /* ---------- Practice ---------- */
  function practicePage(filter = "all") {
    renderSidebar();
    const ch = allChallenges();
    const shown = ch.filter((x) => filter === "all" || (filter === "todo" ? !Store.isChallengeDone(x.id) : x.c.id === filter));
    main.innerHTML = `
      <div class="container">
        <h1 class="lesson-title">🎯 Practice challenges</h1>
        <p class="lesson-sub">Every hands-on challenge in one place. Each is auto-graded by tests: write code until everything turns green.</p>
        <div class="filters">
          ${[["all", "All"], ["todo", "Unsolved"]].concat(COURSES.map((c) => [c.id, c.short || c.title])).map(([k, t]) => `<button class="filter ${filter === k ? "active" : ""}" data-f="${k}">${U.esc(t)}</button>`).join("")}
        </div>
        <table class="list-table"><thead><tr><th>Challenge</th><th>Course</th><th>Status</th></tr></thead><tbody>
          ${shown.map((x) => `<tr><td><a href="#/lesson/${x.c.id}/${x.l.id}/${x.i}"><strong>${U.esc(x.b.title)}</strong></a><br><small style="color:var(--muted)">in “${U.esc(x.l.title)}”</small></td>
            <td><span style="display:inline-flex;gap:8px;align-items:center">${badge(x.c, "sm")}${U.esc(x.c.short || x.c.title)}</span></td>
            <td>${Store.isChallengeDone(x.id) ? '<span class="tag ok">✓ Solved</span>' : '<span class="tag">To do</span>'}</td></tr>`).join("") || `<tr><td colspan="3" style="color:var(--muted)">Nothing here. Nice work! 🎉</td></tr>`}
        </tbody></table>
      </div>`;
    main.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => practicePage(b.dataset.f)));
  }

  /* ---------- Quizzes & exams ---------- */
  function quizIndex() {
    renderSidebar();
    main.innerHTML = `
      <div class="container">
        <h1 class="lesson-title">🧠 Quizzes & final exams</h1>
        <p class="lesson-sub">Each exam pulls 10 random questions from all the quizzes in a course. Retake as often as you like; your best score is kept.</p>
        <div class="lesson-list">
          ${COURSES.map((c) => {
            const best = Store.quiz("exam:" + c.id);
            const n = c.lessons.reduce((s, l) => s + l.blocks.filter((b) => b.type === "quiz").reduce((t, b) => t + b.questions.length, 0), 0);
            return `<a class="lesson-row" href="#/quiz/${c.id}" style="--c:${c.color}">${badge(c)}<div class="grow"><h3>${U.esc(c.title)} exam</h3><p>${n} questions in the pool</p></div><div class="tags">${best ? `<span class="tag ${best.score === best.total ? "ok" : ""}">Best ${best.score}/${best.total}</span>` : '<span class="tag">Not taken</span>'}</div></a>`;
          }).join("")}
          <a class="lesson-row" href="#/quiz/all"><span class="n">∞</span><div class="grow"><h3>Full-stack mega exam</h3><p>20 questions across every course</p></div><div class="tags">${(() => { const b = Store.quiz("exam:all"); return b ? `<span class="tag">Best ${b.score}/${b.total}</span>` : '<span class="tag">Not taken</span>'; })()}</div></a>
        </div>
      </div>`;
  }

  function examPage(cid) {
    const c = cid === "all" ? null : course(cid);
    if (cid !== "all" && !c) return notFound();
    renderSidebar(c ? { course: c } : {});
    const pool = [];
    (c ? [c] : COURSES).forEach((cc) => cc.lessons.forEach((l) => l.blocks.forEach((b) => { if (b.type === "quiz") b.questions.forEach((q) => pool.push({ q, l, c: cc })); })));
    const qs = U.shuffle(pool).slice(0, c ? 10 : 20);
    let i = 0, score = 0;
    const wrong = [];
    const title = c ? c.title + " final exam" : "Full-stack mega exam";
    const step = () => {
      if (i >= qs.length) return finish();
      main.innerHTML = `
        <div class="container">
          <div class="crumbs"><a href="#/quiz">Quizzes</a> / <span>${U.esc(title)}</span></div>
          <h1 class="lesson-title" style="font-size:1.8rem">${U.esc(title)}</h1>
          <div class="exam-progress"><span>Question ${i + 1} of ${qs.length}</span><div class="bar"><i style="width:${(i / qs.length) * 100}%"></i></div><span>Score ${score}</span></div>
          <div class="quiz"><div class="qbox"></div><div class="quiz-foot"><small style="color:var(--muted)">From: ${U.esc(qs[i].c.short || qs[i].c.title)} · ${U.esc(qs[i].l.title)}</small><span class="sp"></span><button class="btn primary" id="nextq" disabled>${i + 1 === qs.length ? "See results" : "Next →"}</button></div></div>
        </div>`;
      $(".qbox").appendChild(Blocks.question(qs[i].q, i, (ok) => {
        if (ok) score++; else wrong.push(qs[i]);
        $("#nextq").disabled = false;
        $("#nextq").focus();
      }));
      $("#nextq").addEventListener("click", () => { i++; step(); window.scrollTo(0, 0); });
    };
    const finish = () => {
      Store.saveQuiz("exam:" + cid, score, qs.length);
      const pct = Math.round((score / qs.length) * 100);
      if (pct >= 80) U.confetti();
      main.innerHTML = `
        <div class="container">
          <div class="result-hero">
            <div style="font-size:2.5rem">${pct === 100 ? "🏆" : pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "📚"}</div>
            <div class="big">${score} / ${qs.length}</div>
            <p style="color:var(--muted);margin:4px 0 20px">${pct >= 80 ? "Excellent! You really know this material." : pct >= 50 ? "Good effort. Review the topics below and try again." : "Keep going! Revisit the lessons below, then retake the exam."}</p>
            <div class="hero-actions" style="justify-content:center"><button class="btn primary" id="retake">↺ Retake exam</button><a class="btn" href="${c ? "#/course/" + c.id : "#/quiz"}">Back</a></div>
          </div>
          ${wrong.length ? `<div class="section-title"><h2>Review these</h2></div><div class="lesson-list">${wrong.map((w) => `<a class="lesson-row" href="#/lesson/${w.c.id}/${w.l.id}"><span class="n">✗</span><div class="grow"><h3 style="font-weight:600">${U.inline(w.q.q)}</h3><p>${U.esc(w.c.short || w.c.title)} · ${U.esc(w.l.title)}</p></div></a>`).join("")}</div>` : ""}
        </div>`;
      $("#retake").addEventListener("click", () => examPage(cid));
    };
    if (!qs.length) { main.innerHTML = `<div class="container"><p>No questions yet.</p></div>`; return; }
    step();
  }

  /* ---------- Free playground ---------- */
  const TEMPLATES = {
    web: { html: '<div class="card">\n  <h1>Hello, world! 👋</h1>\n  <p>Edit the HTML, CSS and JS tabs.</p>\n  <button id="btn">Click me</button>\n</div>', css: "body {\n  font-family: system-ui, sans-serif;\n  display: grid;\n  place-items: center;\n  min-height: 90vh;\n  background: linear-gradient(135deg, #7c5cff, #22d3ee);\n}\n.card {\n  background: white;\n  padding: 24px 32px;\n  border-radius: 16px;\n  box-shadow: 0 10px 30px rgba(0,0,0,.2);\n  text-align: center;\n}\nbutton {\n  padding: 8px 16px;\n  border-radius: 8px;\n  border: 0;\n  background: #7c5cff;\n  color: white;\n  cursor: pointer;\n}", js: "let clicks = 0;\ndocument.getElementById('btn').addEventListener('click', () => {\n  clicks++;\n  console.log('Clicked', clicks, 'times');\n});" },
    js: { js: "// Plain JavaScript. Output goes to the console.\nconst nums = [1, 2, 3, 4, 5];\nconst squares = nums.map(n => n * n);\nconsole.log('squares:', squares);\nconsole.log('sum:', squares.reduce((a, b) => a + b, 0));" },
    react: { js: "function Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <div style={{ fontFamily: 'system-ui', padding: 20 }}>\n      <h1>Count: {count}</h1>\n      <button onClick={() => setCount(count + 1)}>+1</button>\n    </div>\n  );\n}\n\nfunction App() {\n  return <Counter />;\n}" },
    node: { js: "const express = require('express');\nconst app = express();\napp.use(express.json());\n\napp.get('/api/hello', (req, res) => {\n  res.json({ message: 'Hello from the server!' });\n});\n\napp.listen(3000, async () => {\n  console.log('Server running on port 3000');\n  // request() simulates an HTTP client calling your server\n  const res = await request('/api/hello');\n  console.log(res.status, res.body);\n});" },
  };
  function playgroundPage(mode, framework) {
    renderSidebar();
    let files = pendingPlayground && pendingPlayground.files;
    mode = (pendingPlayground && pendingPlayground.mode) || mode || "web";
    if (pendingPlayground) framework = (pendingPlayground.libs || [])[0] || "";
    pendingPlayground = null;
    if (framework === undefined) framework = Prefs.get("pgFramework") || "";
    if (mode !== "web") framework = "";
    if (!files) { try { files = JSON.parse(localStorage.getItem("codeflow-pg-" + mode)); } catch (e) {} }
    files = files || TEMPLATES[mode];
    main.innerHTML = `
      <div class="container wide">
        <div class="pg-heading">
          ${playgroundBack ? `<a class="back-btn" id="pg-back" href="${playgroundBack.hash}" title="Back to ${U.esc(playgroundBack.title)}" aria-label="Back to lesson: ${U.esc(playgroundBack.title)}">←</a>` : ""}
          <h1 class="lesson-title">🧪 Playground</h1>
        </div>
        <p class="lesson-sub">A scratchpad for experiments. Your code is saved in this browser per mode.</p>
        <div class="filters">${Object.keys(MODE_INFO).map((m) => `<button class="filter ${m === mode ? "active" : ""}" data-m="${m}">${MODE_INFO[m].label}</button>`).join("")}
          <span style="flex:1"></span>
          ${mode === "web" ? `<label class="pg-framework">Framework <select id="framework">${[["", "None"], ...Object.entries(Sandbox.CSS_LIBS).map(([k, v]) => [k, v.label])].map(([k, t]) => `<option value="${k}"${k === framework ? " selected" : ""}>${t}</option>`).join("")}</select></label>` : ""}
          <button class="btn sm ghost" id="tmpl">Load example</button></div>
        <div id="pgbox"></div>
        ${mode === "node" ? `<div class="callout info block"><span class="ci">ℹ️</span><div class="prose"><p>This is a <strong>simulated</strong> Node runtime in your browser. Available modules: <code>fs</code> (in-memory), <code>path</code>, <code>events</code>, <code>http</code>, <code>express</code>, <code>os</code>, <code>util</code>, <code>crypto</code>. Call <code>request(url, { method, body })</code> to send a fake HTTP request to your server.</p></div></div>` : ""}
        ${mode === "react" ? `<div class="callout info block"><span class="ci">ℹ️</span><div class="prose"><p>Define a component named <code>App</code> and it renders automatically. Hooks like <code>useState</code> and <code>useEffect</code> are available globally; <code>import</code> lines are ignored.</p></div></div>` : ""}
      </div>`;
    const pg = new Playground(Object.assign({ mode, title: MODE_INFO[mode].label + " playground", height: 520, libs: framework ? [framework] : [] }, files));
    $("#pgbox").appendChild(pg.el);
    const persist = () => { try { localStorage.setItem("codeflow-pg-" + mode, JSON.stringify(pg.collect())); } catch (e) {} };
    pg.el.addEventListener("keyup", persist);
    pg.el.addEventListener("click", persist);
    main.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { persist(); playgroundPage(b.dataset.m); }));
    if ($("#framework")) $("#framework").addEventListener("change", (e) => { persist(); Prefs.set("pgFramework", e.target.value); playgroundPage(mode, e.target.value); });
    if ($("#pg-back")) $("#pg-back").addEventListener("click", () => { persist(); restoreScroll = playgroundBack.scroll; });
    $("#tmpl").addEventListener("click", () => { pg.setFiles(Object.assign({ html: "", css: "", js: "" }, TEMPLATES[mode])); pg.run(); persist(); });
  }

  /* ---------- Progress ---------- */
  function progressPage() {
    renderSidebar();
    const ch = allChallenges();
    main.innerHTML = `
      <div class="container">
        <h1 class="lesson-title">📈 My progress</h1>
        <div class="stats-row">
          <div class="stat"><b>${Store.data.xp}</b><span>Total XP</span></div>
          <div class="stat"><b>Lv ${Store.level()}</b><span>${200 - (Store.data.xp % 200)} XP to next level</span></div>
          <div class="stat"><b>🔥 ${Store.streak()}</b><span>Day streak</span></div>
          <div class="stat"><b>${Store.data.days.length}</b><span>Days of learning</span></div>
        </div>
        <table class="list-table"><thead><tr><th>Course</th><th>Lessons</th><th>Challenges</th><th>Exam</th></tr></thead><tbody>
          ${COURSES.map((c) => {
            const p = courseProgress(c);
            const cc = ch.filter((x) => x.c === c);
            const ex = Store.quiz("exam:" + c.id);
            return `<tr><td><a href="#/course/${c.id}" style="display:inline-flex;gap:10px;align-items:center;color:var(--text)">${badge(c, "sm")}<strong>${U.esc(c.title)}</strong></a></td>
              <td>${p.done}/${p.total}<div class="bar" style="--c:${c.color};margin-top:4px"><i style="width:${p.pct}%"></i></div></td>
              <td>${cc.filter((x) => Store.isChallengeDone(x.id)).length}/${cc.length}</td>
              <td>${ex ? ex.score + "/" + ex.total : "–"}</td></tr>`;
          }).join("")}
        </tbody></table>
        <div class="section-title"><h2>Settings</h2></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn" id="export">⬇ Export progress</button>
          <label class="btn" style="cursor:pointer">⬆ Import progress<input type="file" accept=".json" id="import" hidden></label>
          <button class="btn ghost" id="reset" style="color:var(--bad)">Reset all progress</button>
        </div>
        <p style="color:var(--muted);font-size:.88rem;margin-top:10px">Progress is stored only in this browser. Export it to move to another device.</p>
      </div>`;
    $("#export").addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(Store.data, null, 2)], { type: "application/json" }));
      a.download = "codeflow-progress.json";
      a.click();
    });
    $("#import").addEventListener("change", async (e) => {
      try {
        const d = JSON.parse(await e.target.files[0].text());
        localStorage.setItem("codeflow-progress-v1", JSON.stringify(d));
        location.reload();
      } catch (err) { U.toast("That file isn't valid progress JSON"); }
    });
    let armed = false;
    $("#reset").addEventListener("click", (e) => {
      if (!armed) { armed = true; e.target.textContent = "Click again to confirm reset"; return; }
      Store.reset(); U.toast("Progress reset"); progressPage();
    });
  }

  function notFound() {
    renderSidebar();
    main.innerHTML = `<div class="container" style="text-align:center;padding-top:60px"><div style="font-size:3rem">🧭</div><h1>Page not found</h1><p style="color:var(--muted)">That lesson doesn't exist (yet).</p><a class="btn primary" href="#/">Go home</a></div>`;
  }

  /* ---------- Router ---------- */
  function route() {
    const parts = (location.hash.slice(1) || "/").split("/").filter(Boolean).map(decodeURIComponent);
    sidebar.classList.remove("open");
    const [p0, p1, p2, p3] = parts;
    if (p0 !== "playground") playgroundBack = null;
    if (!p0) home();
    else if (p0 === "course") coursePage(p1);
    else if (p0 === "lesson") lessonPage(p1, p2, p3 != null ? +p3 : null);
    else if (p0 === "practice") practicePage();
    else if (p0 === "quiz") p1 ? examPage(p1) : quizIndex();
    else if (p0 === "playground") playgroundPage(p1);
    else if (p0 === "progress") progressPage();
    else notFound();
    if (restoreScroll != null) { window.scrollTo(0, restoreScroll); restoreScroll = null; }
    else if (p3 == null) window.scrollTo(0, 0);
    const titleEl = main.querySelector("h1");
    document.title = (titleEl && p0 ? titleEl.textContent.trim() + " · " : "") + "Codeflow Academy";
  }

  /* ---------- Search ---------- */
  function setupSearch() {
    const input = $("#search"), box = $("#search-results");
    const index = [];
    COURSES.forEach((c) => {
      index.push({ title: c.title, sub: "Course", href: "#/course/" + c.id, c, text: (c.title + " " + c.description).toLowerCase() });
      c.lessons.forEach((l) => {
        const text = [l.title, l.summary, ...l.blocks.map((b) => (b.md || "") + " " + (b.title || "") + " " + (b.prompt || ""))].join(" ").toLowerCase();
        index.push({ title: l.title, sub: c.title, href: `#/lesson/${c.id}/${l.id}`, c, text, titleL: l.title.toLowerCase() });
      });
    });
    let active = 0, results = [];
    const render = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { box.classList.remove("open"); return; }
      const words = q.split(/\s+/);
      results = index
        .filter((it) => words.every((w) => it.text.includes(w)))
        .sort((a, b) => (b.title.toLowerCase().includes(q) ? 1 : 0) - (a.title.toLowerCase().includes(q) ? 1 : 0))
        .slice(0, 10);
      active = 0;
      box.innerHTML = results.length
        ? results.map((r, i) => `<a href="${r.href}" class="${i === 0 ? "active" : ""}">${badge(r.c, "sm")}<span><div>${U.esc(r.title)}</div><div class="sr-sub">${U.esc(r.sub)}</div></span></a>`).join("")
        : `<div class="empty">No matches for “${U.esc(q)}”</div>`;
      box.classList.add("open");
    };
    input.addEventListener("input", render);
    input.addEventListener("focus", render);
    input.addEventListener("keydown", (e) => {
      const links = box.querySelectorAll("a");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!links.length) return;
        active = (active + (e.key === "ArrowDown" ? 1 : links.length - 1)) % links.length;
        links.forEach((a, i) => a.classList.toggle("active", i === active));
      } else if (e.key === "Enter" && results[active]) {
        location.hash = results[active].href;
        input.value = ""; input.blur(); box.classList.remove("open");
      } else if (e.key === "Escape") { input.blur(); box.classList.remove("open"); }
    });
    box.addEventListener("click", () => { input.value = ""; box.classList.remove("open"); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".search")) box.classList.remove("open"); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !e.target.closest("input, textarea, .CodeMirror")) { e.preventDefault(); input.focus(); }
    });
  }

  /* ---------- Theme ---------- */
  function setupTheme() {
    const btn = $("#theme");
    let theme;
    try { theme = localStorage.getItem("codeflow-theme"); } catch (e) {}
    theme = theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const apply = () => { document.documentElement.dataset.theme = theme; btn.textContent = theme === "dark" ? "☀️" : "🌙"; };
    apply();
    btn.addEventListener("click", () => { theme = theme === "dark" ? "light" : "dark"; try { localStorage.setItem("codeflow-theme", theme); } catch (e) {} apply(); });
  }

  /* ---------- Sidebar toggle ---------- */
  // Desktop: collapse/expand and remember it. Mobile: slide-over drawer that closes on navigation.
  function setupMenu() {
    const btn = $("#menu");
    const root = document.documentElement;
    const desktop = matchMedia("(min-width: 1001px)");
    const sync = () => btn.setAttribute("aria-expanded", desktop.matches ? !root.classList.contains("sidebar-collapsed") : sidebar.classList.contains("open"));
    btn.addEventListener("click", () => {
      if (desktop.matches) {
        const collapsed = root.classList.toggle("sidebar-collapsed");
        Prefs.set("sidebarCollapsed", collapsed);
      } else {
        sidebar.classList.toggle("open");
      }
      sync();
    });
    desktop.addEventListener("change", sync);
    window.addEventListener("hashchange", sync);
    sync();
  }

  function init() {
    setupTheme();
    setupSearch();
    updateTop();
    window.addEventListener("progress", updateTop);
    window.addEventListener("hashchange", route);
    setupMenu();
    route();
  }

  return {
    init,
    openPlayground(mode, files, libs) {
      pendingPlayground = { mode, files, libs };
      const [p0, cid, lid] = location.hash.slice(1).split("/").filter(Boolean).map(decodeURIComponent);
      const c = p0 === "lesson" && course(cid), l = c && c.lessons.find((x) => x.id === lid);
      if (l) playgroundBack = { hash: location.hash, title: l.title, scroll: window.scrollY };
      const h = "#/playground/" + mode;
      if (location.hash === h) route(); else location.hash = h;
    },
  };
})();

App.init();
