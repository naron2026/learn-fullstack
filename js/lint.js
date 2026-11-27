/* ==========================================================
   Lint — syntax checks for the code editors (red squiggles)
   Each checker returns [{ from: {line, ch}, to: {line, ch}, message, severity }]
   ========================================================== */

const Lint = (() => {
  // Map string offsets to {line, ch}
  function locator(text) {
    const starts = [0];
    for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
    return (idx) => {
      let lo = 0, hi = starts.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= idx) lo = mid; else hi = mid - 1; }
      return { line: lo, ch: idx - starts[lo] };
    };
  }
  // Underline [start, end) — at least one character, never past the end of the text
  function mark(text, pos, start, end, message) {
    const last = text.trimEnd().length;
    if (start >= last) { start = Math.max(0, last - 1); end = start + 1; }
    end = Math.min(Math.max(end, start + 1), text.length);
    return { from: pos(start), to: pos(end), message, severity: "error" };
  }
  const wordEnd = (text, i) => { const m = /^[\w$-]+/.exec(text.slice(i)); return i + (m ? m[0].length : 1); };

  /* ---------- JavaScript (Acorn parser: modern syntax, exact positions) ---------- */
  function js(text) {
    if (!window.acorn || !text.trim()) return [];
    try {
      acorn.parse(text, {
        ecmaVersion: "latest", sourceType: "script", allowHashBang: true,
        allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true, allowImportExportEverywhere: true,
      });
      return [];
    } catch (e) {
      if (e.pos == null) return [];
      let msg = e.message.replace(/\s*\(\d+:\d+\)$/, "");
      const at = text.slice(e.pos, e.pos + 1);
      if (msg === "Unexpected token" && at.trim()) msg = `Unexpected "${text.slice(e.pos, wordEnd(text, e.pos))}"`;
      if (e.pos >= text.trimEnd().length) msg = "The code ends too early: is a ) ] } or closing quote missing?";
      return [mark(text, locator(text), e.pos, wordEnd(text, e.pos), msg)];
    }
  }

  /* ---------- CSS (structure, missing ; and { }, unknown properties) ---------- */
  const RULE_AT = /^@(-webkit-)?(media|supports|layer|container|document|scope|starting-style|keyframes)\b/i;
  const PROP_LINE = /^(\s*)(-?-?[a-zA-Z][\w-]*)\s*:(?!:)/;
  const knownProp = (p) => !window.CSS || !CSS.supports || CSS.supports(p, "initial");

  function css(source) {
    const pos = locator(source), errors = [];
    const err = (s, e, m) => errors.push(mark(source, pos, s, e, m));
    // Blank out comments (same length, newlines kept) so positions still match
    let text = source.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
    const open = text.indexOf("/*");
    if (open >= 0) { err(open, open + 2, "Comment is never closed (missing */)"); text = text.slice(0, open); }
    const stack = []; // { decls, at, start }
    let seg = 0;

    function checkDecls(start, end, inAt) {
      const body = text.slice(start, end);
      if (!body.trim() || body.trim()[0] === "@") return; // empty or @apply-style
      // A line starting with "property:" begins a new declaration, so a missing ; is caught
      const cuts = [0];
      let off = 0;
      body.split("\n").forEach((ln, i) => { if (i > 0 && PROP_LINE.test(ln)) cuts.push(off); off += ln.length + 1; });
      cuts.forEach((c, k) => {
        const raw = body.slice(c, cuts[k + 1] ?? body.length), d = raw.trim();
        if (!d) return;
        const s = start + c + raw.indexOf(d[0]);
        if (k + 1 < cuts.length) err(s + d.length - 1, s + d.length, "Missing ; at the end of this line");
        const colon = d.indexOf(":");
        if (colon < 0) return err(s, s + d.length, `Expected "property: value" (missing :)`);
        const prop = d.slice(0, colon).trim(), val = d.slice(colon + 1).trim();
        if (!/^-?-?[a-zA-Z][\w-]*$/.test(prop)) return err(s, s + colon, `"${prop}" is not a valid property name`);
        if (prop[0] !== "-" && !inAt && !knownProp(prop)) err(s, s + prop.length, `Unknown property "${prop}"`);
        if (!val) err(s, s + d.length, `Missing value for "${prop}"`);
      });
    }

    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '"' || c === "'") {
        let j = i + 1;
        while (j < text.length && text[j] !== c && text[j] !== "\n") j += text[j] === "\\" ? 2 : 1;
        if (text[j] !== c) err(i, j, "String is never closed (missing quote)");
        i = j;
      } else if (c === "{") {
        const top = stack[stack.length - 1];
        const prelude = text.slice(seg, i).trim();
        if (!prelude && !(top && top.decls)) err(i, i + 1, "Missing selector before {");
        const at = prelude[0] === "@", rules = at && RULE_AT.test(prelude);
        stack.push({ decls: !rules, at: at && !rules, start: i });
        seg = i + 1;
      } else if (c === ";" || c === "}") {
        const top = stack[stack.length - 1];
        if (top && top.decls) checkDecls(seg, i, top.at);
        else {
          const stray = text.slice(seg, i), t = stray.trim();
          if (t && t[0] !== "@") {
            const s = seg + stray.indexOf(t[0]);
            err(s, s + t.length, c === ";" ? "This declaration is outside of any { } rule" : "Expected { after the selector");
          }
        }
        if (c === "}") { if (stack.length) stack.pop(); else err(i, i + 1, "Unexpected } (no matching {)"); }
        seg = i + 1;
      }
    }
    stack.forEach((b) => err(b.start, b.start + 1, "This { is never closed (missing })"));
    const tail = text.slice(seg), t = tail.trim();
    if (!stack.length && t && t[0] !== "@") { const s = seg + tail.indexOf(t[0]); err(s, s + t.length, "Expected { after the selector"); }
    return errors;
  }

  /* ---------- HTML (unclosed / mismatched tags) + the CSS and JS inside it ---------- */
  const HTML_RULES = { "tag-pair": true, "attr-no-duplication": true };
  function html(text) {
    const pos = locator(text), errors = [];
    const H = window.HTMLHint && (window.HTMLHint.verify ? window.HTMLHint : window.HTMLHint.HTMLHint || window.HTMLHint.default);
    if (H) {
      const lines = text.split("\n");
      H.verify(text, HTML_RULES).forEach((m) => {
        let line = Math.max(0, m.line - 1), ch = Math.max(0, m.col - 1), len = (m.raw || " ").length, msg = m.message;
        // "missing: [ </p> ], ... failed [ <p> ] on line 3" → underline the opening tag that was never closed
        const unclosed = /missing: \[ (<\/[^\]]+>) \].*\[ (<[^\]]+>) \] on line (\d+)/.exec(msg);
        const orphan = /no start tag: \[ (<\/[^\]]+>) \]/.exec(msg);
        if (unclosed) {
          const at = (lines[+unclosed[3] - 1] || "").indexOf(unclosed[2]);
          if (at >= 0) { line = +unclosed[3] - 1; ch = at; len = unclosed[2].length; }
          msg = `${unclosed[2]} is never closed (add ${unclosed[1]})`;
        } else if (orphan) {
          msg = `${orphan[1]} has no matching opening tag`;
        } else if (/Duplicate of attribute name \[ ([^\]]+) \]/.test(msg)) {
          msg = `The "${RegExp.$1.trim()}" attribute is used twice on this tag`;
        }
        len = Math.min(len, (lines[line] || "").length - ch) || 1;
        errors.push({ from: { line, ch }, to: { line, ch: ch + len }, message: msg, severity: "error" });
      });
    }
    // Check embedded <style> and <script> blocks, shifting their positions into the page
    const embed = (re, check) => {
      for (let m; (m = re.exec(text));) {
        const start = m.index + m[0].indexOf(">") + 1;
        const base = pos(start);
        check(m[2]).forEach((e) => {
          const shift = (p) => ({ line: p.line + base.line, ch: p.line === 0 ? p.ch + base.ch : p.ch });
          errors.push(Object.assign({}, e, { from: shift(e.from), to: shift(e.to) }));
        });
      }
    };
    embed(/<style(\s[^>]*)?>([\s\S]*?)<\/style>/gi, css);
    embed(/<script((?:\s(?![^>]*\b(?:src=|type=["']?(?:text\/babel|text\/jsx|importmap|application\/json)))[^>]*)?)>([\s\S]*?)<\/script>/gi, js);
    return errors;
  }

  return { js, css, html };
})();
