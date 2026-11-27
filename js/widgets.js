/* ==========================================================
   Widgets — interactive visual explorers
   ========================================================== */

const Widgets = {
  render(b) {
    const def = Widgets.defs[b.name];
    const el = U.el(`
      <div class="widget">
        <div class="widget-head"><span class="pill w-pill">Interactive</span><h3>${U.esc(b.title || (def && def.title) || b.name)}</h3></div>
        <div class="widget-body"></div>
      </div>`);
    if (def) def.mount(el.querySelector(".widget-body"), b);
    return el;
  },

  slider(label, key, min, max, val, unit = "px") {
    return `<div class="ctrl"><label>${label} <b data-out="${key}">${val}${unit}</b></label><input type="range" data-k="${key}" min="${min}" max="${max}" value="${val}" data-unit="${unit}"></div>`;
  },
  select(label, key, options, val) {
    return `<div class="ctrl"><label>${label}</label><select data-k="${key}">${options.map((o) => `<option${o === val ? " selected" : ""}>${o}</option>`).join("")}</select></div>`;
  },
  bind(root, update) {
    const read = () => {
      const s = {};
      root.querySelectorAll("[data-k]").forEach((i) => {
        s[i.dataset.k] = i.type === "range" ? +i.value : i.value;
        const out = root.querySelector(`[data-out="${i.dataset.k}"]`);
        if (out) out.textContent = i.value + (i.dataset.unit || "");
      });
      update(s);
    };
    root.addEventListener("input", read);
    read();
  },

  defs: {
    /* ---------- Box model ---------- */
    boxModel: {
      title: "Box Model Explorer",
      mount(body) {
        body.innerHTML = `
          <div class="controls">
            ${Widgets.slider("width", "w", 60, 240, 140)}
            ${Widgets.slider("padding", "p", 0, 50, 20)}
            ${Widgets.slider("border", "b", 0, 20, 6)}
            ${Widgets.slider("margin", "m", 0, 50, 24)}
            ${Widgets.select("box-sizing", "bs", ["content-box", "border-box"], "content-box")}
          </div>
          <div>
            <div class="w-stage bm-wrap"><div class="bm-margin"><span class="bm-label" style="color:#b45309">margin</span><div class="bm-box"><span class="bm-label" style="color:#15803d">padding</span><div class="bm-content"></div></div></div></div>
            <div class="bm-legend"><span><i style="background:rgba(249,168,37,.5)"></i>margin</span><span><i style="background:#f43f5e"></i>border</span><span><i style="background:rgba(34,197,94,.5)"></i>padding</span><span><i style="background:rgba(59,130,246,.7)"></i>content</span></div>
            <div class="w-code"></div>
          </div>`;
        const m = body.querySelector(".bm-margin"), box = body.querySelector(".bm-box"), c = body.querySelector(".bm-content"), code = body.querySelector(".w-code");
        Widgets.bind(body, (s) => {
          m.style.padding = s.m + "px";
          box.style.padding = s.p + "px";
          box.style.borderWidth = s.b + "px";
          box.style.boxSizing = s.bs;
          box.style.width = s.w + "px";
          const content = s.bs === "border-box" ? Math.max(0, s.w - 2 * s.p - 2 * s.b) : s.w;
          const visible = s.bs === "border-box" ? s.w : s.w + 2 * s.p + 2 * s.b;
          c.innerHTML = `content<br>${content}px`;
          code.textContent =
            `.box {\n  box-sizing: ${s.bs};\n  width: ${s.w}px;\n  padding: ${s.p}px;\n  border: ${s.b}px solid;\n  margin: ${s.m}px;\n}\n\n` +
            (s.bs === "border-box"
              ? `/* border-box: width INCLUDES padding + border */\nvisible width = ${s.w}px\ncontent width = ${s.w} − 2×${s.p} − 2×${s.b} = ${content}px`
              : `/* content-box: padding + border are ADDED to width */\nvisible width = ${s.w} + 2×${s.p} + 2×${s.b} = ${visible}px`) +
            `\nspace taken  = ${visible} + 2×${s.m} (margin) = ${visible + 2 * s.m}px`;
        });
      },
    },

    /* ---------- Flexbox ---------- */
    flexbox: {
      title: "Flexbox Playground",
      mount(body) {
        body.innerHTML = `
          <div class="controls">
            ${Widgets.select("flex-direction", "fd", ["row", "row-reverse", "column", "column-reverse"], "row")}
            ${Widgets.select("justify-content", "jc", ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"], "flex-start")}
            ${Widgets.select("align-items", "ai", ["stretch", "flex-start", "center", "flex-end", "baseline"], "stretch")}
            ${Widgets.select("flex-wrap", "fw", ["nowrap", "wrap"], "nowrap")}
            ${Widgets.slider("gap", "gap", 0, 40, 10)}
            ${Widgets.slider("items", "n", 1, 10, 4, "")}
            ${Widgets.select("item 1: flex-grow", "g1", ["0", "1", "2"], "0")}
          </div>
          <div><div class="flex-demo"></div><div class="w-code"></div></div>`;
        const demo = body.querySelector(".flex-demo"), code = body.querySelector(".w-code");
        const colors = ["#7c5cff", "#22d3ee", "#22c55e", "#f59e0b", "#f43f5e", "#e879f9", "#3b82f6", "#14b8a6", "#a855f7", "#ef4444"];
        Widgets.bind(body, (s) => {
          Object.assign(demo.style, { flexDirection: s.fd, justifyContent: s.jc, alignItems: s.ai, flexWrap: s.fw, gap: s.gap + "px" });
          demo.innerHTML = "";
          for (let i = 0; i < s.n; i++) {
            const it = document.createElement("div");
            it.className = "flex-item";
            it.textContent = i + 1;
            it.style.background = colors[i];
            it.style.padding = 10 + (i % 3) * 8 + "px 14px";
            it.style.fontSize = 14 + (i % 3) * 4 + "px";
            if (i === 0) it.style.flexGrow = s.g1;
            demo.appendChild(it);
          }
          code.textContent = `.container {\n  display: flex;\n  flex-direction: ${s.fd};\n  justify-content: ${s.jc};\n  align-items: ${s.ai};\n  flex-wrap: ${s.fw};\n  gap: ${s.gap}px;\n}` + (s.g1 !== "0" ? `\n.item:first-child { flex-grow: ${s.g1}; }` : "");
        });
      },
    },

    /* ---------- Grid ---------- */
    grid: {
      title: "CSS Grid Explorer",
      mount(body) {
        const presets = ["1fr 1fr 1fr", "repeat(4, 1fr)", "200px 1fr", "1fr 2fr 1fr", "repeat(auto-fill, minmax(100px, 1fr))", "100px auto 100px"];
        body.innerHTML = `
          <div class="controls">
            <div class="ctrl"><label>grid-template-columns</label><input class="w-input" data-k="cols" value="1fr 1fr 1fr"></div>
            <div class="quick-urls">${presets.map((p) => `<button class="btn sm" data-preset="${p}">${p}</button>`).join("")}</div>
            ${Widgets.slider("gap", "gap", 0, 32, 10)}
            ${Widgets.slider("items", "n", 1, 12, 7, "")}
            ${Widgets.select("item 1 spans", "span", ["1", "2", "3"], "1")}
          </div>
          <div><div class="grid-demo"></div><div class="w-code"></div></div>`;
        const demo = body.querySelector(".grid-demo"), code = body.querySelector(".w-code");
        const colors = ["#7c5cff", "#22d3ee", "#22c55e", "#f59e0b", "#f43f5e", "#e879f9"];
        body.addEventListener("click", (e) => {
          const p = e.target.dataset.preset;
          if (p) { body.querySelector('[data-k="cols"]').value = p; body.dispatchEvent(new Event("input")); }
        });
        Widgets.bind(body, (s) => {
          demo.style.gridTemplateColumns = s.cols;
          demo.style.gap = s.gap + "px";
          demo.innerHTML = "";
          for (let i = 0; i < s.n; i++) {
            const d = document.createElement("div");
            d.textContent = i + 1;
            d.style.background = colors[i % colors.length];
            if (i === 0 && s.span !== "1") d.style.gridColumn = "span " + s.span;
            demo.appendChild(d);
          }
          code.textContent = `.grid {\n  display: grid;\n  grid-template-columns: ${s.cols};\n  gap: ${s.gap}px;\n}` + (s.span !== "1" ? `\n.item:first-child { grid-column: span ${s.span}; }` : "");
        });
      },
    },

    /* ---------- Specificity ---------- */
    specificity: {
      title: "Specificity Calculator",
      calc(sel) {
        let s = sel.replace(/"[^"]*"|'[^']*'/g, "");
        let a = 0, b = 0, c = 0;
        s = s.replace(/:where\([^)]*\)/g, "");
        s = s.replace(/:(not|is|has)\(([^)]*)\)/g, (_, k, inner) => { const r = Widgets.defs.specificity.calc(inner.split(",")[0]); a += r[0]; b += r[1]; c += r[2]; return ""; });
        s = s.replace(/#[\w-]+/g, () => { a++; return " "; });
        s = s.replace(/\[[^\]]*\]/g, () => { b++; return " "; });
        s = s.replace(/\.[\w-]+/g, () => { b++; return " "; });
        s = s.replace(/::[\w-]+/g, () => { c++; return " "; });
        s = s.replace(/:(before|after|first-line|first-letter)\b/g, () => { c++; return " "; });
        s = s.replace(/:[\w-]+(\([^)]*\))?/g, () => { b++; return " "; });
        (s.match(/(^|[\s>+~])([a-zA-Z][\w-]*)/g) || []).forEach(() => c++);
        return [a, b, c];
      },
      mount(body) {
        body.classList.add("one");
        body.innerHTML = `
          <div>
            <p style="margin:0 0 12px;color:var(--muted);font-size:.9rem">Type two selectors. The one with the higher score (compared left to right: IDs, then classes, then elements) wins.</p>
            <div class="spec-row" data-i="0"><input class="w-input" value="#nav .link"><div class="spec-score"></div></div>
            <div class="spec-row" data-i="1"><input class="w-input" value="ul li a:hover"><div class="spec-score"></div></div>
            <div class="result-box"></div>
          </div>`;
        const rows = [...body.querySelectorAll(".spec-row")];
        const res = body.querySelector(".result-box");
        const upd = () => {
          const scores = rows.map((r) => {
            const sc = Widgets.defs.specificity.calc(r.querySelector("input").value);
            r.querySelector(".spec-score").innerHTML = ["IDs", "classes", "elements"].map((l, i) => `<span>${sc[i]}<small>${l}</small></span>`).join("");
            return sc;
          });
          const cmp = scores[0][0] - scores[1][0] || scores[0][1] - scores[1][1] || scores[0][2] - scores[1][2];
          rows.forEach((r, i) => r.classList.toggle("win", cmp !== 0 && (cmp > 0 ? i === 0 : i === 1)));
          res.innerHTML = cmp === 0
            ? "🤝 <strong>Tie!</strong> Equal specificity, so the rule that appears <strong>later</strong> in the CSS wins."
            : `🏆 <strong>Selector ${cmp > 0 ? 1 : 2}</strong> wins with (${scores[cmp > 0 ? 0 : 1].join(", ")}) vs (${scores[cmp > 0 ? 1 : 0].join(", ")}).`;
        };
        body.addEventListener("input", upd);
        upd();
      },
    },

    /* ---------- DOM tree ---------- */
    domTree: {
      title: "HTML → DOM Tree Visualizer",
      mount(body) {
        body.innerHTML = `
          <div class="controls">
            <div class="ctrl"><label>Your HTML</label><textarea class="w-input" style="height:220px;padding:10px;font-size:.82rem" spellcheck="false"><article>
  <h1 class="title">Hello DOM</h1>
  <p>I am a <strong>paragraph</strong>.</p>
  <ul>
    <li>One</li>
    <li>Two</li>
  </ul>
</article></textarea></div>
          </div>
          <div class="w-stage"><div class="tree"></div></div>`;
        const ta = body.querySelector("textarea"), tree = body.querySelector(".tree");
        const walk = (n) => {
          if (n.nodeType === 3) { const t = n.textContent.trim(); return t ? `<div class="node"><span class="txt">"${U.esc(t)}"</span> <small style="color:var(--faint)">text</small></div>` : ""; }
          if (n.nodeType !== 1) return "";
          const attrs = [...n.attributes].map((a) => ` <span class="attr">${U.esc(a.name)}="${U.esc(a.value)}"</span>`).join("");
          return `<div class="node"><span class="tagname">${n.tagName.toLowerCase()}</span>${attrs}${[...n.childNodes].map(walk).join("")}</div>`;
        };
        const upd = () => {
          const doc = new DOMParser().parseFromString(ta.value, "text/html");
          tree.innerHTML = `<div><span class="tagname">document</span>${walk(doc.documentElement)}</div>`;
        };
        ta.addEventListener("input", upd);
        upd();
      },
    },

    /* ---------- JSX compiler ---------- */
    jsx: {
      title: "JSX → JavaScript Compiler",
      mount(body) {
        body.innerHTML = `
          <div class="controls" style="grid-column:1/-1">
            <div class="ctrl"><label>JSX you write</label><textarea class="w-input" style="height:150px;padding:10px;font-size:.82rem" spellcheck="false">const element = (
  <div className="card">
    <h1>Hello, {user.name}!</h1>
    <Button onClick={save}>Save</Button>
  </div>
);</textarea></div>
            <div class="ctrl"><label>What the browser actually runs</label><div class="w-code" style="margin:0;min-height:120px">Loading compiler…</div></div>
          </div>`;
        body.style.gridTemplateColumns = "minmax(0,1fr)";
        const ta = body.querySelector("textarea"), out = body.querySelector(".w-code");
        const go = () => {
          try { out.textContent = Babel.transform(ta.value, { presets: [["react", { runtime: "classic" }]] }).code; out.style.color = ""; }
          catch (e) { out.textContent = String(e.message).split("\n")[0]; out.style.color = "#fb7185"; }
        };
        Widgets.loadScript("https://unpkg.com/@babel/standalone@7.24.7/babel.min.js")
          .then(() => { ta.addEventListener("input", go); go(); })
          .catch(() => { out.textContent = "Couldn't load the Babel compiler (needs internet)."; });
      },
    },

    /* ---------- Next.js router ---------- */
    nextRouter: {
      title: "Next.js App Router Simulator",
      files: [
        "app/layout.tsx",
        "app/page.tsx",
        "app/about/page.tsx",
        "app/blog/page.tsx",
        "app/blog/[slug]/page.tsx",
        "app/shop/[...categories]/page.tsx",
        "app/(marketing)/pricing/page.tsx",
        "app/dashboard/layout.tsx",
        "app/dashboard/page.tsx",
        "app/dashboard/settings/page.tsx",
        "app/api/users/route.ts",
        "app/not-found.tsx",
      ],
      match(url) {
        const segs = url.split("?")[0].split("/").filter(Boolean);
        const pages = this.files.filter((f) => /\/(page\.tsx|route\.ts)$/.test(f));
        const scored = [];
        for (const f of pages) {
          const parts = f.replace(/^app\/?/, "").replace(/\/?(page\.tsx|route\.ts)$/, "").split("/").filter(Boolean).filter((p) => !/^\(.*\)$/.test(p));
          const params = {};
          let ok = true, score = 0, i = 0;
          for (let j = 0; j < parts.length; j++) {
            const p = parts[j];
            let m;
            if ((m = p.match(/^\[\.\.\.(\w+)\]$/))) { if (i >= segs.length) { ok = false; break; } params[m[1]] = segs.slice(i); i = segs.length; score += 1; break; }
            if ((m = p.match(/^\[(\w+)\]$/))) { if (i >= segs.length) { ok = false; break; } params[m[1]] = decodeURIComponent(segs[i++]); score += 2; continue; }
            if (segs[i] !== p) { ok = false; break; }
            i++; score += 3;
          }
          if (ok && i === segs.length) scored.push({ f, params, score });
        }
        scored.sort((a, b) => b.score - a.score);
        return scored[0] || null;
      },
      mount(body) {
        const self = this;
        const urls = ["/", "/about", "/blog", "/blog/hello-world", "/shop/men/shoes/sale", "/pricing", "/dashboard/settings", "/api/users", "/contact"];
        body.innerHTML = `
          <div class="controls"><div class="w-stage" style="min-height:0;padding:10px">${self.files.map((f) => `<div class="route-file" data-f="${f}">${f}</div>`).join("")}</div></div>
          <div>
            <div class="ctrl"><label>Visit a URL</label><input class="w-input" value="/blog/hello-world"></div>
            <div class="quick-urls">${urls.map((u) => `<button class="btn sm" data-u="${u}">${u}</button>`).join("")}</div>
            <div class="result-box"></div>
          </div>`;
        const input = body.querySelector("input"), res = body.querySelector(".result-box");
        const upd = () => {
          let url = input.value.trim();
          if (!url.startsWith("/")) url = "/" + url;
          const hit = self.match(url);
          body.querySelectorAll(".route-file").forEach((d) => d.classList.remove("hit", "layout-hit"));
          if (!hit) {
            body.querySelector('[data-f="app/not-found.tsx"]').classList.add("hit");
            res.className = "result-box bad";
            res.innerHTML = `<strong>404</strong>: no file matches <code>${U.esc(url)}</code>, so Next.js renders <code>app/not-found.tsx</code>.`;
            return;
          }
          body.querySelector(`[data-f="${hit.f}"]`).classList.add("hit");
          const isApi = hit.f.endsWith("route.ts");
          const dir = hit.f.split("/").slice(0, -1);
          const layouts = self.files.filter((f) => f.endsWith("layout.tsx") && dir.join("/").startsWith(f.split("/").slice(0, -1).join("/")));
          if (!isApi) layouts.forEach((l) => body.querySelector(`[data-f="${l}"]`).classList.add("layout-hit"));
          const p = Object.keys(hit.params).length ? `<br>params: <code>${U.esc(JSON.stringify(hit.params))}</code>` : "";
          res.className = "result-box good";
          res.innerHTML = isApi
            ? `✓ API route handler <code>${hit.f}</code> runs on the server and returns JSON (no page UI).`
            : `✓ Renders <code>${hit.f}</code>${p}<br>Wrapped by layouts: ${layouts.map((l) => `<code>${l}</code>`).join(" → ")}` +
              (hit.f.includes("(marketing)") ? `<br><small>Folders in (parentheses) are <strong>route groups</strong>: they organize files without changing the URL.</small>` : "");
        };
        input.addEventListener("input", upd);
        body.addEventListener("click", (e) => { if (e.target.dataset.u) { input.value = e.target.dataset.u; upd(); } });
        upd();
      },
    },
  },

  loadScript(src) {
    Widgets._scripts = Widgets._scripts || {};
    if (!Widgets._scripts[src]) {
      Widgets._scripts[src] = new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = src; s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    return Widgets._scripts[src];
  },
};
