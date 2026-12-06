/* ==========================================================
   Playground — code editor + live preview + console
   ========================================================== */

const MODE_INFO = {
  web: { tabs: [["html", "index.html"], ["css", "style.css"], ["js", "script.js"]], preview: true, label: "Web" },
  js: { tabs: [["js", "script.js"]], preview: false, label: "JavaScript" },
  react: { tabs: [["js", "App.jsx"]], preview: true, label: "React" },
  node: { tabs: [["js", "index.js"]], preview: false, label: "Node.js (simulated)" },
};
const CM_MODES = { html: "htmlmixed", css: "css", js: "javascript" };

// Breakpoint names and min-widths (px) shown next to the preview size
const PREVIEW_BREAKPOINTS = {
  tailwind: [["sm", 640], ["md", 768], ["lg", 1024], ["xl", 1280], ["2xl", 1536]],
  bootstrap: [["sm", 576], ["md", 768], ["lg", 992], ["xl", 1200], ["xxl", 1400]],
};

// Prettier, loaded on first use; each tab is formatted with its language's parser (babel handles JSX)
const PRETTIER_CDN = "https://cdn.jsdelivr.net/npm/prettier@3.3.3/";
const PRETTIER_PARSERS = { html: "html", css: "css", js: "babel" };
const loadPrettier = () => Widgets.loadScript(PRETTIER_CDN + "standalone.js")
  .then(() => Promise.all(["html", "postcss", "babel", "estree"].map((p) => Widgets.loadScript(PRETTIER_CDN + "plugins/" + p + ".js"))))
  .then(() => window.prettier);

/* ---------- Autocomplete ---------- */
// JS suggestions come from this list instead of the real window, so learners
// don't see this site's own globals. Values are real objects so "console." etc. work.
const HINT_GLOBALS = (() => {
  const g = {};
  ["console", "document", "window", "Math", "JSON", "Array", "Object", "String", "Number", "Boolean", "Date",
    "Promise", "Map", "Set", "Error", "RegExp", "localStorage", "navigator", "location", "Intl"].forEach((k) => { g[k] = window[k]; });
  ["alert", "prompt", "confirm", "fetch", "setTimeout", "setInterval", "clearTimeout", "clearInterval",
    "parseInt", "parseFloat", "isNaN", "structuredClone", "requestAnimationFrame", "addEventListener"].forEach((k) => { g[k] = window[k]; });
  return g;
})();
const HINT_EXTRA = {
  react: ["React", "useState", "useEffect", "useRef", "useMemo", "useCallback", "useContext", "useReducer", "createContext", "Fragment"],
  node: ["require", "module", "exports", "process", "Buffer", "__dirname", "__filename", "request"],
};

// JavaScript snippets, as in VS Code: type the trigger, pick it, and the cursor lands at "|"
const JS_SNIPPETS = [
  { trigger: "log", body: "console.log('|')" },
];
const snippetHint = ({ trigger, body }) => ({
  text: body.replace("|", ""),
  hint(cm, data) {
    cm.replaceRange(this.text, data.from, data.to, "complete");
    cm.setCursor(CodeMirror.Pos(data.from.line, data.from.ch + body.indexOf("|")));
  },
  render(el) { el.innerHTML = `<b>${trigger}</b><span class="hint-snip">${U.esc(this.text)}</span>`; },
});

// Names declared or used in this editor's JavaScript (variables, functions, parameters) that start
// with what's being typed, like VS Code's suggestions from your own code, then matching snippets.
// Not after a "." (properties).
function codeWords(cm, cur) {
  const inner = cm.getModeAt(cur).name;
  if (inner !== "javascript" && inner !== "jsx") return null;
  const tok = cm.getTokenAt(cur);
  const typed = tok.string.slice(0, cur.ch - tok.start);
  if (!/^[A-Za-z_$][\w$]*$/.test(typed)) return null;
  if (tok.start > 0 && cm.getLine(cur.line).charAt(tok.start - 1) === ".") return null;
  const lower = typed.toLowerCase(), names = new Set();
  for (let ln = 0; ln < cm.lineCount(); ln++) {
    for (const t of cm.getLineTokens(ln)) {
      if (ln === cur.line && t.start === tok.start) continue; // the word being typed
      if (/\b(def|variable(-[23])?)\b/.test(t.type || "") && t.string.toLowerCase().startsWith(lower)) names.add(t.string);
    }
  }
  const list = [...names].filter((n) => n !== typed).sort()
    .concat(JS_SNIPPETS.filter((sn) => sn.trigger.startsWith(lower)).map(snippetHint));
  return list.length ? { list, from: CodeMirror.Pos(cur.line, tok.start), to: CodeMirror.Pos(cur.line, tok.end) } : null;
}

// Ask each hint helper for the mode under the cursor (html/css/js inside <style>/<script> too).
// In JavaScript your own names come first, then the built-in ones.
function smartHint(cm, options) {
  const cur = cm.getCursor();
  const words = codeWords(cm, cur);
  const same = (a, b) => a.line === b.line && a.ch === b.ch;
  for (const helper of cm.getHelpers(cur, "hint")) {
    let res = helper(cm, options);
    if (words && (!res || !res.list.length)) res = Object.assign({}, words, { list: words.list.slice() });
    else if (words && same(res.from, words.from)) res.list = words.list.concat(res.list.filter((h) => !words.list.includes(typeof h === "string" ? h : h.text)));
    if (!res || !res.list.length) continue;
    const typed = cm.getRange(res.from, res.to);
    // A list showing only what's already typed would swallow Enter, so drop exact matches
    res.list = res.list.filter((h) => (typeof h === "string" ? h : h.text) !== typed);
    return res.list.length ? res : null;
  }
  return words;
}

/* ---------- Syntax errors (red squiggles, message on hover) ---------- */
function lintOption(lang, mode) {
  if (typeof Lint === "undefined") return false;
  if (mode === "react") return false; // JSX isn't plain JavaScript; the preview reports errors instead
  const check = { html: Lint.html, css: Lint.css, js: Lint.js }[lang];
  return check ? { getAnnotations: (text) => check(text), delay: 700 } : false;
}

function setupAutocomplete(cm, mode) {
  const globalScope = Object.assign(Object.create(null), HINT_GLOBALS); // no "constructor" etc. from Object.prototype
  (HINT_EXTRA[mode] || []).forEach((k) => { if (!(k in globalScope)) globalScope[k] = undefined; });
  cm.setOption("hintOptions", { hint: smartHint, completeSingle: false, globalScope });
  const show = () => cm.showHint();
  cm.on("inputRead", (cm, change) => {
    if (cm.state.completionActive || change.origin !== "+input") return;
    const ch = change.text[change.text.length - 1].slice(-1);
    if (!ch) return;
    const cur = cm.getCursor();
    const token = cm.getTokenAt(cur);
    if (/comment/.test(token.type || "")) return;
    const inner = cm.getModeAt(cur);
    const kind = inner.helperType || inner.name;
    if (kind === "html" || kind === "xml") {
      // Only inside a tag ("<di", "<a hr"), not while typing page text
      if (/<[^>]*$/.test(cm.getLine(cur.line).slice(0, cur.ch)) && /[\w<\s"=-]/.test(ch)) show();
    } else if (kind === "css") {
      if (/[\w-]/.test(ch)) show();
    } else if (/string/.test(token.type || "")) {
      return;
    } else if (/[A-Za-z_$.]/.test(ch)) {
      show();
    }
  });
}

function makeEditor(parent, value, lang, mode, onChange, onRun) {
  if (window.CodeMirror) {
    const cmMode = mode === "react" ? "jsx" : CM_MODES[lang];
    const cm = CodeMirror(parent, {
      value,
      mode: cmMode,
      theme: "cf",
      lineNumbers: true,
      tabSize: 2,
      indentUnit: 2,
      lineWrapping: true,
      autoCloseBrackets: true,
      matchBrackets: true,
      autoCloseTags: lang === "html" || mode === "react",
      emmet: { mark: true, preview: true, markTagPairs: true, autoRenameTags: true },
      lint: lintOption(lang, mode),
      extraKeys: {
        "Ctrl-Enter": onRun,
        "Cmd-Enter": onRun,
        Tab: (c) => {
          // Expand an Emmet abbreviation (ul>li*3) if one is being typed, otherwise indent
          const emmet = CodeMirror.commands.emmetExpandAbbreviation;
          if (emmet && emmet(c) !== CodeMirror.Pass) return;
          if (c.somethingSelected()) c.indentSelection("add"); else c.replaceSelection("  ");
        },
        Enter: "emmetInsertLineBreak",
        Esc: "emmetResetAbbreviation",
        "Shift-Tab": (c) => c.indentSelection("subtract"),
        "Ctrl-Space": (c) => c.showHint && c.showHint(),
        // Comment out the line or selection (or uncomment it), in the language under the cursor
        "Cmd-/": (c) => c.toggleComment && c.toggleComment(),
        "Ctrl-/": (c) => c.toggleComment && c.toggleComment(),
      },
    });
    cm.on("change", onChange);
    if (cm.showHint) setupAutocomplete(cm, mode);
    ColorSwatches.attach(cm);
    // replace: new content that keeps the cursor line and scroll position (and can be undone)
    const replace = (v) => { const c = cm.getCursor(), sc = cm.getScrollInfo(); cm.setValue(v); cm.setCursor(c); cm.scrollTo(sc.left, sc.top); };
    return { get: () => cm.getValue(), set: (v) => cm.setValue(v), replace, refresh: () => cm.refresh(), focus: () => cm.focus() };
  }
  const ta = document.createElement("textarea");
  ta.className = "fallback-editor";
  ta.spellcheck = false;
  ta.value = value;
  ta.addEventListener("input", onChange);
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const s = ta.selectionStart;
      ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(ta.selectionEnd);
      ta.selectionStart = ta.selectionEnd = s + 2;
      onChange();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onRun(); }
  });
  parent.appendChild(ta);
  return { get: () => ta.value, set: (v) => { ta.value = v; }, replace: (v) => { ta.value = v; onChange(); }, refresh() {}, focus: () => ta.focus() };
}

/* ---------- Line diff (used by the viewers in js/viewers.js) ---------- */
// Rows of { t: " " | "-" | "+", s: line, a: old line number, b: new line number }, removals before additions
function lineDiff(a, b) {
  const A = a ? a.split("\n") : [], B = b ? b.split("\n") : [];
  let s = 0;
  while (s < A.length && s < B.length && A[s] === B[s]) s++;
  let ea = A.length, eb = B.length;
  while (ea > s && eb > s && A[ea - 1] === B[eb - 1]) { ea--; eb--; }
  const out = [];
  for (let i = 0; i < s; i++) out.push({ t: " ", s: A[i], a: i + 1, b: i + 1 });
  const X = A.slice(s, ea), Y = B.slice(s, eb), n = X.length, m = Y.length;
  if (n * m > 4e6) {
    // Too big to line up: everything in between counts as replaced
    X.forEach((x, i) => out.push({ t: "-", s: x, a: s + i + 1 }));
    Y.forEach((y, j) => out.push({ t: "+", s: y, b: s + j + 1 }));
  } else {
    // Longest common subsequence of lines
    const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = X[i] === Y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && X[i] === Y[j]) { out.push({ t: " ", s: X[i], a: s + i + 1, b: s + j + 1 }); i++; j++; }
      else if (i < n && (j === m || dp[i + 1][j] >= dp[i][j + 1])) { out.push({ t: "-", s: X[i], a: s + i + 1 }); i++; }
      else { out.push({ t: "+", s: Y[j], b: s + j + 1 }); j++; }
    }
  }
  for (let k = 0; k < A.length - ea; k++) out.push({ t: " ", s: A[ea + k], a: ea + k + 1, b: eb + k + 1 });
  return out;
}

class Playground {
  /**
   * opts: { mode, html, css, js, title, height, tests, onTests, draftId, autorun, live, extraButtons, explorer, folder }
   * explorer: list the files in a VS Code-style sidebar (named `folder`) instead of tabs
   * focusMode: offer a "Focus" button that makes the playground fill the browser window
   * copyable: false hides the "Save" button that copies the code into one of your projects (named `penName`)
   * testsEl: a challenge's test list, shown in a popover from the header's 'Tests' button while expanded
   * tutor: false hides the AI tutor's "Explain" button on console errors (assignments, live games)
   */
  constructor(opts) {
    this.opts = opts;
    this.mode = opts.mode || "web";
    this.info = MODE_INFO[this.mode];
    this.initial = { html: opts.html || "", css: opts.css || "", js: opts.js || "" };
    const draft = opts.draftId && Store.draft(opts.draftId);
    this.files = Object.assign({}, this.initial, draft || {});
    this.editors = {};
    this.runId = null;
    this.hasRun = false;
    this.build();
  }

  build() {
    const o = this.opts, info = this.info;
    const tabs = o.explorer
      ? ""
      : info.tabs.length > 1
      ? info.tabs.map(([k, name], i) => `<button class="pg-tab${i === 0 ? " active" : ""}" data-tab="${k}">${name}</button>`).join("")
      : `<span class="pg-tab active">${info.tabs[0][1]}</span>`;
    this.el = U.el(`
      <div class="pg">
        <div class="pg-head">
          <span class="pg-title">${U.esc(o.title || "Try it yourself")}</span>
          ${this.libs().map((l) => Sandbox.CSS_LIBS[l] ? `<span class="pg-lib pg-lib-${l}">${Sandbox.CSS_LIBS[l].label}</span>` : "").join("")}
          <div class="pg-tabs">${tabs}</div>
          <span class="sp"></span>
          ${o.focusMode ? '<button class="btn sm ghost pg-focus" data-act="focus" aria-pressed="false" title="Focus mode: fill the browser window (Esc to exit)">⛶ Focus</button>' : ""}
          ${info.preview ? '<span class="pg-size" title="Preview size: the width your media queries respond to" aria-live="polite"></span>' : ""}
          ${o.explorer || o.copyable === false || (window.Cloud && !window.Cloud.enabled) ? "" : '<button class="btn sm ghost" data-act="copy-to-project" title="Save a copy of this code as a pen in one of your projects">📁 Save</button>'}
          <button class="btn sm ghost" data-act="reset" title="Reset code">↺ Reset</button>
          <button class="btn sm ${o.tests ? "" : "primary"}" data-act="run">▶ Run</button>
          ${o.brief ? '<button class="btn sm ghost pg-pop-btn" data-act="pop" data-pop="task" aria-expanded="false" aria-haspopup="dialog" title="Show the task">📋 Task</button>' : ""}
          ${o.testsEl ? `<button class="btn sm ghost pg-pop-btn pg-tests-btn" data-act="pop" data-pop="tests" aria-expanded="false" aria-haspopup="dialog" title="Show the tests and their results">🧪 Tests <span class="pg-tests-count">0/${(o.tests || []).length}</span></button>` : ""}
          ${o.onCheck ? '<button class="btn sm primary pg-check" data-act="check">✓ Run tests</button>' : ""}
          <button class="btn sm ghost pg-expand" data-act="expand" title="Expand to full screen (⌘/Ctrl + Shift + Enter)" aria-label="Expand to full screen" aria-keyshortcuts="Control+Shift+Enter Meta+Shift+Enter">⤢</button>
        </div>
        <div class="pg-body">
          <div class="pg-editor"></div>
          <div class="pg-gutter" role="separator" aria-orientation="vertical" aria-label="Resize code and preview" tabindex="0" title="Drag to resize · double-click to reset"></div>
          <div class="pg-output">
            ${info.preview ? '<div class="pg-preview"></div><div class="pg-cresize" role="separator" aria-orientation="horizontal" aria-label="Resize console" tabindex="0" title="Drag to resize the console · double-click to reset"></div>' : ""}
            <div class="pg-console ${info.preview ? "" : "full"}">
              <div class="pg-console-head">${info.preview
                ? '<button class="pg-console-toggle" data-act="toggle-console" aria-expanded="true"><span class="chev">▾</span>Console<span class="pg-badge" hidden></span></button>'
                : "<span>Console</span>"}<button data-act="clear">Clear</button></div>
              <div class="pg-logs"><div class="log-empty">Output appears here. Press Run ▶</div></div>
            </div>
          </div>
        </div>
        <div class="pg-vresize" role="separator" aria-orientation="horizontal" aria-label="Resize height" tabindex="0" title="Drag to resize height · double-click to reset"><span class="pg-hint">⌘/Ctrl + Enter run · ⌘/Ctrl + Shift + F format<span class="pg-hint-fs"> · ⌘/Ctrl + Shift + Enter full screen</span></span></div>
      </div>`);
    this.el.playground = this; // lets the AI tutor find the code of a playground on the page
    if (o.brief || o.testsEl) this.setupPopovers();
    const h = o.height || (this.mode === "web" ? 320 : 300);
    const edWrap = this.el.querySelector(".pg-editor");
    edWrap.style.height = h + "px";
    if (o.explorer) {
      // Sidebar icon, as on VS Code's "Toggle Primary Side Bar" button
      const toggle = (label) => `<button class="fx-toggle" data-act="files" title="${label} (⌘/Ctrl + B)" aria-label="${label}" aria-keyshortcuts="Control+B Meta+B">
        <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="11" rx="1.5" fill="none" stroke="currentColor"/><rect x="2" y="3" width="4" height="10" fill="currentColor" opacity=".55"/></svg></button>`;
      edWrap.classList.add("with-explorer");
      edWrap.appendChild(U.el(`<nav class="pg-explorer" aria-label="Files">
        <div class="fx-head"><span>Explorer</span>${toggle("Hide explorer")}</div>
        <div class="fx-folder"><span class="fx-caret">▾</span>${U.esc(o.folder || "files")}</div>
        ${info.tabs.map(([k, name], i) => `<button class="fx-file${i === 0 ? " active" : ""}" data-tab="${k}">${this.fileIcon(k)}${name}</button>`).join("")}
        <div class="fx-section" hidden>
          <button class="fx-folder fx-sec-head" data-act="toggle-timeline" aria-expanded="${!Prefs.get("timelineClosed")}"><span class="fx-caret">${Prefs.get("timelineClosed") ? "▸" : "▾"}</span>Timeline</button>
          <div class="fx-tl"${Prefs.get("timelineClosed") ? " hidden" : ""}></div>
        </div>
      </nav>`));
      edWrap.appendChild(U.el(`<div class="fx-bar">${toggle("Show explorer")}<div class="fx-tabs" role="tablist" aria-label="Open files"></div></div>`));
      this.openTabs = [];
      if (Prefs.get("explorerHidden")) this.setExplorer(false, false);
    }
    const output = this.el.querySelector(".pg-output");
    output.style.height = h + "px";
    const cons = this.el.querySelector(".pg-console");
    if (info.preview) cons.style.height = Math.round(h * (Prefs.get("consoleShare") || 0.34)) + "px";
    this.logs = this.el.querySelector(".pg-logs");
    this.previewBox = this.el.querySelector(".pg-preview");
    if (this.previewBox) this.watchSize();
    this.consoleEl = cons;
    this.badge = this.el.querySelector(".pg-badge");
    this.unread = 0;
    if (info.preview && Prefs.get("consoleCollapsed")) this.setConsoleCollapsed(true, false);
    this.setupSplit();
    this.setupHeightResize(h);
    if (info.preview) this.setupConsoleResize();

    let debounce;
    const onChange = (cm, change) => {
      if (o.onEdit) o.onEdit(change, cm);
      this.collect();
      this.markChanges();
      if (o.draftId) Store.saveDraft(o.draftId, this.files);
      if (o.live !== false && this.mode === "web" && !this.formatting) {
        clearTimeout(debounce);
        debounce = setTimeout(() => this.run(), 700);
      }
    };
    info.tabs.forEach(([k], i) => {
      const box = document.createElement("div");
      box.className = "ed" + (i === 0 ? " active" : "");
      box.dataset.ed = k;
      edWrap.appendChild(box);
      this.editors[k] = makeEditor(box, this.files[k] || "", k, this.mode, onChange, () => this.run(true));
    });
    if (this.mode === "web") {
      const firstNonEmpty = info.tabs.find(([k]) => this.files[k] && this.files[k].trim());
      if (firstNonEmpty) this.showTab(firstNonEmpty[0]);
    }
    if (o.explorer && !this.openTabs.length) this.showTab(info.tabs[0][0]);

    // ⌘/Ctrl + Shift + F anywhere in this playground formats the code with Prettier
    this.el.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() !== "f" || !e.shiftKey || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      e.stopPropagation();
      this.format();
    });
    // As in VS Code: ⌘/Ctrl + B shows or hides the explorer, ⌘/Ctrl + P jumps to a file
    if (o.explorer) this.el.addEventListener("keydown", (e) => {
      if (e.shiftKey || e.altKey || !(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLowerCase();
      if (key === "b") this.setExplorer(this.el.classList.contains("no-explorer"), true);
      else if (key === "p") this.quickOpen();
      else return;
      e.preventDefault();
    });
    // ⌘/Ctrl + Shift + Enter anywhere in this playground toggles full screen
    this.el.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || !e.shiftKey || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      e.stopPropagation();
      if (this.expanded) this.collapse(); else this.expand();
      const ed = this.el.querySelector(".pg-editor > .ed.active .CodeMirror");
      if (ed && ed.CodeMirror) setTimeout(() => ed.CodeMirror.focus(), 0);
    });

    this.el.addEventListener("click", (e) => {
      const t = e.target.closest("[data-tab],[data-act]");
      if (!t) return;
      if (t.dataset.tab) this.showTab(t.dataset.tab);
      else if (t.dataset.act === "run") this.run(true);
      else if (t.dataset.act === "clear") this.clearConsole();
      else if (t.dataset.act === "reset") this.reset();
      else if (t.dataset.act === "check") o.onCheck();
      else if (t.dataset.act === "pop") this.setPop(this.openPop === t.dataset.pop ? null : t.dataset.pop);
      else if (t.dataset.act === "toggle-console") this.setConsoleCollapsed(!this.consoleEl.classList.contains("collapsed"), true);
      else if (t.dataset.act === "expand") (this.expanded ? this.collapse() : this.expand());
      else if (t.dataset.act === "copy-to-project") App.copyToProject(this);
      else if (t.dataset.act === "focus") this.setFocus(!this.focused);
      else if (t.dataset.act === "files") this.setExplorer(this.el.classList.contains("no-explorer"), true);
      else if (t.dataset.act === "close-tab") this.closeTab(t.dataset.k);
      else if (t.dataset.act === "timeline") this.timeline[+t.dataset.tl].onClick();
      else if (t.dataset.act === "toggle-timeline") {
        const list = this.el.querySelector(".fx-tl");
        list.hidden = !list.hidden;
        t.setAttribute("aria-expanded", String(!list.hidden));
        t.querySelector(".fx-caret").textContent = list.hidden ? "▸" : "▾";
        Prefs.set("timelineClosed", list.hidden);
      }
    });

    // Editors are built while detached, so CodeMirror must re-measure once visible.
    // Run lazily on first view too.
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      io.disconnect();
      for (const k in this.editors) this.editors[k].refresh();
      if (o.autorun !== false && !this.hasRun) this.run();
    }, { rootMargin: "200px" });
    setTimeout(() => io.observe(this.el), 50);
  }

  /* ---------- Full-screen modal ---------- */
  // The playground element itself moves into the modal, so code, undo history and tabs carry over.
  expand() {
    if (this.expanded) return;
    this.expanded = true;
    this.placeholder = document.createElement("div");
    this.placeholder.style.height = this.el.offsetHeight + "px";
    this.el.replaceWith(this.placeholder);
    this.modal = U.el(`<div class="pg-modal" role="dialog" aria-modal="true" aria-label="Expanded code editor"><div class="pg-modal-inner"></div></div>`);
    this.modal.firstChild.appendChild(this.el);
    // A challenge's test list moves into a popover under the header's "🧪 Tests" button, so it takes
    // no room from the editor and is there when wanted
    if (this.opts.testsEl) {
      this.testsHome = document.createComment("tests");
      this.opts.testsEl.replaceWith(this.testsHome);
      this.pops.tests.appendChild(this.opts.testsEl);
    }
    this.modal.addEventListener("mousedown", (e) => { if (e.target === this.modal) this.collapse(); });
    document.body.appendChild(this.modal);
    document.body.classList.add("modal-open");
    this.el.classList.add("expanded");
    this.setExpandButton("✕", "Close full screen (Esc or ⌘/Ctrl + Shift + Enter)");
    this._onKey = (e) => {
      if (e.key !== "Escape") return;
      // Let Esc close an open suggestion list / Emmet preview first
      if (document.querySelector(".CodeMirror-hints, .emmet-abbreviation-preview, .cp, .fx-quick, .stp-overlay, .dv-overlay")) return;
      e.preventDefault();
      if (this.openPop) this.setPop(null); // Esc closes an open Task / Tests popover first
      else this.collapse();
    };
    this._onHash = () => this.collapse();
    document.addEventListener("keydown", this._onKey, true);
    window.addEventListener("hashchange", this._onHash);
    this.afterMove();
    const active = this.el.querySelector("[data-tab].active");
    const ed = this.editors[active ? active.dataset.tab : this.info.tabs[0][0]];
    if (ed) ed.focus();
  }

  collapse() {
    if (!this.expanded) return;
    this.expanded = false;
    document.removeEventListener("keydown", this._onKey, true);
    window.removeEventListener("hashchange", this._onHash);
    this.el.classList.remove("expanded");
    this.setPop(null);
    if (this.testsHome) {
      this.testsHome.replaceWith(this.opts.testsEl);
      this.testsHome = null;
    }
    this.placeholder.replaceWith(this.el);
    this.modal.remove();
    document.body.classList.remove("modal-open");
    this.setExpandButton("⤢", "Expand to full screen (⌘/Ctrl + Shift + Enter)");
    this.afterMove();
    this.el.querySelector(".pg-expand").focus({ preventScroll: true });
  }

  /* ---------- Task and Tests popovers (expanded playground) ---------- */
  // Header buttons that open the task and the test list over the editor, one at a time, so neither
  // takes room from the code while you work
  setupPopovers() {
    const head = this.el.querySelector(".pg-head");
    this.pops = {};
    this.openPop = null;
    if (this.opts.brief) {
      this.pops.task = U.el(`<div class="pg-pop pg-task-pop" role="dialog" aria-label="Task" hidden><div class="pg-pop-title">📋 Task</div><div class="prose">${U.md(this.opts.brief)}</div></div>`);
    }
    if (this.opts.testsEl) {
      this.pops.tests = U.el(`<div class="pg-pop pg-tests-pop" role="dialog" aria-label="Tests" hidden></div>`);
      // The button shows the "x / n passing" count of the test list, coloured by the result
      const btn = head.querySelector(".pg-tests-btn");
      const count = this.opts.testsEl.querySelector(".tcount");
      const sync = () => {
        const m = (count ? count.textContent : "").match(/(\d+)\s*\/\s*(\d+)/);
        if (!m) return;
        btn.querySelector(".pg-tests-count").textContent = m[1] + "/" + m[2];
        const ran = !!this.opts.testsEl.querySelector(".test.pass, .test.fail");
        const ok = m[1] === m[2] && !/AI/.test(count.textContent);
        btn.classList.toggle("all-pass", ran && ok);
        btn.classList.toggle("some-fail", ran && !ok);
      };
      if (count) new MutationObserver(sync).observe(count, { childList: true, characterData: true, subtree: true });
    }
    Object.values(this.pops).forEach((pop) => head.appendChild(pop));
    // Clicking anywhere outside the open popover and its button closes it
    this._onDocDown = (e) => {
      const pop = this.pops[this.openPop];
      const btn = this.el.querySelector(`.pg-pop-btn[data-pop="${this.openPop}"]`);
      if (pop && !pop.contains(e.target) && !(btn && btn.contains(e.target))) this.setPop(null);
    };
    // Clicks inside the preview happen in its iframe and never reach this page; the page loses focus
    // to the iframe instead, so close then
    this._onBlur = () => setTimeout(() => {
      const a = document.activeElement;
      if (a && a.tagName === "IFRAME") this.setPop(null);
    });
  }

  // Opens one popover by name ("task" or "tests"), or closes them all with null
  setPop(name) {
    if (!this.pops) return;
    if (name && !this.pops[name]) name = null;
    this.openPop = name;
    for (const k in this.pops) this.pops[k].hidden = k !== name;
    this.el.querySelectorAll(".pg-pop-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.pop === name);
      b.setAttribute("aria-expanded", String(b.dataset.pop === name));
    });
    document.removeEventListener("mousedown", this._onDocDown, true);
    window.removeEventListener("blur", this._onBlur);
    if (name) {
      document.addEventListener("mousedown", this._onDocDown, true);
      window.addEventListener("blur", this._onBlur);
    }
  }

  /* ---------- Focus mode ---------- */
  // Fills the browser window in place (no modal and no DOM move, so the preview doesn't reload)
  setFocus(on) {
    if (on === !!this.focused) return;
    if (on && this.expanded) this.collapse();
    this.focused = on;
    this.el.classList.toggle("focus", on);
    document.body.classList.toggle("modal-open", on);
    const btn = this.el.querySelector(".pg-focus");
    btn.textContent = on ? "✕ Exit focus" : "⛶ Focus";
    btn.setAttribute("aria-pressed", String(on));
    if (on) {
      this._onFocusKey = (e) => {
        if (e.key !== "Escape" || document.querySelector(".CodeMirror-hints, .emmet-abbreviation-preview, .cp, .fx-quick, .stp-overlay, .dv-overlay")) return;
        e.preventDefault(); this.setFocus(false);
      };
      this._onFocusHash = () => this.setFocus(false);
      document.addEventListener("keydown", this._onFocusKey, true);
      window.addEventListener("hashchange", this._onFocusHash);
    } else {
      document.removeEventListener("keydown", this._onFocusKey, true);
      window.removeEventListener("hashchange", this._onFocusHash);
    }
    for (const k in this.editors) this.editors[k].refresh();
    const active = this.el.querySelector("[data-tab].active");
    const ed = this.editors[active ? active.dataset.tab : this.info.tabs[0][0]];
    if (ed) ed.focus();
  }

  setExpandButton(icon, label) {
    const b = this.el.querySelector(".pg-expand");
    b.textContent = icon;
    b.title = label;
    b.setAttribute("aria-label", label);
  }

  // Moving an iframe in the DOM reloads it, and CodeMirror must re-measure its new size.
  // Done synchronously so a click right after (e.g. Run tests) can't be overtaken by this re-run.
  afterMove() {
    for (const k in this.editors) this.editors[k].refresh();
    if (this.hasRun) this.run(this.lastWithTests);
  }

  /* ---------- Collapsible console ---------- */
  setConsoleCollapsed(collapsed, remember) {
    this.consoleEl.classList.toggle("collapsed", collapsed);
    const toggle = this.el.querySelector(".pg-console-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", String(!collapsed));
    if (!collapsed) { this.unread = 0; this.updateBadge(); }
    if (remember) Prefs.set("consoleCollapsed", collapsed);
  }

  updateBadge(isError) {
    if (!this.badge) return;
    this.badge.hidden = !this.unread;
    this.badge.textContent = this.unread > 99 ? "99+" : this.unread;
    if (isError) this.badge.classList.add("error");
    if (!this.unread) this.badge.classList.remove("error");
  }

  /* ---------- Draggable split between code and output ---------- */
  setupSplit() {
    const body = this.el.querySelector(".pg-body");
    const gutter = this.el.querySelector(".pg-gutter");
    const MIN = 15, MAX = 85;
    const apply = (pct, remember) => {
      pct = Math.min(MAX, Math.max(MIN, pct));
      body.style.setProperty("--split", pct + "%");
      gutter.setAttribute("aria-valuenow", Math.round(pct));
      this.split = pct;
      if (remember) Prefs.set("split", pct);
    };
    apply(Prefs.get("split") || 50);
    let raf = 0;
    const refresh = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { for (const k in this.editors) this.editors[k].refresh(); }); };

    gutter.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      gutter.setPointerCapture(e.pointerId);
      // Iframes would swallow pointer events mid-drag
      this.el.classList.add("resizing");
      const rect = body.getBoundingClientRect();
      const move = (ev) => { apply(((ev.clientX - rect.left) / rect.width) * 100); refresh(); };
      const up = () => {
        gutter.removeEventListener("pointermove", move);
        gutter.removeEventListener("pointerup", up);
        gutter.removeEventListener("pointercancel", up);
        this.el.classList.remove("resizing");
        apply(this.split, true);
        refresh();
      };
      gutter.addEventListener("pointermove", move);
      gutter.addEventListener("pointerup", up);
      gutter.addEventListener("pointercancel", up);
    });
    gutter.addEventListener("dblclick", () => { apply(50, true); refresh(); });
    gutter.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 10 : 5;
      if (e.key === "ArrowLeft") apply(this.split - step, true);
      else if (e.key === "ArrowRight") apply(this.split + step, true);
      else if (e.key === "Home") apply(MIN, true);
      else if (e.key === "End") apply(MAX, true);
      else return;
      e.preventDefault();
      refresh();
    });
  }

  // Bottom handle: drag to make the playground taller; its starting height is the minimum
  setupHeightResize(minH) {
    const handle = this.el.querySelector(".pg-vresize");
    const edWrap = this.el.querySelector(".pg-editor"), output = this.el.querySelector(".pg-output");
    const MAX = 2000;
    let h = minH, raf = 0;
    const apply = (px) => {
      h = Math.round(Math.min(MAX, Math.max(minH, px)));
      edWrap.style.height = output.style.height = h + "px";
      handle.setAttribute("aria-valuenow", h);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { for (const k in this.editors) this.editors[k].refresh(); });
    };
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      this.el.classList.add("resizing", "resizing-v");
      // On narrow screens code and output are stacked, so both grow with the drag
      const share = output.offsetTop > edWrap.offsetTop ? 2 : 1;
      const startY = e.clientY, startH = h;
      const move = (ev) => apply(startH + (ev.clientY - startY) / share);
      const up = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        this.el.classList.remove("resizing", "resizing-v");
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });
    handle.addEventListener("dblclick", () => apply(minH));
    handle.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 120 : 40;
      if (e.key === "ArrowDown") apply(h + step);
      else if (e.key === "ArrowUp") apply(h - step);
      else if (e.key === "Home") apply(minH);
      else return;
      e.preventDefault();
    });
  }

  // Handle between preview and console: drag up for a taller console, down for a shorter one.
  // The size is remembered as a share of the output height, so it suits every playground.
  setupConsoleResize() {
    const handle = this.el.querySelector(".pg-cresize");
    const output = this.el.querySelector(".pg-output"), cons = this.consoleEl;
    const MIN = 64, DEFAULT = 0.34;
    const apply = (px, remember) => {
      const total = output.clientHeight;
      px = Math.round(Math.min(total - 168, Math.max(MIN, px))); // the preview keeps its 160px minimum
      cons.style.height = px + "px";
      handle.setAttribute("aria-valuenow", px);
      if (remember && total) Prefs.set("consoleShare", +(px / total).toFixed(3));
    };
    const open = () => { if (cons.classList.contains("collapsed")) this.setConsoleCollapsed(false, true); };
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      open();
      // Iframes would swallow pointer events mid-drag
      this.el.classList.add("resizing", "resizing-v");
      const startY = e.clientY, startH = cons.offsetHeight;
      const move = (ev) => apply(startH - (ev.clientY - startY));
      const up = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        this.el.classList.remove("resizing", "resizing-v");
        apply(cons.offsetHeight, true);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });
    handle.addEventListener("dblclick", () => { open(); apply(output.clientHeight * DEFAULT, true); });
    handle.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 80 : 24;
      if (e.key === "ArrowUp") { open(); apply(cons.offsetHeight + step, true); }
      else if (e.key === "ArrowDown") apply(cons.offsetHeight - step, true);
      else return;
      e.preventDefault();
    });
  }

  showTab(k) {
    if (this.openTabs && !this.openTabs.includes(k)) { this.openTabs.push(k); this.renderTabs(); }
    this.el.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === k));
    this.el.querySelectorAll(".pg-editor > .ed").forEach((b) => b.classList.toggle("active", b.dataset.ed === k));
    if (this.editors[k]) this.editors[k].refresh();
  }

  /* ---------- Explorer and editor tabs (opts.explorer) ---------- */
  fileIcon(k) {
    return `<span class="fx-ico fx-${k}">${{ html: "&lt;&gt;", css: "#", js: this.mode === "react" ? "⚛" : "JS" }[k]}</span>`;
  }

  // Tabs for the files opened from the explorer; the last one can't be closed
  renderTabs() {
    const names = Object.fromEntries(this.info.tabs);
    const active = this.el.querySelector(".fx-file.active");
    this.el.querySelector(".fx-tabs").innerHTML = this.openTabs.map((k) => `
      <div class="fx-tab${active && active.dataset.tab === k ? " active" : ""}" data-tab="${k}" role="tab">
        ${this.fileIcon(k)}<span>${names[k]}</span>
        ${this.openTabs.length > 1 ? `<button class="fx-close" data-act="close-tab" data-k="${k}" title="Close" aria-label="Close ${names[k]}">×</button>` : ""}
      </div>`).join("");
    this.markChanges();
  }

  /* ---------- Changes and history (pens) ---------- */
  // The files as last saved; files that differ get VS Code's "M" in the explorer and tabs
  setBaseline(files) {
    this.baseline = Object.assign({ html: "", css: "", js: "" }, files);
    this.markChanges();
  }

  markChanges() {
    if (!this.baseline) return;
    this.collect();
    this.el.querySelectorAll(".fx-file, .fx-tab").forEach((b) => {
      const k = b.dataset.tab;
      b.classList.toggle("modified", (this.files[k] || "") !== (this.baseline[k] || ""));
    });
  }

  // Timeline section under the files: [{ label, sub, current, onClick }]
  setTimeline(items, empty) {
    const sec = this.el.querySelector(".fx-section");
    if (!sec) return;
    sec.hidden = false;
    this.timeline = items;
    sec.querySelector(".fx-tl").innerHTML = items.length
      ? items.map((it, i) => `<button class="fx-tl-item${it.current ? " current" : ""}" data-act="timeline" data-tl="${i}"><span class="fx-tl-dot"></span><span class="fx-tl-text"><span>${U.esc(it.label)}</span>${it.sub ? `<small>${U.esc(it.sub)}</small>` : ""}</span></button>`).join("")
      : `<div class="fx-tl-empty">${U.esc(empty || "")}</div>`;
  }


  closeTab(k) {
    const i = this.openTabs.indexOf(k);
    if (i < 0 || this.openTabs.length < 2) return;
    this.openTabs.splice(i, 1);
    const wasActive = this.el.querySelector(".fx-file.active").dataset.tab === k;
    this.renderTabs();
    this.showTab(wasActive ? this.openTabs[Math.max(0, i - 1)] : this.el.querySelector(".fx-file.active").dataset.tab);
  }

  // ⌘/Ctrl + P "Go to file": type to filter (letters in order, so "scj" finds script.js), Enter opens
  quickOpen() {
    if (this.el.querySelector(".fx-quick")) return;
    const box = U.el(`<div class="fx-quick" role="dialog" aria-label="Go to file">
      <input placeholder="Search files by name" aria-label="Search files by name" spellcheck="false" autocomplete="off">
      <div class="fx-quick-list" role="listbox"></div></div>`);
    this.el.querySelector(".pg-editor").appendChild(box);
    const input = box.querySelector("input"), list = box.querySelector(".fx-quick-list");
    const current = this.el.querySelector(".fx-file.active").dataset.tab;
    let items = [], sel = 0;
    const render = () => {
      const q = input.value.trim().toLowerCase();
      items = this.info.tabs.filter(([, name]) => { let i = 0; for (const c of name.toLowerCase()) if (c === q[i]) i++; return i === q.length; });
      // With nothing typed the file you're in goes last, so ⌘P then Enter switches to another file
      if (!q) items.sort((a, b) => (a[0] === current) - (b[0] === current));
      sel = 0;
      list.innerHTML = items.map(([k, name], i) => `<div class="fx-quick-item${i === sel ? " active" : ""}" data-k="${k}" role="option" aria-selected="${i === sel}">${this.fileIcon(k)}${name}</div>`).join("")
        || '<div class="fx-quick-empty">No matching files</div>';
    };
    const move = (d) => {
      if (!items.length) return;
      sel = (sel + d + items.length) % items.length;
      list.querySelectorAll(".fx-quick-item").forEach((el, i) => { el.classList.toggle("active", i === sel); el.setAttribute("aria-selected", i === sel); });
    };
    let closed = false;
    const close = (k) => {
      if (closed) return;
      closed = true;
      box.remove();
      if (k) this.showTab(k);
      const ed = this.editors[k || current];
      if (ed) ed.focus();
    };
    input.addEventListener("input", render);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") move(e.key === "ArrowDown" ? 1 : -1);
      else if (e.key === "Enter") close(items[sel] && items[sel][0]);
      else if (e.key === "Escape") close();
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    input.addEventListener("blur", () => close());
    list.addEventListener("mousedown", (e) => e.preventDefault()); // keep focus in the box while clicking
    list.addEventListener("click", (e) => { const it = e.target.closest(".fx-quick-item"); if (it) close(it.dataset.k); });
    render();
    input.focus();
  }

  setExplorer(open, remember) {
    this.el.classList.toggle("no-explorer", !open);
    if (remember) Prefs.set("explorerHidden", !open);
    for (const k in this.editors) this.editors[k].refresh();
  }

  collect() {
    for (const k in this.editors) this.files[k] = this.editors[k].get();
    return this.files;
  }

  setFiles(files) {
    Object.assign(this.files, files);
    for (const k in this.editors) if (k in files) this.editors[k].set(files[k] || "");
    if (this.opts.draftId) Store.saveDraft(this.opts.draftId, this.files);
    this.markChanges();
  }

  reset() {
    this.setFiles(Object.assign({}, this.initial));
    if (this.opts.draftId) Store.clearDraft(this.opts.draftId);
    if (this.opts.onReset) this.opts.onReset();
    this.run();
  }

  // CSS libraries in the preview: React always has Tailwind (see Sandbox), web mode has what it asks for
  libs() { return this.mode === "react" ? ["tailwind"] : this.opts.libs || []; }

  // Shows the preview's size (what media queries see) and the breakpoint it's in, live while resizing
  watchSize() {
    const label = this.el.querySelector(".pg-size");
    const libs = this.libs();
    const points = libs.includes("tailwind") ? PREVIEW_BREAKPOINTS.tailwind : libs.includes("bootstrap") ? PREVIEW_BREAKPOINTS.bootstrap : null;
    let fade;
    new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width), h = Math.round(entry.contentRect.height);
      if (!w) return;
      const bp = points && points.filter(([, min]) => w >= min).pop();
      label.innerHTML = `${w} × ${h}<small>px</small>` + (points ? ` <b>${bp ? bp[0] : "base"}</b>` : "");
      label.classList.add("live");
      clearTimeout(fade);
      fade = setTimeout(() => label.classList.remove("live"), 900);
    }).observe(this.previewBox);
  }

  // Formats every tab with Prettier; a tab with a syntax error is left as it is
  async format() {
    let prettier;
    try { prettier = await loadPrettier(); } catch (e) { U.toast("Prettier couldn't load (are you offline?)", "bad"); return; }
    const failed = [];
    for (const [k, name] of this.info.tabs) {
      const ed = this.editors[k], src = ed.get();
      if (!src.trim()) continue;
      try {
        const out = await prettier.format(src, { parser: PRETTIER_PARSERS[k], plugins: Object.values(window.prettierPlugins) });
        if (out !== src) { this.formatting = true; ed.replace(out); this.formatting = false; this.formatted = true; }
      } catch (e) { failed.push(name); }
    }
    this.collect();
    if (failed.length) U.toast("Prettier skipped " + failed.join(", ") + ": fix the syntax error first", "bad");
    else U.toast("Code formatted");
  }

  clearConsole() { this.logs.innerHTML = '<div class="log-empty">Console cleared</div>'; this.unread = 0; this.updateBadge(); }

  addLog(level, text) {
    const empty = this.logs.querySelector(".log-empty");
    if (empty) empty.remove();
    const d = document.createElement("div");
    d.className = "log " + level;
    d.textContent = (level === "error" ? "✖ " : level === "warn" ? "⚠ " : "") + text;
    // AI tutor: offer to explain the error (off in assignments and live games, where opts.tutor is false)
    if (level === "error" && this.opts.tutor !== false && typeof Tutor !== "undefined" && Tutor.available()) d.appendChild(Tutor.explainButton(this, text));
    this.logs.appendChild(d);
    if (this.consoleEl.classList.contains("collapsed") && level !== "sys") { this.unread++; this.updateBadge(level === "error"); }
    if (this.logs.children.length > 400) this.logs.firstChild.remove();
    const cons = this.logs.parentElement;
    cons.scrollTop = cons.scrollHeight;
  }

  run(withTests) {
    this.hasRun = true;
    this.lastWithTests = !!withTests;
    if (this.opts.tutor !== false && typeof Tutor !== "undefined") Tutor.setActive(this);
    this.collect();
    if (this.runId) Sandbox.dispose(this.runId);
    this.logs.innerHTML = "";
    this.unread = 0;
    this.updateBadge();
    const tests = withTests && this.opts.tests ? this.opts.tests : null;
    const runId = Sandbox.newRun((m) => {
      if (m.type === "console") this.addLog(m.level, m.text);
      else if (m.type === "clear") this.clearConsole();
      else if (m.type === "tests" && this.opts.onTests) this.opts.onTests(m.results);
      else if (m.type === "ran" && !this.logs.children.length && !this.info.preview) {
        setTimeout(() => { if (!this.logs.children.length) this.logs.innerHTML = '<div class="log-empty">(no console output yet)</div>'; }, 600);
      }
    });
    this.runId = runId;
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts allow-modals allow-forms");
    iframe.setAttribute("title", "Code preview");
    iframe.srcdoc = Sandbox.build(Object.assign({ mode: this.mode, tests, run: runId, libs: this.opts.libs || [] }, this.files));
    if (this.info.preview) {
      this.previewBox.innerHTML = "";
      this.previewBox.appendChild(iframe);
    } else {
      iframe.style.display = "none";
      if (this.hidden) this.hidden.remove();
      this.hidden = iframe;
      this.el.appendChild(iframe);
    }
    if (this.mode === "react") this.addLog("sys", "Compiling JSX…");
    if (this.mode === "react") setTimeout(() => { const s = this.logs.querySelector(".log.sys"); if (s && s.textContent === "Compiling JSX…") s.remove(); }, 1500);
  }
}
