/* ==========================================================
   Core: course registry, utilities, progress store
   ========================================================== */

window.COURSES = [];
window.addCourse = function (course) { window.COURSES.push(course); };

/* ---------- Utilities ---------- */
const U = {
  esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },

  /* Inline markdown: `code`, **bold**, *italic*, [link](url) */
  inline(s) {
    const codes = [];
    let out = U.esc(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    out = out
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => '<a href="' + u + '"' + (/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "") + ">" + t + "</a>");
    return out.replace(/\u0000(\d+)\u0000/g, (_, i) => "<code>" + codes[i] + "</code>");
  },

  /* Block markdown: paragraphs, ## / ### headings, - lists, 1. lists, | tables | */
  md(src) {
    if (!src) return "";
    const lines = String(src).replace(/^\n+|\s+$/g, "").split("\n");
    let html = "", para = [], list = null, table = null;
    const flushPara = () => { if (para.length) { html += "<p>" + U.inline(para.join(" ")) + "</p>"; para = []; } };
    const flushList = () => { if (list) { html += "<" + list.type + ">" + list.items.map((i) => "<li>" + U.inline(i) + "</li>").join("") + "</" + list.type + ">"; list = null; } };
    const flushTable = () => {
      if (!table) return;
      const rows = table.filter((r) => !/^\s*\|?\s*:?-{2,}/.test(r)).map((r) => r.replace(/^\s*\||\|\s*$/g, "").split("|").map((c) => c.trim()));
      html += "<table><thead><tr>" + rows[0].map((c) => "<th>" + U.inline(c) + "</th>").join("") + "</tr></thead><tbody>" +
        rows.slice(1).map((r) => "<tr>" + r.map((c) => "<td>" + U.inline(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
      table = null;
    };
    const flushAll = () => { flushPara(); flushList(); flushTable(); };
    for (const raw of lines) {
      const line = raw.trim();
      let m;
      if (!line) { flushAll(); continue; }
      if (line.startsWith("|")) { flushPara(); flushList(); (table = table || []).push(line); continue; }
      if ((m = line.match(/^(#{2,4})\s+(.*)/))) { flushAll(); const n = m[1].length; html += "<h" + n + ">" + U.inline(m[2]) + "</h" + n + ">"; continue; }
      if ((m = line.match(/^[-*]\s+(.*)/))) { flushPara(); flushTable(); if (!list || list.type !== "ul") { flushList(); list = { type: "ul", items: [] }; } list.items.push(m[1]); continue; }
      if ((m = line.match(/^\d+\.\s+(.*)/))) { flushPara(); flushTable(); if (!list || list.type !== "ol") { flushList(); list = { type: "ol", items: [] }; } list.items.push(m[1]); continue; }
      if (list) { list.items[list.items.length - 1] += " " + line; continue; }
      flushTable();
      para.push(line);
    }
    flushAll();
    return html;
  },

  el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  },

  highlight(target, code, lang) {
    const modes = { html: "htmlmixed", css: "css", js: "javascript", javascript: "javascript", jsx: "jsx", ts: "jsx", tsx: "jsx", json: { name: "javascript", json: true }, bash: null, text: null };
    const mode = lang in modes ? modes[lang] : "javascript";
    if (window.CodeMirror && CodeMirror.runMode && mode) {
      target.innerHTML = "";
      target.classList.add("cm-s-cf");
      CodeMirror.runMode(code, mode, target);
    } else {
      target.textContent = code;
    }
  },

  toast(msg, kind) {
    let box = document.querySelector(".toasts");
    if (!box) { box = document.createElement("div"); box.className = "toasts"; document.body.appendChild(box); }
    const t = document.createElement("div");
    t.className = "toast " + (kind || "");
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity .3s"; setTimeout(() => t.remove(), 300); }, 2600);
  },

  confetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#7c5cff", "#22d3ee", "#22c55e", "#f59e0b", "#f43f5e", "#e879f9"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("i");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 1.6 + Math.random() * 1.6 + "s";
      c.style.animationDelay = Math.random() * 0.4 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  },

  shuffle(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  },

  copy(text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => U.toast("Copied to clipboard"), () => U.toast("Copy failed"));
  },
};

/* ---------- UI preferences (per-browser conveniences) ---------- */
const Prefs = (() => {
  const KEY = "codeflow-prefs-v1";
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  return {
    get: (k) => prefs[k],
    set(k, v) { prefs[k] = v; try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} },
  };
})();

/* ---------- Progress store (localStorage; js/cloud.js syncs it to Firestore when signed in) ---------- */
const Store = (() => {
  const KEY = "codeflow-progress-v1";
  const DRAFTS = "codeflow-drafts-v1";
  const blank = () => ({ lessons: {}, quizzes: {}, challenges: {}, xp: 0, days: [], last: null });
  let data = blank();
  try { data = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  let drafts = {};
  try { drafts = JSON.parse(localStorage.getItem(DRAFTS)) || {}; } catch (e) {}

  // `source` tells listeners (the cloud sync) where a change came from: "local", "remote", "reset" or "signout"
  const save = (source = "local") => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    window.dispatchEvent(new CustomEvent("progress", { detail: { source } }));
  };
  const saveDrafts = () => {
    try { localStorage.setItem(DRAFTS, JSON.stringify(drafts)); } catch (e) {}
    window.dispatchEvent(new CustomEvent("drafts"));
  };
  const today = () => new Date().toISOString().slice(0, 10);
  const touch = () => { const d = today(); if (!data.days.includes(d)) { data.days.push(d); data.days = data.days.slice(-90); } };
  const addXP = (n, why) => { if (n <= 0) return; data.xp += n; touch(); U.toast("+" + n + " XP · " + why, "ok"); };

  return {
    get data() { return data; },
    isLessonDone: (k) => !!data.lessons[k],
    completeLesson(k) { if (data.lessons[k]) return false; data.lessons[k] = Date.now(); addXP(20, "Lesson complete"); save(); return true; },
    quiz: (id) => data.quizzes[id],
    saveQuiz(id, score, total) {
      const prev = data.quizzes[id];
      const gained = Math.max(0, score - (prev ? prev.score : 0)) * 5;
      if (!prev || score >= prev.score) data.quizzes[id] = { score, total, at: Date.now() };
      addXP(gained, "Quiz " + score + "/" + total);
      touch(); save();
    },
    isChallengeDone: (id) => !!data.challenges[id],
    completeChallenge(id) { if (data.challenges[id]) return false; data.challenges[id] = Date.now(); addXP(30, "Challenge solved"); save(); return true; },
    // Take back a solve (and its XP) when the AI check flags the code
    revokeChallenge(id) { if (!data.challenges[id]) return false; delete data.challenges[id]; data.xp = Math.max(0, data.xp - 30); save(); return true; },
    setLast(k) { data.last = k; touch(); save(); },
    streak() {
      const set = new Set(data.days);
      let n = 0;
      const d = new Date();
      if (!set.has(today())) d.setDate(d.getDate() - 1);
      while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    level() { return Math.floor(data.xp / 200) + 1; },
    blank,
    get drafts() { return drafts; },
    draft: (id) => drafts[id],
    saveDraft(id, files) { drafts[id] = files; saveDrafts(); },
    clearDraft(id) { delete drafts[id]; saveDrafts(); },
    // Swap in progress and drafts wholesale (cloud merge on sign-in, clearing on sign-out)
    replace(d, dr, source) {
      data = Object.assign(blank(), d);
      drafts = dr || {};
      try { localStorage.setItem(DRAFTS, JSON.stringify(drafts)); } catch (e) {}
      save(source);
    },
    reset() { data = blank(); drafts = {}; try { localStorage.removeItem(DRAFTS); } catch (e) {} save("reset"); },
  };
})();
