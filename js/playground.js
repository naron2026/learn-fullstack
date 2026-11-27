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

// Ask each hint helper for the mode under the cursor (html/css/js inside <style>/<script> too).
function smartHint(cm, options) {
  const cur = cm.getCursor();
  for (const helper of cm.getHelpers(cur, "hint")) {
    const res = helper(cm, options);
    if (!res || !res.list.length) continue;
    const typed = cm.getRange(res.from, res.to);
    // A list showing only what's already typed would swallow Enter, so drop exact matches
    res.list = res.list.filter((h) => (typeof h === "string" ? h : h.text) !== typed);
    return res.list.length ? res : null;
  }
  return null;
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

class Playground {
  /**
   * opts: { mode, html, css, js, title, height, tests, onTests, draftId, autorun, live, extraButtons }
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
    const tabs = info.tabs.length > 1
      ? info.tabs.map(([k, name], i) => `<button class="pg-tab${i === 0 ? " active" : ""}" data-tab="${k}">${name}</button>`).join("")
      : `<span class="pg-tab active">${info.tabs[0][1]}</span>`;
    this.el = U.el(`
      <div class="pg">
        <div class="pg-head">
          <span class="pg-title">${U.esc(o.title || "Try it yourself")}</span>
          ${this.libs().map((l) => Sandbox.CSS_LIBS[l] ? `<span class="pg-lib pg-lib-${l}">${Sandbox.CSS_LIBS[l].label}</span>` : "").join("")}
          <div class="pg-tabs">${tabs}</div>
          <span class="sp"></span>
          ${info.preview ? '<span class="pg-size" title="Preview size: the width your media queries respond to" aria-live="polite"></span>' : ""}
          <button class="btn sm ghost" data-act="reset" title="Reset code">↺ Reset</button>
          <button class="btn sm ${o.tests ? "" : "primary"}" data-act="run">▶ Run</button>
          ${o.onCheck ? '<button class="btn sm primary pg-check" data-act="check">✓ Run tests</button>' : ""}
          <button class="btn sm ghost pg-expand" data-act="expand" title="Expand to full screen (⌘/Ctrl + Shift + Enter)" aria-label="Expand to full screen" aria-keyshortcuts="Control+Shift+Enter Meta+Shift+Enter">⤢</button>
        </div>
        ${o.brief ? `<details class="pg-brief" open><summary>Task</summary><div class="prose">${U.md(o.brief)}</div></details>` : ""}
        <div class="pg-body">
          <div class="pg-editor"></div>
          <div class="pg-gutter" role="separator" aria-orientation="vertical" aria-label="Resize code and preview" tabindex="0" title="Drag to resize · double-click to reset"></div>
          <div class="pg-output">
            ${info.preview ? '<div class="pg-preview"></div>' : ""}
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
    const h = o.height || (this.mode === "web" ? 320 : 300);
    const edWrap = this.el.querySelector(".pg-editor");
    edWrap.style.height = h + "px";
    const output = this.el.querySelector(".pg-output");
    output.style.height = h + "px";
    const cons = this.el.querySelector(".pg-console");
    if (info.preview) cons.style.height = Math.round(h * 0.34) + "px";
    this.logs = this.el.querySelector(".pg-logs");
    this.previewBox = this.el.querySelector(".pg-preview");
    if (this.previewBox) this.watchSize();
    this.consoleEl = cons;
    this.badge = this.el.querySelector(".pg-badge");
    this.unread = 0;
    if (info.preview && Prefs.get("consoleCollapsed")) this.setConsoleCollapsed(true, false);
    this.setupSplit();
    this.setupHeightResize(h);

    let debounce;
    const onChange = (cm, change) => {
      if (o.onEdit) o.onEdit(change, cm);
      this.collect();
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

    // ⌘/Ctrl + Shift + F anywhere in this playground formats the code with Prettier
    this.el.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() !== "f" || !e.shiftKey || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      e.stopPropagation();
      this.format();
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
      else if (t.dataset.act === "toggle-console") this.setConsoleCollapsed(!this.consoleEl.classList.contains("collapsed"), true);
      else if (t.dataset.act === "expand") (this.expanded ? this.collapse() : this.expand());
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
    this.modal.addEventListener("mousedown", (e) => { if (e.target === this.modal) this.collapse(); });
    document.body.appendChild(this.modal);
    document.body.classList.add("modal-open");
    this.el.classList.add("expanded");
    this.setExpandButton("✕", "Close full screen (Esc or ⌘/Ctrl + Shift + Enter)");
    this._onKey = (e) => {
      if (e.key !== "Escape") return;
      // Let Esc close an open suggestion list / Emmet preview first
      if (document.querySelector(".CodeMirror-hints, .emmet-abbreviation-preview, .cp")) return;
      e.preventDefault(); this.collapse();
    };
    this._onHash = () => this.collapse();
    document.addEventListener("keydown", this._onKey, true);
    window.addEventListener("hashchange", this._onHash);
    this.afterMove();
    const active = this.el.querySelector(".pg-tab.active[data-tab]");
    const ed = this.editors[active ? active.dataset.tab : this.info.tabs[0][0]];
    if (ed) ed.focus();
  }

  collapse() {
    if (!this.expanded) return;
    this.expanded = false;
    document.removeEventListener("keydown", this._onKey, true);
    window.removeEventListener("hashchange", this._onHash);
    this.el.classList.remove("expanded");
    this.placeholder.replaceWith(this.el);
    this.modal.remove();
    document.body.classList.remove("modal-open");
    this.setExpandButton("⤢", "Expand to full screen (⌘/Ctrl + Shift + Enter)");
    this.afterMove();
    this.el.querySelector(".pg-expand").focus({ preventScroll: true });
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

  showTab(k) {
    this.el.querySelectorAll(".pg-tab[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === k));
    this.el.querySelectorAll(".pg-editor > .ed").forEach((b) => b.classList.toggle("active", b.dataset.ed === k));
    if (this.editors[k]) this.editors[k].refresh();
  }

  collect() {
    for (const k in this.editors) this.files[k] = this.editors[k].get();
    return this.files;
  }

  setFiles(files) {
    Object.assign(this.files, files);
    for (const k in this.editors) if (k in files) this.editors[k].set(files[k] || "");
    if (this.opts.draftId) Store.saveDraft(this.opts.draftId, this.files);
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
    this.logs.appendChild(d);
    if (this.consoleEl.classList.contains("collapsed") && level !== "sys") { this.unread++; this.updateBadge(level === "error"); }
    if (this.logs.children.length > 400) this.logs.firstChild.remove();
    const cons = this.logs.parentElement;
    cons.scrollTop = cons.scrollHeight;
  }

  run(withTests) {
    this.hasRun = true;
    this.lastWithTests = !!withTests;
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
