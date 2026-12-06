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
  let saveShortcut = null; // ⌘/Ctrl + S handler while a playground is open
  let leaveWarning = null; // returns true when the open pen has unsaved changes

  // Resolves with window.Cloud once js/cloud.js has loaded and knows who is signed in
  const cloudReady = () => new Promise((res) => {
    const go = () => window.Cloud.ready.then(() => res(window.Cloud));
    if (window.Cloud) go(); else window.addEventListener("auth", go, { once: true });
  });
  const penLink = (id) => location.origin + location.pathname + "#/pen/" + id;

  // Snapshots of each pen for this browser tab: its code when you opened it and at every save. The diff
  // viewer compares against them, so you can go back even after saving, until the tab is closed.
  // Kept in sessionStorage (survives a refresh, cleared with the tab), with memory as a fallback.
  const SESSION_KEY = "codeflow-pen-session";
  const sessionMem = {};
  const sessionAll = () => { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || sessionMem; } catch (e) { return sessionMem; } };
  const sessionSnaps = (id) => sessionAll()[id] || [];
  const addSessionSnap = (id, kind, files) => {
    const all = sessionAll();
    all[id] = sessionSnaps(id).concat({ kind, at: Date.now(), files: Object.assign({}, files) }).slice(-30);
    sessionMem[id] = all[id];
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(all)); } catch (e) {}
  };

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

  /* ---------- Account (Google sign-in) ---------- */
  function renderAuth() {
    const box = $("#auth"), C = window.Cloud;
    if (!C || !C.enabled) { box.innerHTML = ""; return; }
    const u = C.user;
    box.innerHTML = u
      ? `<button class="avatar-btn" id="avatar" aria-haspopup="menu" aria-expanded="false" aria-controls="auth-menu" title="${U.esc(u.name)}">${u.photo ? `<img src="${U.esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : U.esc(u.name.charAt(0).toUpperCase())}</button>
        <div class="auth-menu" id="auth-menu" hidden>
          <div class="auth-who"><strong>${U.esc(u.name)}</strong><small>${U.esc(u.email)}</small></div>
          <a href="#/projects">📁 My projects</a>
          <a href="#/progress">📈 My progress</a>
          <button id="signout">Sign out</button>
        </div>`
      : `<button class="btn sm primary" id="signin" title="Sign in with Google to sync progress and save projects">Sign in</button>`;
    if (!u) { $("#signin").addEventListener("click", () => C.signIn()); return; }
    const btn = $("#avatar"), menu = $("#auth-menu");
    const show = (open) => { menu.hidden = !open; btn.setAttribute("aria-expanded", open); };
    btn.addEventListener("click", () => show(menu.hidden));
    menu.addEventListener("click", (e) => { if (e.target.closest("a, button")) show(false); });
    $("#signout").addEventListener("click", () => C.signOut());
  }
  const signInPrompt = (text) => `<div class="empty-card"><p>${text}</p><button class="btn primary" data-signin>Sign in with Google</button></div>`;
  const bindSignIn = (root) => root.querySelectorAll("[data-signin]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); cloudReady().then((C) => C.signIn()); }));

  /* ---------- Sidebar ---------- */
  // Main links; Teach only shows for approved teachers
  function topNav() {
    const route = location.hash || "#/";
    const links = [
      ["#/", "🏠", "Home"],
      ["#/playground", "🧪", "Playground"],
      ["#/projects", "📁", "My Projects"],
      ["#/classes", "🏫", "Classes"],
      ...(window.Cloud && window.Cloud.teacher ? [["#/teach", "🧑‍🏫", "Teach"]] : []),
      ["#/practice", "🎯", "Practice"],
      ["#/quiz", "🧠", "Quizzes & Exams"],
      ["#/progress", "📈", "My Progress"],
    ];
    return `<div class="nav-group">${links.map(([h, i, t]) => `<a class="nav-link ${route === h || (h !== "#/" && route.startsWith(h)) ? "active" : ""}" href="${h}" title="${t}"><span>${i}</span><span class="nav-label">${t}</span></a>`).join("")}</div>`;
  }

  function renderSidebar(ctx = {}) {
    let html = topNav();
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
          <div class="feature"><div class="ico">🏆</div><h4>XP, levels & streaks</h4><p>Progress saves automatically. Sign in with Google to keep it on every device.</p></div>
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
  // New pens start completely empty
  const BLANK = { html: "", css: "", js: "" };
  const modeLabel = (p) => U.esc((MODE_INFO[p.mode] || {}).label || p.mode) + (p.libs || []).map((l) => Sandbox.CSS_LIBS[l] ? " · " + U.esc(Sandbox.CSS_LIBS[l].label) : "").join("");
  const shortDate = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  // Destructive buttons need a second click: the first one swaps in a warning
  function confirmClick(btn, warning, action) {
    let armed = false;
    btn.addEventListener("click", async () => {
      if (!armed) { armed = true; btn.textContent = warning; return; }
      btn.disabled = true;
      try { await action(); } catch (e) { console.warn("[cloud]", e); btn.disabled = false; U.toast("Something went wrong. Please try again.", "bad"); }
    });
  }
  // Firestore refuses reads it has no rule for, which usually means firestore.rules isn't published yet
  const loadError = (e, what) => e && e.code === "permission-denied"
    ? `Couldn't load ${what}: the database refused access. Publish the latest <code>firestore.rules</code> in the Firebase console.`
    : `Couldn't load ${what}. Check your connection and refresh.`;
  const centerNote = (icon, title, text, actions = "") => `<div class="container" style="text-align:center;padding-top:60px"><div style="font-size:3rem">${icon}</div><h1>${title}</h1><p style="color:var(--muted)">${text}</p><div class="hero-actions" style="justify-content:center">${actions}</div></div>`;

  function playgroundPage(mode, framework) {
    renderSidebar();
    const pending = pendingPlayground;
    pendingPlayground = null;
    let files = pending && pending.files;
    // A pen is saved in Firestore (has an id) or new inside one of your projects (projectId only); null = the local scratchpad
    let pen = (pending && pending.pen) || null;
    mode = (pending && pending.mode) || mode || "web";
    if (pending) framework = (pending.libs || [])[0] || "";
    if (framework === undefined) framework = Prefs.get("pgFramework") || "";
    if (mode !== "web") framework = "";
    if (!files) { try { files = JSON.parse(localStorage.getItem("codeflow-pg-" + mode)); } catch (e) {} }
    files = files || TEMPLATES[mode];
    const C = window.Cloud;
    const mine = !!pen && !!C && !!C.user && pen.ownerId === C.user.uid;
    const inProject = mine && !!pen.projectId;
    const back = pen ? (inProject && { hash: "#/projects/" + encodeURIComponent(pen.projectId), title: "project" }) : playgroundBack;
    main.innerHTML = `
      <div class="container wide">
        <div class="pg-heading">
          ${back ? `<a class="back-btn" id="pg-back" href="${back.hash}" title="Back to ${U.esc(back.title)}" aria-label="Back to ${pen ? "project" : "lesson: " + U.esc(back.title)}">←</a>` : ""}
          <h1 class="lesson-title">${pen ? (pen.id ? "🖊️ Pen" : "🖊️ New pen") : "🧪 Playground"}</h1>
        </div>
        <p class="lesson-sub">${!pen ? "A scratchpad for experiments. Your code is saved in this browser per mode. Save it as a pen in one of your projects to keep it in your account."
          : inProject ? (pen.id ? "Saved in your project. Press Save (⌘/Ctrl + S) to keep your changes." : "A blank pen. Press Save (⌘/Ctrl + S) to add it to your project.")
          : `A public pen${pen.ownerName ? " by " + U.esc(pen.ownerName) : ""}. Save a copy into one of your projects to keep your own version.`}</p>
        ${C && !C.enabled ? "" : `<div class="pj-bar">
          <input class="pj-title" id="pj-title" maxlength="100" placeholder="Untitled pen" aria-label="Pen title" value="${U.esc(pen ? pen.title || "" : "")}">
          ${inProject ? "" : `<select class="pj-select" id="pj-project" aria-label="Project to save into"><option value="">${C && C.user ? "Loading projects…" : "Sign in to choose a project"}</option></select>`}
          <label class="pj-public" title="Anyone with the link can view (but not change) this pen"><input type="checkbox" id="pj-public"${mine && pen.public ? " checked" : ""}> Public link</label>
          <span class="pj-status" id="pj-status" aria-live="polite"></span>
          <button class="btn sm" id="pj-share"${mine && pen.id && pen.public ? "" : " hidden"}>🔗 Copy link</button>
          ${mine && pen.id ? '<button class="btn sm ghost" id="pj-changes" title="Compare your code with any save, and revert to it">⎇ Changes</button><button class="btn sm ghost" id="pj-history" title="Every saved version of this pen">🕘 History</button>' : ""}
          <button class="btn sm primary" id="pj-save" title="Save to your account (⌘/Ctrl + S)">${pen && pen.id && !mine ? "⑂ Save a copy" : "💾 Save"}</button>
        </div>`}
        <div class="filters">${pen ? `<span class="tag">${U.esc(MODE_INFO[mode].label)}</span>` : Object.keys(MODE_INFO).map((m) => `<button class="filter ${m === mode ? "active" : ""}" data-m="${m}">${MODE_INFO[m].label}</button>`).join("")}
          <span style="flex:1"></span>
          ${mode === "web" ? `<label class="pg-framework">Framework <select id="framework">${[["", "None"], ...Object.entries(Sandbox.CSS_LIBS).map(([k, v]) => [k, v.label])].map(([k, t]) => `<option value="${k}"${k === framework ? " selected" : ""}>${t}</option>`).join("")}</select></label>` : ""}
          ${pen ? "" : '<button class="btn sm ghost" id="tmpl">Load example</button>'}</div>
        <div id="pgbox"></div>
        ${mode === "node" ? `<div class="callout info block"><span class="ci">ℹ️</span><div class="prose"><p>This is a <strong>simulated</strong> Node runtime in your browser. Available modules: <code>fs</code> (in-memory), <code>path</code>, <code>events</code>, <code>http</code>, <code>express</code>, <code>os</code>, <code>util</code>, <code>crypto</code>. Call <code>request(url, { method, body })</code> to send a fake HTTP request to your server.</p></div></div>` : ""}
        ${mode === "react" ? `<div class="callout info block"><span class="ci">ℹ️</span><div class="prose"><p>Define a component named <code>App</code> and it renders automatically. Hooks like <code>useState</code> and <code>useEffect</code> are available globally; <code>import</code> lines are ignored.</p></div></div>` : ""}
      </div>`;
    const pg = new Playground(Object.assign({ mode, title: (pen ? "" : MODE_INFO[mode].label + " ") + (pen ? (pen.title || "Untitled pen") : "playground"), height: 520, libs: framework ? [framework] : [],
      explorer: !!pen, folder: pen && (pen.title || "Untitled pen"), focusMode: true, copyable: false }, files));
    $("#pgbox").appendChild(pg.el);
    const titleEl = $("#pj-title"), publicEl = $("#pj-public"), statusEl = $("#pj-status"), projectEl = $("#pj-project");
    // What's in the pen as last saved, so we can tell when there are unsaved changes
    const snapshot = () => JSON.stringify([pg.collect(), titleEl ? titleEl.value.trim() : "", publicEl ? publicEl.checked : false, framework]);
    let saved = pen && pen.id ? snapshot() : JSON.stringify([BLANK, "", false, framework]);
    const dirty = () => !!pen && snapshot() !== saved;
    // History (your own saved pens): the files as last saved mark changes with "M", and every save is a version
    if (pen && !pen.savedFiles) pen.savedFiles = pen.id ? Object.assign({}, files) : Object.assign({}, BLANK);
    if (pen) pg.setBaseline(pen.savedFiles);
    const keepsHistory = !!(pen && pen.id && mine);
    let versions = [], shownDirty = null, historyError = "";
    const when = (t) => new Date(t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    const restore = (v) => {
      pg.setFiles(Object.assign({}, BLANK, v.files));
      pg.run();
      persist();
      U.toast("Version restored. Press Save to keep it.", "ok");
    };
    // Code Diff Viewer: your code against any save. With unsaved edits it starts at the last save,
    // otherwise at the save before it, so you can still see (and undo) what the last save changed.
    const openChanges = () => {
      const clock = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" });
      const bases = sessionSnaps(pen.id).slice().reverse()
        .map((s) => ({ group: "This session", label: (s.kind === "opened" ? "When you opened it · " : "Saved · ") + clock(s.at), files: s.files }))
        .concat(versions.map((v, i) => ({ group: "Saved versions", label: when(v.savedAt) + (i === 0 ? " (last save)" : ""), files: v.files })));
      if (!bases.length) bases.push({ label: "Last save", files: pen.savedFiles });
      // Start at the newest snapshot that differs from your code: the last save if you have edits,
      // otherwise the one before it, so what you just saved is still there to see and undo
      const cur = pg.collect();
      const base = Math.max(0, bases.findIndex((b) => ["html", "css", "js"].some((k) => ((b.files || {})[k] || "") !== (cur[k] || ""))));
      Viewers.changes({
        mode, bases, base, right: cur,
        onRevert: (k, text) => { pg.setFiles({ [k]: text }); pg.run(); persist(); },
        onSave: () => save(),
      });
    };
    // Version History: every save, newest first
    const openHistory = (i = 0) => Viewers.history({
      mode, title: titleEl.value.trim() || pen.title, versions, selected: i,
      onRestore: restore,
      onClear: async () => { await window.Cloud.clearVersions(pen.id); versions = []; renderTimeline(true); },
    });
    const renderTimeline = (force) => {
      if (!keepsHistory) return;
      const d = dirty();
      if (!force && d === shownDirty) return;
      shownDirty = d;
      pg.setTimeline((d ? [{ label: "Unsaved changes", sub: "Open the diff viewer", current: true, onClick: openChanges }] : [])
        .concat(versions.map((v, i) => ({ label: when(v.savedAt), sub: i === 0 ? "Latest save" : "", onClick: () => openHistory(i) }))),
        historyError || "Each time you save, a version appears here");
    };
    const loadVersions = async () => {
      try { versions = await window.Cloud.listVersions(pen.id); historyError = ""; }
      catch (e) {
        console.warn("[cloud] history failed", e);
        historyError = e.code === "permission-denied" ? "History is blocked: publish the latest firestore.rules in Firebase" : "Couldn't load the history";
      }
      renderTimeline(true);
    };
    if (keepsHistory) { pg.setTimeline([], "Loading…"); loadVersions(); }
    if (keepsHistory && !sessionSnaps(pen.id).length) addSessionSnap(pen.id, "opened", pen.savedFiles);
    const persist = () => {
      if (pen) { if (statusEl) statusEl.textContent = dirty() ? "Unsaved changes" : ""; renderTimeline(); return; }
      try { localStorage.setItem("codeflow-pg-" + mode, JSON.stringify(pg.collect())); } catch (e) {}
    };
    // Re-render with the same pen and edits, e.g. after switching framework or saving a new pen
    const reopen = (fw) => { pendingPlayground = { mode, files: pg.collect(), libs: fw ? [fw] : [], pen: pen && Object.assign({}, pen, { title: titleEl.value.trim(), public: publicEl.checked }) }; playgroundPage(); };
    // Fill the "save into" menu with your projects (newest first)
    const fillProjects = async () => {
      const C = await cloudReady();
      if (!projectEl || !projectEl.isConnected || !C.user) return;
      const list = await C.listProjects().catch(() => []);
      projectEl.innerHTML = list.length
        ? list.map((p) => `<option value="${U.esc(p.id)}">📁 ${U.esc(p.title)}</option>`).join("")
        : `<option value="__new">📁 New project: My pens</option>`;
    };
    if (projectEl) fillProjects();
    pg.el.addEventListener("keyup", persist);
    pg.el.addEventListener("click", persist);
    main.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { persist(); playgroundPage(b.dataset.m); }));
    if ($("#framework")) $("#framework").addEventListener("change", (e) => {
      if (pen) return reopen(e.target.value);
      Prefs.set("pgFramework", e.target.value);
      persist(); playgroundPage(mode, e.target.value);
    });
    const save = async () => {
      const C = await cloudReady();
      if (!C.enabled) return U.toast("Saving pens isn't set up on this site yet");
      if (!C.user) { await C.signIn(); if (!C.user) return; await fillProjects(); }
      const btn = $("#pj-save");
      if (!btn || btn.disabled) return;
      const own = !!pen && pen.ownerId === C.user.uid && !!pen.projectId;
      let projectId = own ? pen.projectId : projectEl && projectEl.value;
      if (!projectId) { await fillProjects(); projectId = projectEl && projectEl.value; }
      if (!projectId) return U.toast("Choose a project to save into");
      if (pen && pen.id && own && !dirty()) { statusEl.textContent = "No changes to save"; return; }
      btn.disabled = true;
      statusEl.textContent = "Saving…";
      try {
        if (projectId === "__new") projectId = await C.createProject("My pens");
        const data = { id: pen && pen.id, ownerId: pen && pen.ownerId, projectId, title: titleEl.value.trim() || "Untitled pen", mode, libs: framework ? [framework] : [], files: Object.assign({}, pg.collect()), public: publicEl.checked };
        const id = await C.savePen(data);
        if (!pen || id !== pen.id) {
          // New pen (or a copy of someone else's): give it its own address without reloading the page
          const copied = !!(pen && pen.id);
          if (pen && pen.savedFiles) addSessionSnap(id, "opened", pen.savedFiles);
          addSessionSnap(id, "saved", data.files);
          pen = Object.assign(data, { id, ownerId: C.user.uid, ownerName: C.user.name, savedFiles: data.files });
          history.replaceState(null, "", "#/pen/" + id);
          U.toast(copied ? "Saved a copy to your project" : "Pen saved", "ok");
          return reopen(framework);
        }
        Object.assign(pen, data, { savedFiles: data.files });
        addSessionSnap(pen.id, "saved", data.files);
        saved = snapshot();
        pg.setBaseline(data.files);
        loadVersions();
        statusEl.textContent = "Saved ✓";
        $("#pj-share").hidden = !pen.public;
      } catch (e) {
        console.warn("[cloud] save failed", e);
        statusEl.textContent = "";
        U.toast(saveError(e), "bad");
      } finally { btn.disabled = false; }
    };
    if (titleEl) {
      $("#pj-save").addEventListener("click", save);
      titleEl.addEventListener("input", () => {
        const folder = pg.el.querySelector(".fx-folder");
        if (folder) folder.lastChild.textContent = titleEl.value.trim() || "Untitled pen";
        persist();
      });
      titleEl.addEventListener("keydown", (e) => { if (e.key === "Enter") save(); });
      publicEl.addEventListener("change", persist);
      $("#pj-share").addEventListener("click", () => U.copy(penLink(pen.id)));
      if ($("#pj-changes")) $("#pj-changes").addEventListener("click", openChanges);
      if ($("#pj-history")) $("#pj-history").addEventListener("click", () => openHistory(0));
      saveShortcut = save;
    }
    leaveWarning = dirty;
    if ($("#pg-back") && !pen) $("#pg-back").addEventListener("click", () => { persist(); restoreScroll = playgroundBack.scroll; });
    if ($("#tmpl")) $("#tmpl").addEventListener("click", () => { pg.setFiles(Object.assign({}, BLANK, TEMPLATES[mode])); pg.run(); persist(); });
  }

  /* ---------- Save a lesson playground's code as a pen ---------- */
  // Dialog: name the pen, pick one of your projects (or name a new one), save
  // What to tell someone whose save failed, by the Firestore error code
  function saveError(err) {
    const code = (err && err.code) || "";
    if (code === "timeout" || code === "unavailable") return "Couldn't save: the server didn't answer. Check your internet connection. If it still fails, the site's free daily Firebase limit may be used up (it resets each day).";
    if (code === "permission-denied") return "Firebase refused the save (permission denied). The site owner needs to publish the latest firestore.rules.";
    if (code === "unauthenticated") return "Your sign-in has expired. Sign out and in again, then save.";
    return "Couldn't save the pen" + (code ? " (" + code + ")" : "") + ". Please try again.";
  }

  async function copyToProject(pg) {
    const C = await cloudReady();
    if (!C.enabled) return U.toast("Saving pens isn't set up on this site yet");
    if (!C.user) { await C.signIn(); if (!C.user) return; }
    let projects;
    try { projects = await C.listProjects(); } catch (e) { console.warn("[cloud] list failed", e); return U.toast("Couldn't load your projects", "bad"); }
    const overlay = U.el(`<div class="stp-overlay"><form class="stp-dialog" role="dialog" aria-modal="true" aria-labelledby="stp-h">
        <h3 id="stp-h">📁 Save to a project</h3>
        <label>Pen name<input class="pj-title" name="penTitle" maxlength="100" value="${U.esc(pg.opts.penName || "Untitled pen")}"></label>
        <label>Project<select class="pj-select" name="project">
          ${projects.map((p) => `<option value="${U.esc(p.id)}">📁 ${U.esc(p.title)}</option>`).join("")}
          <option value="__new"${projects.length ? "" : " selected"}>＋ New project…</option>
        </select></label>
        <label class="stp-new"${projects.length ? " hidden" : ""}>New project name<input class="pj-title" name="newName" maxlength="100" placeholder="e.g. HTML practice"></label>
        <div class="stp-actions"><button type="button" class="btn ghost" data-close>Cancel</button><button class="btn primary">Save</button></div>
      </form></div>`);
    document.body.appendChild(overlay);
    const form = overlay.querySelector("form"), select = form.project, newRow = form.querySelector(".stp-new");
    const back = document.activeElement;
    const close = () => { overlay.remove(); document.removeEventListener("keydown", onKey, true); if (back && back.focus) back.focus(); };
    const onKey = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } };
    document.addEventListener("keydown", onKey, true);
    overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
    overlay.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));
    select.addEventListener("change", () => { newRow.hidden = select.value !== "__new"; if (!newRow.hidden) form.newName.focus(); });
    form.penTitle.focus();
    form.penTitle.select();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector(".btn.primary");
      btn.disabled = true;
      btn.textContent = "Saving…";
      try {
        let projectId = select.value, projectTitle = select.selectedOptions[0].textContent.replace(/^📁 /, "");
        if (projectId === "__new") {
          projectTitle = form.newName.value.trim() || "Untitled project";
          projectId = await C.createProject(projectTitle);
        }
        const files = pg.collect();
        const id = await C.savePen({
          projectId, title: form.penTitle.value.trim() || "Untitled pen", mode: pg.mode, libs: pg.mode === "web" ? pg.opts.libs || [] : [],
          files: { html: files.html, css: files.css, js: files.js }, public: false,
        });
        form.innerHTML = `<h3>✓ Saved</h3><p class="muted-note">“${U.esc(form.penTitle.value.trim() || "Untitled pen")}” is now in 📁 ${U.esc(projectTitle)}.</p>
          <div class="stp-actions"><button type="button" class="btn ghost" data-close>Done</button><a class="btn primary" href="#/pen/${encodeURIComponent(id)}">Open pen →</a></div>`;
        form.querySelector("[data-close]").addEventListener("click", close);
        form.querySelector("a").addEventListener("click", close);
        form.querySelector("a").focus();
      } catch (err) {
        console.warn("[cloud] copy to project failed", err);
        btn.disabled = false;
        btn.textContent = "Save";
        U.toast(saveError(err), "bad");
      }
    });
  }

  /* ---------- Projects (folders of pens) ---------- */
  // Shared start for the cloud pages: resolves to Cloud when signed in, otherwise shows why not and resolves to null
  async function signedInCloud(hash, what) {
    const C = await cloudReady();
    if (location.hash !== hash) return null;
    if (!C.enabled) { main.innerHTML = centerNote("📁", "Projects aren't available", "Saving projects isn't set up on this site yet."); return null; }
    if (!C.user) { main.innerHTML = centerNote("📁", "Sign in to see your projects", what, '<button class="btn primary" data-signin>Sign in with Google</button>'); bindSignIn(main); return null; }
    return C;
  }

  async function projectsPage() {
    renderSidebar();
    const hash = location.hash;
    main.innerHTML = `<div class="container"><h1 class="lesson-title">📁 My projects</h1><p class="muted-note">Loading…</p></div>`;
    const C = await signedInCloud(hash, "Projects are folders of pens: playgrounds saved to your account that you can open on any device.");
    if (!C) return;
    let list = [], pens = [], error = null;
    try { [list, pens] = await Promise.all([C.listProjects(), C.listPens()]); } catch (e) { console.warn("[cloud] list failed", e); error = e; }
    if (location.hash !== hash) return;
    const count = (id) => pens.filter((p) => p.projectId === id).length;
    main.innerHTML = `
      <div class="container">
        <h1 class="lesson-title">📁 My projects</h1>
        <p class="lesson-sub">Each project is a folder of pens. A pen is one playground (Web, JavaScript, React or Node) saved to your account.</p>
        <form class="pj-new" id="new-project">
          <input class="pj-title" id="new-title" maxlength="100" placeholder="New project name, e.g. Portfolio" aria-label="New project name">
          <button class="btn primary">+ New project</button>
        </form>
        ${error ? `<div class="empty-card"><p>${loadError(error, "your projects")}</p></div>` : list.length ? `<table class="list-table"><thead><tr><th>Project</th><th>Pens</th><th>Updated</th><th></th></tr></thead><tbody>
          ${list.map((p) => `<tr data-id="${U.esc(p.id)}" data-count="${count(p.id)}">
            <td><a href="#/projects/${encodeURIComponent(p.id)}"><strong>📁 ${U.esc(p.title)}</strong></a></td>
            <td>${count(p.id)}</td>
            <td>${shortDate(p.updatedAt)}</td>
            <td class="pj-actions"><button class="btn sm ghost" data-del style="color:var(--bad)">Delete</button></td>
          </tr>`).join("")}
          </tbody></table>`
        : `<div class="empty-card"><p>No projects yet. Name one above to create it, then add pens inside.</p></div>`}
      </div>`;
    $("#new-project").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("button");
      btn.disabled = true;
      try { location.hash = "#/projects/" + encodeURIComponent(await C.createProject($("#new-title").value.trim() || "Untitled project")); }
      catch (err) { console.warn("[cloud] create failed", err); btn.disabled = false; U.toast("Couldn't create the project" + (err.code ? " (" + err.code + ")" : ""), "bad"); }
    });
    main.querySelectorAll("tr[data-id]").forEach((row) => {
      const n = +row.dataset.count;
      confirmClick(row.querySelector("[data-del]"), n ? `Delete it and ${n} pen${n === 1 ? "" : "s"}?` : "Click again to delete", async () => {
        await C.deleteProject(row.dataset.id); row.remove(); U.toast("Project deleted");
      });
    });
  }

  // #/projects/{id}: one project and its pens
  async function projectPage(id) {
    renderSidebar();
    const hash = location.hash;
    main.innerHTML = `<div class="container"><div class="crumbs"><a href="#/projects">My projects</a></div><p class="muted-note">Loading…</p></div>`;
    const C = await signedInCloud(hash, "Sign in with Google to open this project.");
    if (!C) return;
    let p, pens, error = null;
    try { [p, pens] = await Promise.all([C.getProject(id), C.listPens()]); } catch (e) { console.warn("[cloud] load failed", e); error = e; }
    if (location.hash !== hash) return;
    if (!p) { main.innerHTML = centerNote("🔒", error ? "Couldn't open this project" : "Project not found", error ? loadError(error, "this project") : "It may have been deleted.", '<a class="btn" href="#/projects">My projects</a>'); return; }
    const list = (pens || []).filter((x) => x.projectId === id);
    main.innerHTML = `
      <div class="container">
        <div class="crumbs"><a href="#/projects">My projects</a> / <span>${U.esc(p.title)}</span></div>
        <div class="pj-head"><h1 class="lesson-title" id="pj-name">📁 ${U.esc(p.title)}</h1><button class="btn sm ghost" id="rename">✏️ Rename</button></div>
        <div class="filters"><span class="muted-note" style="align-self:center">New pen:</span>
          ${Object.keys(MODE_INFO).map((m) => `<a class="btn sm" href="#/projects/${encodeURIComponent(id)}/new/${m}">+ ${U.esc(MODE_INFO[m].label)}</a>`).join("")}</div>
        ${list.length ? `<table class="list-table"><thead><tr><th>Pen</th><th>Type</th><th>Updated</th><th></th></tr></thead><tbody>
          ${list.map((x) => `<tr data-id="${U.esc(x.id)}">
            <td><a href="#/pen/${encodeURIComponent(x.id)}"><strong>${U.esc(x.title)}</strong></a>${x.public ? ' <span class="tag ok">Public</span>' : ""}</td>
            <td>${modeLabel(x)}</td>
            <td>${shortDate(x.updatedAt)}</td>
            <td class="pj-actions">${x.public ? '<button class="btn sm ghost" data-copy>🔗 Link</button>' : ""}<button class="btn sm ghost" data-del style="color:var(--bad)">Delete</button></td>
          </tr>`).join("")}
          </tbody></table>`
        : `<div class="empty-card"><p>No pens in this project yet. Pick a type above to start a blank one.</p></div>`}
        <div class="pj-danger"><button class="btn sm ghost" id="del-project" style="color:var(--bad)">Delete project</button></div>
      </div>`;
    document.title = p.title + " · Codeflow Academy";
    $("#rename").addEventListener("click", () => {
      const h = $("#pj-name");
      h.innerHTML = `<input class="pj-title pj-rename" maxlength="100" aria-label="Project name" value="${U.esc(p.title)}">`;
      const input = h.querySelector("input");
      input.focus(); input.select();
      let done = false;
      const finish = async (keep) => {
        if (done) return;
        done = true;
        const title = input.value.trim();
        if (keep && title && title !== p.title) {
          try { await C.renameProject(id, title); p.title = title; U.toast("Project renamed", "ok"); }
          catch (e) { console.warn("[cloud] rename failed", e); U.toast("Couldn't rename the project", "bad"); }
        }
        h.textContent = "📁 " + p.title;
        main.querySelector(".crumbs span").textContent = p.title;
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") finish(true); else if (e.key === "Escape") finish(false); });
      input.addEventListener("blur", () => finish(true));
    });
    main.querySelectorAll("tr[data-id]").forEach((row) => {
      const copy = row.querySelector("[data-copy]");
      if (copy) copy.addEventListener("click", () => U.copy(penLink(row.dataset.id)));
      confirmClick(row.querySelector("[data-del]"), "Click again to delete", async () => { await C.deletePen(row.dataset.id); row.remove(); U.toast("Pen deleted"); });
    });
    confirmClick($("#del-project"), list.length ? `Click again: deletes ${list.length} pen${list.length === 1 ? "" : "s"} too` : "Click again to delete", async () => {
      await C.deleteProject(id); U.toast("Project deleted"); location.hash = "#/projects";
    });
  }

  // #/projects/{id}/new/{mode}: a blank pen that's saved into that project
  async function newPenPage(projectId, mode) {
    if (!MODE_INFO[mode]) return notFound();
    renderSidebar();
    window.scrollTo(0, 0);
    main.innerHTML = `<div class="container"><p class="muted-note">Loading…</p></div>`;
    const C = await signedInCloud(location.hash, "Sign in with Google to add pens to your projects.");
    if (!C) return;
    pendingPlayground = { mode, files: Object.assign({}, BLANK), libs: [], pen: { projectId, ownerId: C.user.uid } };
    playgroundPage();
  }

  // #/pen/{id}: open a saved pen (yours, or someone's public one)
  async function penPage(id) {
    renderSidebar();
    main.innerHTML = `<div class="container"><p class="muted-note">Loading pen…</p></div>`;
    const hash = location.hash;
    const C = await cloudReady();
    const p = C.enabled ? await C.getPen(id).catch(() => null) : null;
    if (location.hash !== hash) return;
    if (!p) {
      main.innerHTML = centerNote("🔒", "Pen not found", `It may have been deleted, or it's private${C.user ? "" : ". If it's yours, sign in to open it"}.`,
        (C.enabled && !C.user ? '<button class="btn primary" data-signin>Sign in with Google</button>' : "") + '<a class="btn" href="#/playground">Open playground</a>');
      bindSignIn(main);
      return;
    }
    pendingPlayground = { mode: p.mode, files: p.files, libs: p.libs, pen: p };
    playgroundPage();
    document.title = p.title + " · Codeflow Academy";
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
        <p class="muted-note" style="margin-top:10px">${(() => {
          const C = window.Cloud;
          if (C && C.user) return `Synced to your Google account (${U.esc(C.user.email || C.user.name)}), so it follows you to any device you sign in on.`;
          if (C && C.enabled) return `Progress is stored in this browser. <a href="#" data-signin>Sign in with Google</a> to keep it in your account and sync it across devices.`;
          return "Progress is stored only in this browser. Export it to move to another device.";
        })()}</p>
      </div>`;
    bindSignIn(main);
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
    saveShortcut = leaveWarning = null;
    Teach.leave();
    if (!p0) home();
    else if (p0 === "course") coursePage(p1);
    else if (p0 === "lesson") lessonPage(p1, p2, p3 != null ? +p3 : null);
    else if (p0 === "practice") practicePage();
    else if (p0 === "quiz") p1 ? examPage(p1) : quizIndex();
    else if (p0 === "playground") playgroundPage(p1);
    else if (p0 === "progress") progressPage();
    else if (p0 === "projects") !p1 ? projectsPage() : p2 === "new" ? newPenPage(p1, p3) : projectPage(p1);
    else if (p0 === "pen" && p1) penPage(p1);
    else if (Teach.handles(p0)) Teach.route(parts);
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

  // Pages that only display progress can be redrawn safely when it changes underneath them
  function showsProgressOnly() {
    const [p0, p1] = location.hash.slice(1).split("/").filter(Boolean);
    return !p0 || p0 === "course" || p0 === "practice" || p0 === "progress" || (p0 === "quiz" && !p1);
  }

  function setupCloud() {
    window.addEventListener("auth", () => {
      renderAuth();
      if (!window.Cloud.enabled) document.querySelectorAll(".pj-bar").forEach((b) => b.remove());
      const h = location.hash;
      if (h === "#/progress" || (h.startsWith("#/projects") && !h.includes("/new/")) || /^#\/(classes|teach|assignment)/.test(h)) { restoreScroll = window.scrollY; route(); }
      else updateNav();
    });
    // Progress merged in from another device, or cleared on sign-out
    window.addEventListener("progress", (e) => {
      const src = e.detail && e.detail.source;
      if ((src === "remote" || src === "signout") && showsProgressOnly()) { restoreScroll = window.scrollY; route(); }
    });
    document.addEventListener("click", (e) => {
      const menu = $("#auth-menu");
      if (menu && !menu.hidden && !e.target.closest("#auth")) { menu.hidden = true; $("#avatar").setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", (e) => {
      if (saveShortcut && (e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "s") { e.preventDefault(); saveShortcut(); }
    }, true);
    window.addEventListener("beforeunload", (e) => { if (leaveWarning && leaveWarning()) e.preventDefault(); });
  }

  function init() {
    setupTheme();
    setupSearch();
    updateTop();
    setupCloud();
    window.addEventListener("progress", updateTop);
    window.addEventListener("hashchange", route);
    setupMenu();
    route();
  }

  // The top sidebar links depend on who's signed in (Teach is for teachers); refresh just them
  function updateNav() {
    const group = sidebar.querySelector(".nav-group");
    if (group) group.outerHTML = topNav();
  }

  return {
    init,
    copyToProject,
    // Used by js/teach.js
    renderSidebar: () => renderSidebar(),
    cloudReady,
    bindSignIn,
    centerNote,
    confirmClick,
    shortDate,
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
