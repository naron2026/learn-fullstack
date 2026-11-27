/* ==========================================================
   AI check — for challenges: is the code more professional than a
   learner at this point in the course would write?
   Five fixed rules, scored in the browser (full points or 0):
     1 Beyond the level (25)     4 Too-perfect style (15)
     2 Professional extras (25)  5 Leftover AI text / emojis (15)
     3 Tutorial comments (20)
   Under 10 lines written → the total is halved. 65+ = AI detected.
   Starter code never counts, and when unsure a rule scores 0.
   ========================================================== */

const AICheck = (() => {
  // Features a learner only uses once a lesson has shown them. A feature counts as taught
  // when it appears anywhere in the lessons up to and including this challenge's lesson.
  const FEATURES = [
    ["async/await", /\basync\b|\bawait\b/], ["classes", /\bclass\s+[A-Z]\w*/], ["arrow functions", /=>/],
    [".map()", /\.map\(/], [".filter()", /\.filter\(/], [".reduce()", /\.reduce\(/], [".forEach()", /\.forEach\(/],
    ["spread / rest (...)", /\.\.\.[\w[{(]/], ["destructuring", /\b(?:const|let|var)\s*[{[]/],
    ["optional chaining (?.)", /\?\.[\w[(]/], ["nullish coalescing (??)", /\?\?/],
    ["try/catch", /\btry\s*\{/], ["throw", /\bthrow\b/], ["fetch()", /\bfetch\(/], ["promises", /\bnew Promise\b|\.then\(/],
    ["Map / Set", /\bnew (?:Map|Set)\b/], ["Object helpers", /\bObject\.(?:entries|keys|values|assign|freeze|fromEntries)\b/],
    ["Array.from", /\bArray\.from\b/], ["switch", /\bswitch\s*\(/], ["JSON", /\bJSON\.(?:parse|stringify)\b/],
    ["localStorage", /\blocalStorage\b/], ["addEventListener", /\baddEventListener\b/], ["querySelector", /\bquerySelector(?:All)?\b/],
    ["useEffect", /\buseEffect\b/], ["useRef", /\buseRef\b/], ["useMemo", /\buseMemo\b/], ["useCallback", /\buseCallback\b/],
    ["useReducer", /\buseReducer\b/], ["context", /\b(?:createContext|useContext)\b/], ["useId", /\buseId\b/], ["memo()", /\bmemo\(/],
    ["CSS grid", /display\s*:\s*grid/], ["flexbox", /display\s*:\s*(?:inline-)?flex/], ["media queries", /@media\b/],
    ["CSS variables", /var\(--|^\s*--[\w-]+\s*:/m], ["@keyframes", /@keyframes\b/], ["transitions", /\btransition\s*:/],
    ["clamp()", /\bclamp\(/], ["calc()", /\bcalc\(/], [":is() / :where() / :has()", /:(?:is|where|has)\(/],
    ["container queries", /@container\b/], ["@layer", /@layer\b/], ["grid-template-areas", /grid-template-areas/],
    ["ARIA attributes", /\baria-[a-z]+=/], ["role attribute", /\brole=/], ["<dialog>", /<dialog\b/], ["<template>", /<template\b/],
    ["responsive images", /<picture\b|\bsrcset=/], ["data- attributes", /\bdata-[\w-]+=/],
  ];

  // Extras a pro adds by habit. weight 2 = clear on its own, 1 = needs a second sign.
  // ask: if the exercise or starter mentions this, it was asked for.
  const EXTRAS = [
    ["JSDoc comments", 2, /@(?:param|returns?|type)\b/, /@param|jsdoc/i],
    ["type annotations", 2, /\(\s*\w+\s*:\s*(?:string|number|boolean|any|unknown)\b|\)\s*:\s*(?:string|number|boolean|void|any|Promise<)/, /typescript|type annotation/i],
    ["PropTypes", 2, /\bPropTypes\b|\.propTypes\s*=/, /proptypes/i],
    ['"use strict"', 2, /(['"])use strict\1/, /use strict/i],
    ["DOMContentLoaded wrapper", 2, /DOMContentLoaded/, /DOMContentLoaded/],
    ["IIFE wrapper", 2, /^\s*[;!]?\(\s*(?:async\s*)?(?:function\b|\(\)\s*=>)/, /IIFE/i],
    ["input validation", 1, /\btypeof\s+\w+\s*[!=]==?\s*['"]|\b(?:Number\.)?isNaN\(|\bNumber\.is(?:Finite|Integer)\(|\bArray\.isArray\(/, /valid|typeof|isNaN|isArray/i],
    ["error handling", 1, /\btry\s*\{|\bthrow new \w*Error\b|\.catch\(/, /error|throw|catch|fail/i],
  ];

  // Phrases chatbots wrap their answers in
  const AI_TEXT = /```|^\s*(?:\/\/|\/\*|\*|<!--|#)?\s*(?:here(?:'s| is| are) (?:the|your|a|an)\b|certainly[!,]|sure[!,]|as an ai\b|i hope this helps|feel free to|let me know|example usage|usage example|explanation\s*:|this (?:code|function|component|solution) (?:will|does|is|uses)\b)|(?:\/\/|#|<!--)\s*output\s*:/im;
  const EMOJI = /(?![\u0000-\u25ff])\p{Extended_Pictographic}/gu; // real emoji, not © ® ™ or arrows

  // Lesson text and code up to and including this lesson, cached per lesson
  const cache = {};
  function material(key) {
    if (cache[key]) return cache[key];
    const out = [];
    let done = false;
    COURSES.forEach((c) => c.lessons.forEach((l) => {
      if (done) return;
      l.blocks.forEach((b) => out.push(JSON.stringify(b)));
      if (c.id + "/" + l.id === key) done = true;
    }));
    return (cache[key] = out.join("\n").replace(/\\n/g, "\n").replace(/\\"/g, '"'));
  }

  // Code without strings and comments, so text inside them can't look like a feature
  const bare = (ln) => ln.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""').replace(/\/\/.*$|\/\*.*?(?:\*\/|$)|<!--.*?(?:-->|$)/g, "");
  const isComment = (t) => /^(?:\/\/|\/\*|\*|<!--)/.test(t);
  const hasComment = (t) => isComment(t) || /\s\/\/\s|\/\*.*\*\/\s*$|<!--.*-->\s*$/.test(t);
  const quote = (t) => (t.length > 70 ? t.slice(0, 67) + "…" : t);

  // b: the challenge block, id: "course/lesson#index", files: the learner's code by tab, names: tab → file name,
  // formatted: the learner used Prettier on this code
  function check(b, id, files, names, formatted) {
    const starter = { html: b.html, css: b.css, js: b.js };
    const given = (starter.html || "") + "\n" + (starter.css || "") + "\n" + (starter.js || "") + "\n" + (b.prompt || "");
    const taught = material(id.split("#")[0]) + "\n" + given;

    // The learner's own lines: anything that isn't an unchanged starter line
    const lines = [];
    for (const k in files) {
      const start = new Set((starter[k] || "").split("\n").map((s) => s.trim()).filter(Boolean));
      (files[k] || "").split("\n").forEach((raw, i) => {
        const t = raw.trim();
        if (t && !start.has(t)) lines.push({ file: names[k] || k, kind: k, n: i + 1, raw, t });
      });
    }
    const at = (l) => `${l.file}:${l.n} \`${quote(l.t)}\``;
    const rules = [];
    const add = (rule, name, points, note, hits) => rules.push({ rule, name, points, note, hits: hits.slice(0, 3).map(at) });

    // 1. Beyond the level: 2+ different features no lesson so far has shown
    const beyond = [];
    FEATURES.forEach(([name, re]) => {
      if (re.test(taught)) return;
      const hit = lines.find((l) => !isComment(l.t) && re.test(bare(l.raw)));
      if (hit) beyond.push([name, hit]);
    });
    if (beyond.length >= 2) add(1, "Beyond the level", 25, "Not taught yet: " + beyond.map((x) => x[0]).join(", "), beyond.map((x) => x[1]));

    // 2. Professional extras the exercise didn't ask for
    let weight = 0;
    const extras = [];
    EXTRAS.forEach(([name, w, re, ask]) => {
      if (ask.test(given)) return;
      const hit = lines.find((l) => re.test(l.raw));
      if (hit) { weight += w; extras.push([name, hit]); }
    });
    if (weight >= 2) add(2, "Professional extras", 25, "Not asked for: " + extras.map((x) => x[0]).join(", "), extras.map((x) => x[1]));

    // 3. Tutorial comments: comments on most of the code
    const comments = lines.filter((l) => hasComment(l.t));
    const code = lines.filter((l) => !isComment(l.t));
    if (comments.length >= 3 && comments.length >= code.length * 0.4) add(3, "Tutorial comments", 20, `${comments.length} comment lines for ${code.length} lines of code`, comments);

    // 4. Too-perfect style: a longer answer with no slip at all in indentation, spacing, quotes or semicolons.
    //    Skipped once the learner has formatted with Prettier, since it makes everyone's code uniform.
    if (code.length >= 12 && !formatted) {
      const indentOk = code.every((l) => /^( {2})*\S/.test(l.raw) || /^\t*\S/.test(l.raw));
      const noTrailing = code.every((l) => !/\s$/.test(l.raw));
      const js = code.filter((l) => l.kind === "js");
      const strings = js.flatMap((l) => l.raw.match(/(["'])(?:\\.|(?!\1).)*\1/g) || []);
      const oneQuote = new Set(strings.map((s) => s[0])).size <= 1;
      const stmts = js.filter((l) => /^(?:const|let|var|return|console\.|[\w.[\]]+\s*(?:\+\+|--|[-+*/]?=[^=>]))/.test(l.t));
      const semis = new Set(stmts.map((l) => /;\s*$/.test(l.t))).size <= 1;
      const css = code.filter((l) => l.kind === "css" && /^[\w-]+\s*:/.test(l.t));
      const cssOk = css.every((l) => /^[\w-]+: \S.*;$/.test(l.t));
      if (indentOk && noTrailing && oneQuote && semis && cssOk) add(4, "Too-perfect style", 15, "Fully uniform formatting, with none of the small slips normal for a learner", []);
    }

    // 5. Leftover AI text, or many emojis the exercise didn't ask for
    const aiText = lines.filter((l) => AI_TEXT.test(l.raw));
    const allowed = new Set(given.match(EMOJI) || []);
    const emojiLines = lines.filter((l) => (l.raw.match(EMOJI) || []).some((e) => !allowed.has(e)));
    const emojis = emojiLines.reduce((n, l) => n + (l.raw.match(EMOJI) || []).filter((e) => !allowed.has(e)).length, 0);
    if (aiText.length) add(5, "Leftover AI text", 15, "Text chatbots write to a reader", aiText);
    else if (emojis >= 3) add(5, "Leftover AI text", 15, `${emojis} emojis the exercise didn't ask for`, emojiLines);

    let score = rules.reduce((s, r) => s + r.points, 0);
    const short = lines.length < 10;
    if (short) score = Math.floor(score / 2);
    const level = score >= 65 ? "high" : score >= 40 ? "medium" : "low";
    const text = {
      low: { icon: "✍️", title: "Looks like your level", detail: "Nice: writing it yourself is how it sticks." },
      medium: { icon: "🤔", title: "Some signs of AI-written code", detail: "Parts of this look more advanced than this lesson. Make sure you can explain every line." },
      high: { icon: "🤖", title: "AI-generated code detected", detail: "Getting the answer from AI skips the learning. Press Reset and try writing it yourself; use the Hint if you're stuck." },
    }[level];
    return Object.assign({ score, level, rules, short, fails: level === "high" }, text);
  }

  return { check };
})();
