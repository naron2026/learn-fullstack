/* ==========================================================
   AI tutor (browser side). Talks to api/tutor.js, which holds the API keys.
   Defines the global Tutor:
     Tutor.available()                 true when the site can reach the tutor (served over http(s), Firebase on)
     Tutor.explainButton(pg, text)     the "Explain" button the playground adds to console errors
     Tutor.setActive(pg)               the playground the student ran last (its code goes along with chat questions)
     Tutor.openChat()                  opens the chat panel (also the "🤖 Ask tutor" button, bottom right)
   Signed-out students see a "Sign in to use the AI tutor" card with a Google sign-in button instead.
   The chat is hidden during exams and assignments.
   Set window.TUTOR_ENDPOINT before this file loads to use a tutor hosted somewhere else.
   ========================================================== */

const Tutor = (() => {
  const endpoint = window.TUTOR_ENDPOINT || "/api/tutor";
  const memo = new Map(); // same error explanation in this visit → same answer, without using up the quota

  const available = () => /^https?:$/.test(location.protocol) && !!(window.Cloud && window.Cloud.enabled);
  const signedIn = () => !!(window.Cloud && window.Cloud.user);

  // Shown instead of an answer when nobody is signed in
  const signInCard = (compact) => `<div class="tutor-signin${compact ? " compact" : ""}">
      ${compact ? "" : '<div class="tutor-lock">🔒</div>'}
      <p><b>Sign in to use the AI tutor</b></p>
      <p>The tutor is free. Sign in with your Google account first, so it knows who is asking (each student has a daily number of questions).</p>
      <button type="button" class="btn sm primary" data-signin>Sign in with Google</button>
    </div>`;
  // Opens Google sign-in; resolves to true once signed in
  async function signIn() {
    await window.Cloud.signIn();
    return signedIn();
  }
  // No chat while being tested: exams (#/quiz/<id>) and class assignments
  const chatAllowed = () => available() && !/^#\/(quiz\/[^/]+|assignment)/.test(location.hash);

  // The lesson the student is on (from the URL): its title, the concepts taught up to it and its text
  function lessonContext() {
    const m = location.hash.match(/^#\/lesson\/([^/]+)\/([^/]+)/);
    const c = m && COURSES.find((x) => x.id === m[1]);
    const l = c && c.lessons.find((x) => x.id === m[2]);
    if (!l) return { key: location.hash.split("/")[1] || "home", lesson: "Free playground", concepts: "", lessonText: "" };
    // The last dozen lessons are what matters for "don't use what they haven't learned", and keep the request small
    const concepts = AIReview.concepts(c.id + "/" + l.id).split("\n").slice(-12).join("\n");
    const lessonText = l.blocks.filter((b) => b.type === "text" && b.md).map((b) => b.md).join("\n\n");
    return { key: c.id + "/" + l.id, lesson: (c.short || c.title) + " › " + l.title, concepts, lessonText };
  }

  // The code of a playground, with its file names and task
  function codeContext(pg) {
    if (!pg) return {};
    if (pg.collect) pg.collect();
    const fileNames = {};
    pg.info.tabs.forEach(([k, name]) => { fileNames[k] = name; });
    return { mode: pg.mode, files: pg.files, fileNames, task: pg.opts.brief || pg.opts.prompt || "" };
  }

  // Markdown with ``` fences: code blocks are escaped and shown as <pre>, the rest goes through U.md
  function render(text) {
    return String(text).split(/```[\w-]*\n?/).map((part, i) => (i % 2 ? `<pre><code>${U.esc(stripLineNumbers(part.replace(/\n$/, "")))}</code></pre>` : U.md(part))).join("");
  }

  // The tutor sees the student's code as "  3| code" and sometimes copies those labels into its examples
  function stripLineNumbers(code) {
    const lines = code.split("\n");
    return lines.filter((l) => l.trim()).every((l) => /^\s*\d+\| ?/.test(l)) ? lines.map((l) => l.replace(/^\s*\d+\| ?/, "")).join("\n") : code;
  }

  // Sends a question and calls onText(fullTextSoFar) as the answer streams in. Resolves to the full answer.
  async function ask(payload, onText, useMemo) {
    const key = JSON.stringify(payload);
    if (useMemo && memo.has(key)) { onText(memo.get(key)); return memo.get(key); }

    if (!signedIn()) { const e = new Error("Sign in with Google to use the AI tutor."); e.code = "signin"; throw e; }
    const token = await window.Cloud.idToken();
    let r;
    try {
      r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      throw new Error("The AI tutor isn't reachable. Check your internet connection and try again.");
    }
    if (!r.ok) {
      let msg = null;
      try { msg = (await r.json()).error; } catch (e) {}
      // No JSON error from api/tutor.js: the endpoint isn't running on this server at all
      if (!msg && [404, 405, 501].includes(r.status)) {
        msg = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
          ? `The AI tutor server isn't running here (HTTP ${r.status}). A plain static server can't run api/tutor.js: start the site with "npx vercel dev" instead.`
          : `The AI tutor isn't deployed on this site (HTTP ${r.status}). Make sure the api/ folder is deployed to Vercel.`;
      }
      throw new Error(msg || `The AI tutor isn't reachable right now (HTTP ${r.status}).`);
    }
    const left = r.headers.get("X-Tutor-Remaining");
    const reader = r.body.getReader(), decoder = new TextDecoder();
    let text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      onText(text);
    }
    if (left != null && +left <= 3) U.toast(`${left} tutor question${+left === 1 ? "" : "s"} left today`);
    if (useMemo) memo.set(key, text);
    return text;
  }

  /* ---------- "Explain" on console errors ---------- */

  function explainButton(pg, errorText) {
    const btn = U.el(`<button class="tutor-btn" title="Ask the AI tutor what this error means">🤖 Explain</button>`);
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      // One answer box per error: asking again reuses it instead of stacking a new one
      const line = btn.closest(".log");
      let box = line.nextElementSibling;
      if (!box || !box.classList.contains("tutor")) {
        box = U.el(`<div class="log tutor"><div class="tutor-head">🤖 Tutor</div><div class="tutor-body prose"></div></div>`);
        line.after(box);
      }
      const body = box.querySelector(".tutor-body");
      if (!signedIn()) {
        body.innerHTML = signInCard(true);
        body.querySelector("[data-signin]").addEventListener("click", async (ev) => {
          ev.stopPropagation();
          if (await signIn()) btn.click(); // signed in: ask straight away
        });
        return;
      }
      body.innerHTML = '<span class="tutor-wait">Thinking…</span>';
      btn.disabled = true;
      const ctx = lessonContext();
      const payload = Object.assign({ kind: "error", error: errorText, lesson: ctx.lesson, concepts: ctx.concepts }, codeContext(pg));
      try {
        const answer = await ask(payload, (text) => { body.innerHTML = render(text); }, true);
        btn.remove();
        if (chatAllowed()) {
          const more = U.el(`<button class="tutor-more">💬 Ask a follow-up question</button>`);
          more.addEventListener("click", (ev) => {
            ev.stopPropagation();
            active = pg;
            openChat([
              { role: "user", content: "My code printed this error: " + errorText + "\nWhat does it mean?" },
              { role: "assistant", content: answer },
            ]);
          });
          box.appendChild(more);
        }
      } catch (err) {
        body.innerHTML = `<span class="tutor-err">${U.esc(err.message)}</span>`;
        btn.disabled = false;
        btn.textContent = "🤖 Try again";
      }
    });
    return btn;
  }

  /* ---------- Chat panel ---------- */

  let active = null;     // playground run last
  let panel = null, fab = null;
  let history = [];      // [{ role: "user" | "assistant", content }]
  let chatKey = null;    // the lesson the conversation is about
  let busy = false;

  const setActive = (pg) => { active = pg; };

  // The playground whose code goes along with a question: the one run last, else the first on the page
  function currentPlayground() {
    if (active && document.body.contains(active.el)) return active;
    const el = document.querySelector("#main .pg, .pg");
    return (el && el.playground) || null;
  }

  const SUGGESTIONS = [
    "Explain this lesson in simple words",
    "What does my code do, line by line?",
    "Give me a small exercise to practice",
    "Quiz me with one question about this lesson",
  ];

  function build() {
    fab = U.el(`<button class="tutor-fab" hidden title="Ask the AI tutor about this lesson or your code">🤖 <span>Ask tutor</span></button>`);
    panel = U.el(`
      <section class="tchat" hidden role="dialog" aria-label="AI tutor chat">
        <header class="tchat-head">
          <div class="tchat-title"><b>🤖 AI Tutor</b><small class="tchat-lesson"></small></div>
          <button class="tchat-icon" data-act="new" title="Start a new chat">↺</button>
          <button class="tchat-icon" data-act="close" title="Close (Esc)" aria-label="Close">✕</button>
        </header>
        <div class="tchat-msgs" aria-live="polite"></div>
        <form class="tchat-form">
          <textarea rows="2" placeholder="Ask about this lesson or your code…" aria-label="Your question"></textarea>
          <div class="tchat-row">
            <label class="tchat-code" title="Send the code from the playground you ran last, so the tutor can see it"><input type="checkbox" checked> Include my code</label>
            <button class="btn sm primary" type="submit">Send ➤</button>
          </div>
        </form>
      </section>`);
    document.body.append(fab, panel);

    const input = panel.querySelector("textarea");
    fab.addEventListener("click", () => openChat());
    panel.querySelector('[data-act="close"]').addEventListener("click", closeChat);
    panel.querySelector('[data-act="new"]').addEventListener("click", () => { if (!busy) { history = []; drawAll(); input.focus(); } });
    panel.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); }
    });
    input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 140) + "px"; });
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") closeChat(); });
    panel.querySelector(".tchat-msgs").addEventListener("click", async (e) => {
      const s = e.target.closest("[data-suggest]");
      if (s) send(s.dataset.suggest);
      if (e.target.closest("[data-signin]") && (await signIn())) { drawAll(); input.focus(); }
    });
    refresh();
  }

  function bubble(m) {
    return m.role === "user"
      ? `<div class="tchat-msg user">${U.esc(m.content)}</div>`
      : `<div class="tchat-msg bot prose">${render(m.content)}</div>`;
  }

  function drawAll() {
    const box = panel.querySelector(".tchat-msgs");
    const ctx = lessonContext();
    panel.querySelector(".tchat-lesson").textContent = ctx.lesson;
    const form = panel.querySelector(".tchat-form");
    form.hidden = !signedIn();
    if (!signedIn()) { box.innerHTML = signInCard(false); return; }
    box.innerHTML = history.length
      ? history.map(bubble).join("")
      : `<div class="tchat-msg bot prose"><p>Hi! I'm your coding tutor. Ask me anything about <b>${U.esc(ctx.lesson)}</b> or your code. I'll explain things and give hints, but I won't write your challenge answers for you. 😉</p></div>
         <div class="tchat-suggest">${SUGGESTIONS.map((s) => `<button type="button" data-suggest="${U.esc(s)}">${U.esc(s)}</button>`).join("")}</div>`;
    box.scrollTop = box.scrollHeight;
  }

  function openChat(seed) {
    if (!panel) return;
    const key = lessonContext().key;
    if (seed) history = seed.slice();
    else if (key !== chatKey) history = []; // a new lesson starts a new conversation
    chatKey = key;
    panel.hidden = false;
    fab.hidden = true;
    document.body.classList.remove("tutor-fab-on");
    drawAll();
    if (signedIn()) panel.querySelector("textarea").focus();
  }

  function closeChat() {
    panel.hidden = true;
    refresh();
  }

  async function send(text) {
    text = String(text || "").trim();
    if (!text || busy) return;
    if (!signedIn()) { drawAll(); return; }
    const input = panel.querySelector("textarea");
    const box = panel.querySelector(".tchat-msgs");
    input.value = "";
    input.style.height = "";
    history.push({ role: "user", content: text });
    drawAll();
    const reply = U.el(`<div class="tchat-msg bot prose"><span class="tutor-wait">Thinking…</span></div>`);
    box.appendChild(reply);
    box.scrollTop = box.scrollHeight;
    busy = true;
    panel.classList.add("busy");

    const ctx = lessonContext();
    const includeCode = panel.querySelector(".tchat-code input").checked;
    const payload = Object.assign(
      { kind: "chat", history, includeCode, lesson: ctx.lesson, concepts: ctx.concepts, lessonText: ctx.lessonText },
      includeCode ? codeContext(currentPlayground()) : {}
    );
    try {
      const answer = await ask(payload, (t) => {
        const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
        reply.innerHTML = render(t);
        if (atBottom) box.scrollTop = box.scrollHeight;
      });
      history.push({ role: "assistant", content: answer });
    } catch (err) {
      history.pop(); // not answered: take the question back so it can be sent again
      input.value = text;
      if (err.code === "signin") { drawAll(); return; }
      reply.classList.add("error");
      reply.innerHTML = `<span class="tutor-err">${U.esc(err.message)}</span>`;
    } finally {
      busy = false;
      panel.classList.remove("busy");
      input.focus();
    }
  }

  // Shows or hides the button and panel for the current page and sign-in state
  function refresh() {
    if (!fab) return;
    const ok = chatAllowed();
    if (!ok) panel.hidden = true;
    fab.hidden = !ok || !panel.hidden;
    document.body.classList.toggle("tutor-fab-on", !fab.hidden); // moves toast messages up, above the button
    if (ok && !panel.hidden && lessonContext().key !== chatKey && !busy) openChat();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  window.addEventListener("hashchange", () => setTimeout(refresh));
  window.addEventListener("auth", () => { refresh(); if (panel && !panel.hidden && !busy) drawAll(); });

  return { available, explainButton, ask, setActive, openChat };
})();
