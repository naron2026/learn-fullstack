/* ==========================================================
   Viewers — the Code Diff Viewer (unsaved changes) and the
   Version History dialog for pens. Both are full-size dialogs
   over the page; the pen page in app.js supplies the files and
   what Revert / Save / Restore / Clear do.
   ========================================================== */

const Viewers = (() => {
  const ICONS = {
    diff: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M6 8.5V15a3 3 0 0 0 3 3h6.5M18 15.5V9a3 3 0 0 0-3-3H8.5"/></svg>',
    history: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  };
  const LANG = { html: "HTML", css: "CSS", js: "JS" };
  const ago = (t) => {
    const s = Math.max(0, (Date.now() - t) / 1000);
    return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + "m ago" : s < 86400 ? Math.floor(s / 3600) + "h ago" : Math.floor(s / 86400) + "d ago";
  };
  const chars = (files) => Object.values(files || {}).reduce((n, f) => n + (f || "").length, 0);

  // Each line of `text` as [text, style] tokens from CodeMirror's highlighter (themed by .cm-s-cf)
  function lineTokens(text, lang, mode) {
    if (!text) return [];
    const cmMode = mode === "react" && lang === "js" ? "jsx" : CM_MODES[lang];
    if (!window.CodeMirror || !CodeMirror.runMode) return text.split("\n").map((l) => [[l, null]]);
    const lines = [[]];
    CodeMirror.runMode(text, cmMode, (tok, style) => { if (tok === "\n") lines.push([]); else lines[lines.length - 1].push([tok, style]); });
    return lines;
  }

  // A line's tokens as HTML, with characters from..to wrapped in <mark> (what changed inside the line)
  function paint(tokens, from = 0, to = 0) {
    let pos = 0, html = "";
    for (const [text, style] of tokens || []) {
      const wrap = (t) => (t ? (style ? `<span class="${style.replace(/(^|\s+)/g, "$1cm-")}">${U.esc(t)}</span>` : U.esc(t)) : "");
      const end = pos + text.length, a = Math.max(from, pos), b = Math.min(to, end);
      html += a < b ? wrap(text.slice(0, a - pos)) + "<mark>" + wrap(text.slice(a - pos, b - pos)) + "</mark>" + wrap(text.slice(b - pos)) : wrap(text);
      pos = end;
    }
    return html;
  }

  // Inside a changed line: the part between what the old and new line share at the start and the end
  function changedRange(a, b) {
    let s = 0;
    while (s < a.length && s < b.length && a[s] === b[s]) s++;
    let e = 0;
    while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
    return s || e ? [[s, a.length - e], [s, b.length - e]] : [[0, 0], [0, 0]];
  }

  // Diff rows grouped into hunks (runs of changed lines); removed and added lines in a hunk are paired up
  function pairUp(rows) {
    const pairs = [];
    let hunk = -1;
    for (let i = 0; i < rows.length;) {
      if (rows[i].t === " ") { pairs.push({ l: rows[i], r: rows[i] }); i++; continue; }
      hunk++;
      const dels = [], adds = [];
      while (i < rows.length && rows[i].t !== " ") (rows[i].t === "-" ? dels : adds).push(rows[i++]);
      for (let k = 0; k < Math.max(dels.length, adds.length); k++) {
        const l = dels[k] || null, r = adds[k] || null;
        pairs.push({ l, r, hunk, first: k === 0, range: l && r ? changedRange(l.s, r.s) : [[0, 0], [0, 0]] });
      }
    }
    return pairs;
  }

  // `b` with one hunk put back the way it is in `a` (VS Code's "Revert Block")
  function revertHunk(a, b, hunk) {
    const out = [];
    let h = -1, inside = false;
    for (const r of lineDiff(a, b)) {
      if (r.t === " ") { inside = false; out.push(r.s); continue; }
      if (!inside) { h++; inside = true; }
      if (r.t === (h === hunk ? "-" : "+")) out.push(r.s);
    }
    return out.join("\n");
  }

  const revertBtn = (p, can) => (can && p.first ? `<button class="dv-revert" data-hunk="${p.hunk}" title="Revert this change" aria-label="Revert this change">→</button>` : "");

  // Two columns kept in line; a side with no line gets a striped filler
  function sideBySide(a, b, lang, mode, canRevert) {
    const L = lineTokens(a, lang, mode), R = lineTokens(b, lang, mode);
    const cell = (row, side, range, changed) => {
      if (!row) return '<td class="dv-n"></td><td class="dv-code dv-fill"></td>';
      const n = side === "l" ? row.a : row.b, cls = changed ? (side === "l" ? "dv-del" : "dv-add") : "";
      return `<td class="dv-n ${cls}">${n}<span class="dv-sign">${changed ? (side === "l" ? "−" : "+") : ""}</span></td><td class="dv-code ${cls}">${paint((side === "l" ? L : R)[n - 1], range[0], range[1])}</td>`;
    };
    return `<table class="dv-table dv-split cm-s-cf"><colgroup><col class="dv-ncol"><col><col class="dv-gcol"><col class="dv-ncol"><col></colgroup>${pairUp(lineDiff(a, b)).map((p) => {
      const changed = p.hunk != null;
      return `<tr>${cell(p.l, "l", changed ? p.range[0] : [0, 0], changed)}<td class="dv-gutter">${revertBtn(p, canRevert)}</td>${cell(p.r, "r", changed ? p.range[1] : [0, 0], changed)}</tr>`;
    }).join("")}</table>`;
  }

  // One column: each hunk's removed lines, then its added lines, as in `git diff`
  function inline(a, b, lang, mode, canRevert) {
    const L = lineTokens(a, lang, mode), R = lineTokens(b, lang, mode), pairs = pairUp(lineDiff(a, b));
    const row = (r, kind, range, btn) => `<tr><td class="dv-gutter">${btn}</td><td class="dv-n ${kind}">${r.a && kind !== "dv-add" ? r.a : ""}</td>
      <td class="dv-n ${kind}">${r.b && kind !== "dv-del" ? r.b : ""}<span class="dv-sign">${kind === "dv-del" ? "−" : kind === "dv-add" ? "+" : ""}</span></td>
      <td class="dv-code ${kind}">${paint(kind === "dv-del" ? L[r.a - 1] : R[r.b - 1], range[0], range[1])}</td></tr>`;
    let html = "";
    for (let i = 0; i < pairs.length;) {
      const p = pairs[i];
      if (p.hunk == null) { html += row(p.l, "", [0, 0], ""); i++; continue; }
      const group = [];
      while (i < pairs.length && pairs[i].hunk === p.hunk) group.push(pairs[i++]);
      let btn = revertBtn(p, canRevert);
      group.forEach((g) => { if (g.l) { html += row(g.l, "dv-del", g.range[0], btn); btn = ""; } });
      group.forEach((g) => { if (g.r) { html += row(g.r, "dv-add", g.range[1], btn); btn = ""; } });
    }
    return `<table class="dv-table cm-s-cf"><colgroup><col class="dv-gcol"><col class="dv-ncol"><col class="dv-ncol"><col></colgroup>${html}</table>`;
  }

  // Plain read-only code with line numbers
  function codeView(text, lang, mode) {
    const lines = lineTokens(text, lang, mode);
    if (!lines.length) return '<div class="dv-empty">This file is empty</div>';
    return `<table class="dv-table cm-s-cf"><colgroup><col class="dv-ncol"><col></colgroup>${lines.map((l, i) => `<tr><td class="dv-n">${i + 1}</td><td class="dv-code">${paint(l)}</td></tr>`).join("")}</table>`;
  }

  // Overlay + dialog shell; Esc, the ✕ or a click outside closes it
  function dialog(cls, html) {
    const overlay = U.el(`<div class="dv-overlay"><div class="dv-dialog ${cls}" role="dialog" aria-modal="true">${html}</div></div>`);
    const back = document.activeElement;
    const onKey = (e) => {
      if (e.key !== "Escape" || document.querySelector(".stp-overlay")) return;
      e.preventDefault(); e.stopPropagation(); close();
    };
    const close = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKey, true);
      if (!document.querySelector(".dv-overlay")) document.body.classList.remove("dv-open");
      if (back && back.isConnected && back.focus) back.focus();
    };
    document.addEventListener("keydown", onKey, true);
    overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
    document.body.appendChild(overlay);
    document.body.classList.add("dv-open");
    overlay.querySelector("[data-dv-close]").addEventListener("click", close);
    overlay.querySelector("[data-dv-close]").focus();
    return { el: overlay.firstElementChild, close };
  }

  const head = (icon, title, badge, sub, extra = "") => `
    <header class="dv-head">
      <span class="dv-icon">${ICONS[icon]}</span>
      <div class="dv-heading"><h2>${title}<span class="dv-badge">${badge}</span></h2><p>${sub}</p></div>
      <span class="sp"></span>${extra}
      <button class="dv-x" data-dv-close aria-label="Close (Esc)" title="Close (Esc)">✕</button>
    </header>`;
  const fileTabs = (tabs, changed) => `<div class="dv-seg" role="tablist">${tabs.map(([k, name]) =>
    `<button data-file="${k}" role="tab" title="${U.esc(name)}">${LANG[k]}${changed.includes(k) ? '<span class="dv-dot" aria-label="changed"></span>' : ""}</button>`).join("")}</div>`;

  /* ---------- Code Diff Viewer ---------- */
  // <option>s for the "Compare with" menu, under an <optgroup> per group ("This session", "Saved versions")
  const baseOptions = (bases) => {
    let html = "", group = null;
    bases.forEach((b, i) => {
      if (b.group !== group) { html += (group ? "</optgroup>" : "") + (b.group ? `<optgroup label="${U.esc(b.group)}">` : ""); group = b.group; }
      html += `<option value="${i}">${U.esc(b.label)}</option>`;
    });
    return html + (group ? "</optgroup>" : "");
  };

  // Current code against a snapshot. { mode, bases: [{ label, files, group }] (newest first), base, right, onRevert(k, text), onSave() }
  // Reverting copies the save's code into the editor, so you can go back to any save, not only the last one.
  function changes({ mode, bases, base = 0, right, onRevert, onSave }) {
    const tabs = MODE_INFO[mode].tabs;
    right = Object.assign({}, right);
    let view = Prefs.get("diffView") || "split", file = null;
    const left = () => bases[base].files || {};
    const changedFiles = () => tabs.map(([k]) => k).filter((k) => (left()[k] || "") !== (right[k] || ""));
    const d = dialog("dv-changes", `
      ${head("diff", "Code Diff Viewer", "", `Comparing your current code with <select class="dv-base" aria-label="Compare with">${baseOptions(bases)}</select>`,
        '<button class="dv-btn" data-view></button>')}
      <div class="dv-bar"><div class="dv-files"></div><span class="sp"></span>
        <button class="dv-btn dv-warn" data-revert></button>
        <button class="dv-btn dv-danger" data-revert-all>↺ Revert all</button>
        <button class="dv-btn dv-ok" data-save>💾 Save</button></div>
      <div class="dv-cols"><span><i class="dv-led red"></i><span class="dv-left-label"></span></span><span><i class="dv-led green"></i>Current code</span></div>
      <div class="dv-body"></div>`);
    const el = d.el, select = el.querySelector(".dv-base");
    select.value = String(base);
    const set = (k, text) => { right[k] = text; onRevert(k, text); };
    const render = (keepScroll) => {
      const body = el.querySelector(".dv-body"), top = body.scrollTop;
      const changed = changedFiles();
      if (!file) file = changed[0] || tabs[0][0];
      el.querySelector(".dv-badge").textContent = changed.length ? changed.length + " file" + (changed.length === 1 ? "" : "s") + " modified" : "no changes";
      el.querySelector(".dv-badge").classList.toggle("none", !changed.length);
      el.querySelector(".dv-files").innerHTML = fileTabs(tabs, changed);
      el.querySelectorAll("[data-file]").forEach((b) => b.classList.toggle("active", b.dataset.file === file));
      el.querySelector("[data-view]").textContent = view === "split" ? "Inline view" : "Side-by-side view";
      el.querySelector(".dv-cols").hidden = view !== "split";
      el.querySelector(".dv-left-label").textContent = bases[base].label;
      const name = tabs.find(([k]) => k === file)[1];
      const rev = el.querySelector("[data-revert]");
      rev.textContent = "↺ Revert " + name;
      rev.disabled = !changed.includes(file);
      el.querySelector("[data-revert-all]").disabled = !changed.length;
      const a = left()[file] || "", b = right[file] || "";
      body.innerHTML = a === b
        ? `<div class="dv-empty">No differences in ${U.esc(name)}</div>`
        : view === "split" ? sideBySide(a, b, file, mode, true) : inline(a, b, file, mode, true);
      if (keepScroll) body.scrollTop = top;
    };
    select.addEventListener("change", () => { base = +select.value; file = null; render(); });
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.file) { file = b.dataset.file; render(); }
      else if (b.dataset.hunk) { set(file, revertHunk(left()[file] || "", right[file] || "", +b.dataset.hunk)); render(true); }
      else if ("view" in b.dataset) { view = view === "split" ? "inline" : "split"; Prefs.set("diffView", view); render(true); }
      else if ("revert" in b.dataset) { set(file, left()[file] || ""); render(); }
      else if ("revertAll" in b.dataset) { changedFiles().forEach((k) => set(k, left()[k] || "")); render(); }
      else if ("save" in b.dataset) { d.close(); onSave(); }
    });
    render();
  }

  /* ---------- Version History ---------- */
  // { mode, title, versions (newest first), selected, onRestore(v), onClear() → Promise }
  function history({ mode, title, versions, selected = 0, onRestore, onClear }) {
    const tabs = MODE_INFO[mode].tabs;
    let sel = Math.min(selected, versions.length - 1), file = null, show = "code", armed = false;
    const d = dialog("dv-history", `
      ${head("history", "Version History", "", `Saved snapshots of <b>${U.esc(title || "Untitled pen")}</b>`,
        '<button class="dv-btn dv-danger" data-clear>🗑 Clear history</button>')}
      <div class="dv-split-pane">
        <aside class="dv-list">
          <label class="dv-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Filter history…" aria-label="Filter history"></label>
          <div class="dv-items" role="listbox" aria-label="Snapshots"></div>
        </aside>
        <section class="dv-detail">
          <div class="dv-bar"><div class="dv-files"></div>
            <div class="dv-seg dv-show"><button data-show="code">Code</button><button data-show="changes">Changes</button></div>
            <span class="dv-created"></span><span class="sp"></span>
            <button class="dv-btn dv-ok" data-restore>↺ Restore this version</button></div>
          <div class="dv-body"></div>
          <footer class="dv-foot"></footer>
        </section>
      </div>`);
    const el = d.el, input = el.querySelector(".dv-search input");
    const time = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" });
    const full = (t) => new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "medium" });
    const renderList = () => {
      const q = input.value.trim().toLowerCase();
      el.querySelector(".dv-badge").textContent = versions.length + " snapshot" + (versions.length === 1 ? "" : "s");
      el.querySelector(".dv-items").innerHTML = versions.map((v, i) => ({ v, i }))
        .filter(({ v }) => !q || [v.title, full(v.savedAt), ago(v.savedAt)].join(" ").toLowerCase().includes(q))
        .map(({ v, i }) => `<button class="dv-item${i === sel ? " active" : ""}" data-i="${i}" role="option" aria-selected="${i === sel}">
          <span class="dv-row"><span class="dv-tag">💾 Save</span><b>${U.esc(v.title || "Untitled pen")}</b><span class="sp"></span><small>${ago(v.savedAt)}</small></span>
          <span class="dv-row dv-mono"><span>${time(v.savedAt)}</span><span class="sp"></span><span>${chars(v.files).toLocaleString()} chars</span></span>
        </button>`).join("") || `<div class="dv-empty">${versions.length ? "No snapshots match" : "No saved versions yet"}</div>`;
    };
    const renderDetail = () => {
      const v = versions[sel], prev = versions[sel + 1];
      const detail = el.querySelector(".dv-detail");
      detail.hidden = !v;
      if (!v) return;
      const before = prev ? prev.files : {};
      const changed = tabs.map(([k]) => k).filter((k) => ((v.files || {})[k] || "") !== (before[k] || ""));
      if (!file) file = changed[0] || tabs[0][0];
      el.querySelector(".dv-detail .dv-files").innerHTML = fileTabs(tabs, changed);
      el.querySelectorAll("[data-file]").forEach((b) => b.classList.toggle("active", b.dataset.file === file));
      el.querySelectorAll("[data-show]").forEach((b) => b.classList.toggle("active", b.dataset.show === show));
      el.querySelector(".dv-created").innerHTML = `Saved: <b>${full(v.savedAt)}</b>`;
      const text = (v.files || {})[file] || "", old = before[file] || "";
      el.querySelector(".dv-detail .dv-body").innerHTML = show === "code" ? codeView(text, file, mode)
        : text === old ? `<div class="dv-empty">${prev ? "No changes to this file in this save" : "First save: nothing to compare with"}</div>`
        : inline(old, text, file, mode, false);
      const libs = (v.libs || []).map((l) => (Sandbox.CSS_LIBS[l] || {}).label || l).join(", ") || "none";
      el.querySelector(".dv-foot").innerHTML = `<span>Type: <b>${U.esc(MODE_INFO[mode].label)}</b></span><span>Framework: <b>${U.esc(libs)}</b></span>
        <span>Lines: <b>${text ? text.split("\n").length : 0}</b></span><span class="sp"></span><span>ID: ${U.esc(v.id.slice(0, 8))}</span>`;
    };
    el.addEventListener("click", async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.i) { sel = +b.dataset.i; renderList(); renderDetail(); }
      else if (b.dataset.file) { file = b.dataset.file; renderDetail(); }
      else if (b.dataset.show) { show = b.dataset.show; renderDetail(); }
      else if ("restore" in b.dataset) { d.close(); onRestore(versions[sel]); }
      else if ("clear" in b.dataset) {
        if (!armed) { armed = true; b.textContent = `Click again to delete all ${versions.length}`; return; }
        b.disabled = true;
        try { await onClear(); versions = []; sel = -1; renderList(); renderDetail(); b.hidden = true; U.toast("History cleared"); }
        catch (err) { console.warn("[cloud] clear history failed", err); b.disabled = false; U.toast("Couldn't clear the history", "bad"); }
      }
    });
    // ↑/↓ moves through the snapshots while the list has focus
    el.querySelector(".dv-items").addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const items = [...el.querySelectorAll(".dv-item")];
      const at = items.findIndex((x) => +x.dataset.i === sel);
      const next = items[Math.min(items.length - 1, Math.max(0, at + (e.key === "ArrowDown" ? 1 : -1)))];
      if (next) { sel = +next.dataset.i; renderList(); renderDetail(); el.querySelector(`.dv-item[data-i="${sel}"]`).focus(); }
    });
    input.addEventListener("input", renderList);
    el.querySelector("[data-clear]").hidden = !versions.length;
    renderList();
    renderDetail();
  }

  return { changes, history };
})();
