/* ==========================================================
   Color swatches — VS Code-style color previews in the editors.
   A swatch sits before each color: hex, rgb/rgba and hsl/hsla anywhere,
   plus 3/4-digit hex and named colors in CSS (the CSS tab and <style>),
   and Tailwind color classes (bg-sky-500, hover:text-white/80, @apply…).
   Clicking it opens a picker (saturation/brightness, alpha, hue) with an
   eyedropper to take a color from anywhere on screen (Chrome and Edge).
   ========================================================== */

const ColorSwatches = (() => {
  const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
  const FUNC = /\b(?:rgba?|hsla?)\(\s*[-+\d.%\s,/]+\)/gi;
  const WORD = /\b[a-z]{3,20}\b/gi;
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
  const rgbOf = (h) => ({ r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) });

  // Tailwind v4's palette (theme.css, its oklch values converted to sRGB hex)
  const TW_SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  const TW_COLORS = {
    red: "fef2f2 ffe2e2 ffc9c9 ffa2a2 ff6467 fb2c36 e7000b c10007 9f0712 82181a 460809",
    orange: "fff7ed ffedd4 ffd6a7 ffb86a ff8904 ff6900 f54900 ca3500 9f2d00 7e2a0c 441306",
    amber: "fffbeb fef3c6 fee685 ffd230 ffb900 fe9a00 e17100 bb4d00 973c00 7b3306 461901",
    yellow: "fefce8 fef9c2 fff085 ffdf20 fdc700 f0b100 d08700 a65f00 894b00 733e0a 432004",
    lime: "f7fee7 ecfcca d8f999 bbf451 9ae600 7ccf00 5ea500 497d00 3c6300 35530e 192e03",
    green: "f0fdf4 dcfce7 b9f8cf 7bf1a8 05df72 00c950 00a63e 008236 016630 0d542b 032e15",
    emerald: "ecfdf5 d0fae5 a4f4cf 5ee9b5 00d492 00bc7d 009966 007a55 006045 004f3b 002c22",
    teal: "f0fdfa cbfbf1 96f7e4 46ecd5 00d5be 00bba7 009689 00786f 005f5a 0b4f4a 022f2e",
    cyan: "ecfeff cefafe a2f4fd 53eafd 00d3f2 00b8db 0092b8 007595 005f78 104e64 053345",
    sky: "f0f9ff dff2fe b8e6fe 74d4ff 00bcff 00a6f4 0084d1 0069a8 00598a 024a70 052f4a",
    blue: "eff6ff dbeafe bedbff 8ec5ff 51a2ff 2b7fff 155dfc 1447e6 193cb8 1c398e 162456",
    indigo: "eef2ff e0e7ff c6d2ff a3b3ff 7c86ff 615fff 4f39f6 432dd7 372aac 312c85 1e1a4d",
    violet: "f5f3ff ede9fe ddd6ff c4b4ff a684ff 8e51ff 7f22fe 7008e7 5d0ec0 4d179a 2f0d68",
    purple: "faf5ff f3e8ff e9d4ff dab2ff c27aff ad46ff 9810fa 8200db 6e11b0 59168b 3c0366",
    fuchsia: "fdf4ff fae8ff f6cfff f4a8ff ed6aff e12afb c800de a800b7 8a0194 721378 4b004f",
    pink: "fdf2f8 fce7f3 fccee8 fda5d5 fb64b6 f6339a e60076 c6005c a3004c 861043 510424",
    rose: "fff1f2 ffe4e6 ffccd3 ffa1ad ff637e ff2056 ec003f c70036 a50036 8b0836 4d0218",
    slate: "f8fafc f1f5f9 e2e8f0 cad5e2 90a1b9 62748e 45556c 314158 1d293d 0f172b 020618",
    gray: "f9fafb f3f4f6 e5e7eb d1d5dc 99a1af 6a7282 4a5565 364153 1e2939 101828 030712",
    zinc: "f4f4f5 e4e4e7 d4d4d8 9f9fa9 71717b 52525c 3f3f46 27272a 18181b 09090b",
    stone: "fafaf9 f5f5f4 e7e5e4 d6d3d1 a6a09b 79716b 57534d 44403b 292524 1c1917 0c0a09",
    mauve: "f3f1f3 e7e4e7 d7d0d7 a89ea9 79697b 594c5b 463947 2a212c 1d161e 0c090c",
    olive: "fbfbf9 f4f4f0 e8e8e3 d8d8d0 abab9c 7c7c67 5b5b4b 474739 2b2b22 1d1d16 0c0c09",
    mist: "f9fbfb f1f3f3 e3e7e8 d0d6d8 9ca8ab 67787c 4b585b 394447 22292b 161b1d 090b0c",
    taupe: "fbfaf9 f3f1f1 e8e4e3 d8d2d0 aba09c 7c6d67 5b4f4b 473c39 2b2422 1d1816 0c0a09",
  };
  const TW = { black: rgbOf("000000"), white: rgbOf("ffffff") };
  Object.entries(TW_COLORS).forEach(([name, list]) => list.split(" ").forEach((h, i) => { TW[name + "-" + TW_SHADES[i]] = rgbOf(h); }));
  // Utility, then color, then an optional /opacity; variants (hover:, md:) and ! stay part of the class
  const TW_PREFIX = "bg|text|border(?:-[xytrblse])?|outline|ring(?:-offset)?|inset-ring|divide|decoration|placeholder|caret|accent|fill|stroke|(?:inset-)?shadow|from|via|to";
  const TW_CLASS = new RegExp(`(?<![\\w-])((?:[\\w-]+:)*!?)(${TW_PREFIX})-([a-z]+(?:-\\d{2,3})?)(?:/(\\d{1,3}))?(?![\\w-])`, "g");

  // The browser's own CSS color parser, through a canvas: { r, g, b, a } or null
  const ctx = document.createElement("canvas").getContext("2d");
  const cache = new Map();
  function parse(text) {
    const key = text.toLowerCase();
    if (cache.has(key)) return cache.get(key);
    let out = null;
    if (ctx) {
      // An invalid color leaves fillStyle unchanged, so try it on two different starting colors
      ctx.fillStyle = "#010203"; ctx.fillStyle = text; const a = ctx.fillStyle;
      ctx.fillStyle = "#040506"; ctx.fillStyle = text;
      if (a === ctx.fillStyle) {
        if (a[0] === "#") out = { r: parseInt(a.slice(1, 3), 16), g: parseInt(a.slice(3, 5), 16), b: parseInt(a.slice(5, 7), 16), a: 1 };
        else { const m = a.match(/[\d.]+/g); if (m) out = { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] }; }
      }
    }
    cache.set(key, out);
    return out;
  }

  function toHsv({ r, g, b }) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
  }
  function fromHsv(h, s, v) {
    const f = (n) => { const k = (n + h / 60) % 6; return (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255; };
    return { r: f(5), g: f(3), b: f(1) };
  }
  function toHsl({ r, g, b }) {
    const { h } = toHsv({ r, g, b });
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function oklab({ r, g, b }) {
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    [r, g, b] = [r, g, b].map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  const TW_LAB = Object.entries(TW).map(([name, c]) => [name, oklab(c)]);
  // The Tailwind color closest to c, by perceived difference
  function nearest(c) {
    const p = oklab(c);
    let best = "", dist = Infinity;
    TW_LAB.forEach(([name, q]) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < dist) { dist = d; best = name; } });
    return best;
  }

  const hex2 = (n) => Math.round(n).toString(16).padStart(2, "0");
  const alpha = (a) => +a.toFixed(2);
  const kindOf = (text) => (/^rgb/i.test(text) ? "rgb" : /^hsl/i.test(text) ? "hsl" : "hex");
  // Tailwind classes switch between the nearest palette color and an exact arbitrary value
  const NEXT = { hex: "rgb", rgb: "hsl", hsl: "hex", tw: "twarb", twarb: "tw" };
  // head: a Tailwind class's variants and utility, e.g. "hover:bg"
  function format(c, kind, head) {
    if (kind === "tw") return head + "-" + nearest(c) + (c.a < 1 ? "/" + Math.round(c.a * 20) * 5 : "");
    if (kind === "twarb") return head + "-[" + format(c, "hex") + "]";
    const [r, g, b] = [c.r, c.g, c.b].map(Math.round);
    if (kind === "rgb") return c.a < 1 ? `rgba(${r}, ${g}, ${b}, ${alpha(c.a)})` : `rgb(${r}, ${g}, ${b})`;
    if (kind === "hsl") { const h = toHsl(c); return c.a < 1 ? `hsla(${h.h}, ${h.s}%, ${h.l}%, ${alpha(c.a)})` : `hsl(${h.h}, ${h.s}%, ${h.l}%)`; }
    return "#" + hex2(r) + hex2(g) + hex2(b) + (c.a < 1 ? hex2(c.a * 255) : "");
  }
  const css = (c) => `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${c.a})`;
  const darkText = (c) => c.a < 0.5 || 0.299 * c.r + 0.587 * c.g + 0.114 * c.b > 150;

  // Colors on one line, as { ch, text, color, kind, head? }
  function find(cm, line) {
    const text = cm.getLine(line), out = [];
    const pos = (ch) => CodeMirror.Pos(line, ch + 1);
    const type = (ch) => cm.getTokenTypeAt(pos(ch)) || "";
    const inCss = (ch) => cm.getModeAt(pos(ch)).name === "css";
    const take = (re, ok) => {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text))) if (ok(m) && !/comment/.test(type(m.index)) && parse(m[0])) out.push({ ch: m.index, text: m[0], color: parse(m[0]), kind: kindOf(m[0]) });
    };
    take(FUNC, () => true);
    // Outside CSS, short hex like #add is more likely a link or an id than a color
    take(HEX, (m) => !/[\w&]/.test(text[m.index - 1] || "") && (m[0].length >= 7 || inCss(m.index)));
    take(WORD, (m) => inCss(m.index) && /keyword/.test(type(m.index)));
    TW_CLASS.lastIndex = 0;
    let m;
    while ((m = TW_CLASS.exec(text))) {
      const rgb = TW[m[3]];
      if (rgb && !/comment/.test(type(m.index))) out.push({ ch: m.index, text: m[0], color: Object.assign({}, rgb, { a: m[4] ? Math.min(100, +m[4]) / 100 : 1 }), kind: "tw", head: m[1] + m[2] });
    }
    return out.sort((a, b) => a.ch - b.ch);
  }

  function attach(cm) {
    let marks = [], timer;
    const scan = () => cm.operation(() => {
      marks.forEach((m) => m.clear());
      marks = [];
      for (let line = 0; line < cm.lineCount(); line++) {
        find(cm, line).forEach((item) => {
          const { ch, color } = item;
          const el = document.createElement("span");
          el.className = "cm-swatch";
          el.title = "Click to change the color";
          el.innerHTML = `<i style="background:${css(color)}"></i>`;
          el.addEventListener("mousedown", (e) => { e.preventDefault(); e.stopPropagation(); open(cm, el, CodeMirror.Pos(line, ch), item); });
          marks.push(cm.setBookmark(CodeMirror.Pos(line, ch), { widget: el, insertLeft: true }));
        });
      }
    });
    cm.on("changes", () => { clearTimeout(timer); timer = setTimeout(scan, 150); });
    scan();
  }

  /* ---------- Picker ---------- */
  let close = null;
  const DROPPER = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>';

  function open(cm, anchor, from, item) {
    if (close) close();
    const orig = item.color, head = item.head || "";
    let kind = item.kind, len = item.text.length, hsv = toHsv(orig), a = orig.a, dropping = false, raf = 0;
    const el = document.createElement("div");
    el.className = "cp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Color picker");
    el.innerHTML = `
      <div class="cp-head">
        <button class="cp-orig" title="Original color: click to restore" aria-label="Restore original color"></button>
        <button class="cp-text" title="${head ? "Click to switch between the nearest Tailwind color and an exact [#hex] value" : "Click to switch between hex, rgb and hsl"}"></button>
        ${"EyeDropper" in window ? `<button class="cp-drop" title="Pick a color from anywhere on screen" aria-label="Eyedropper">${DROPPER}</button>` : ""}
      </div>
      <div class="cp-body">
        <div class="cp-sv"><span class="cp-knob"></span></div>
        <div class="cp-alpha"><div class="cp-fill"></div><span class="cp-bar"></span></div>
        <div class="cp-hue"><span class="cp-bar"></span></div>
      </div>`;
    document.body.appendChild(el);
    const $ = (s) => el.querySelector(s);
    $(".cp-orig").style.background = css(orig);

    const color = () => Object.assign(fromHsv(hsv.h, hsv.s, hsv.v), { a });
    // A Tailwind class snaps to the palette, so the header shows the color it will really be
    const shown = (c) => (kind === "tw" ? Object.assign({}, TW[nearest(c)], { a: Math.round(c.a * 20) / 20 }) : c);
    const render = () => {
      const c = color(), bar = $(".cp-head");
      bar.style.background = css(shown(c));
      bar.classList.toggle("light", darkText(shown(c)));
      $(".cp-text").textContent = format(c, kind, head);
      $(".cp-sv").style.background = `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h}, 100%, 50%))`;
      $(".cp-knob").style.left = hsv.s * 100 + "%";
      $(".cp-knob").style.top = (1 - hsv.v) * 100 + "%";
      $(".cp-fill").style.background = `linear-gradient(to bottom, ${css(Object.assign({}, c, { a: 1 }))}, transparent)`;
      $(".cp-alpha .cp-bar").style.top = (1 - a) * 100 + "%";
      $(".cp-hue .cp-bar").style.top = (hsv.h / 360) * 100 + "%";
    };
    // Writes the color into the code; "+color" edits in a row merge into one undo step
    const write = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const t = format(color(), kind, head);
        cm.replaceRange(t, from, CodeMirror.Pos(from.line, from.ch + len), "+color");
        len = t.length;
      });
      render();
    };
    const set = (c) => { hsv = toHsv(c); a = c.a; write(); };

    const drag = (box, fn) => box.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      box.setPointerCapture(e.pointerId);
      const move = (ev) => { const r = box.getBoundingClientRect(); fn(clamp((ev.clientX - r.left) / r.width), clamp((ev.clientY - r.top) / r.height)); write(); };
      const up = () => { box.removeEventListener("pointermove", move); box.removeEventListener("pointerup", up); box.removeEventListener("pointercancel", up); };
      move(e);
      box.addEventListener("pointermove", move);
      box.addEventListener("pointerup", up);
      box.addEventListener("pointercancel", up);
    });
    drag($(".cp-sv"), (x, y) => { hsv.s = x; hsv.v = 1 - y; });
    drag($(".cp-alpha"), (x, y) => { a = +(1 - y).toFixed(2); });
    drag($(".cp-hue"), (x, y) => { hsv.h = Math.min(359.9, y * 360); });
    $(".cp-orig").addEventListener("click", () => set(orig));
    $(".cp-text").addEventListener("click", () => { kind = NEXT[kind]; write(); });
    const drop = $(".cp-drop");
    if (drop) drop.addEventListener("click", async () => {
      dropping = true;
      try { const r = await new EyeDropper().open(); set(Object.assign(parse(r.sRGBHex), { a: 1 })); } catch (e) { /* cancelled with Esc */ }
      dropping = false;
    });

    // Below the swatch, or above it when there's no room; always inside the window
    const r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = clamp(r.left - 12, 8, window.innerWidth - w - 8) + "px";
    el.style.top = (r.bottom + 6 + h < window.innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + "px";
    render();

    const shut = () => {
      el.remove();
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", key, true);
      window.removeEventListener("resize", shut);
      cm.off("change", edited);
      cm.off("scroll", shut);
      close = null;
    };
    const outside = (e) => { if (!dropping && !el.contains(e.target)) shut(); };
    const key = (e) => { if (e.key === "Escape" && !dropping) { e.preventDefault(); e.stopPropagation(); shut(); cm.focus(); } };
    const edited = (_, change) => { if (change.origin !== "+color") shut(); };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", key, true);
    window.addEventListener("resize", shut);
    cm.on("change", edited);
    cm.on("scroll", shut);
    close = shut;
  }

  return { attach };
})();
