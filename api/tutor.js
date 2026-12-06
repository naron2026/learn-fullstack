/* ==========================================================
   AI tutor endpoint (Vercel serverless function): POST /api/tutor

   The browser sends a Firebase ID token and what the student is stuck on; this function
   checks the student's daily quota, builds the tutor prompt and streams the answer back
   as plain text. Providers are tried in order and the next one is used when one fails
   before its first word (rate limit, outage, bad model name):

     Groq  →  Google Gemini  →  OpenRouter (free models)

   Environment variables (Vercel → Project → Settings → Environment Variables):
     GROQ_API_KEY         https://console.groq.com/keys                 (main provider)
     GEMINI_API_KEY       https://aistudio.google.com/apikey            (optional fallback)
     OPENROUTER_API_KEY   https://openrouter.ai/settings/keys           (optional fallback)
     GROQ_MODEL / GEMINI_MODEL / OPENROUTER_MODEL   override the default models below
     FIREBASE_PROJECT_ID  defaults to the project in js/firebase-config.js
     TUTOR_DAILY_LIMIT    questions per student per day (default 30; keep it equal to the
                          number in firestore.rules → aiUsage)

   No npm packages: it uses fetch and the Firestore REST API with the student's own token,
   so firestore.rules both proves who they are and enforces the quota.
   ========================================================== */

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "codeflow-academy-bd17c";
// The web API key from js/firebase-config.js (not a secret). Only used to check a sign-in token
// while the aiUsage rule isn't published yet.
const FIREBASE_WEB_KEY = process.env.FIREBASE_API_KEY || "AIzaSyA2dnHBWRAyt59Mbh4EKJgD_LwgH_aF8vk";
const DAILY_LIMIT = parseInt(process.env.TUTOR_DAILY_LIMIT, 10) || 30;
const FIRST_TOKEN_TIMEOUT_MS = 15000;
const MAX_FILE_CHARS = 6000; // per file, so a request fits the free tiers' tokens-per-minute limits

const PROVIDERS = [
  {
    name: "groq",
    url: "https://api.groq.com/openai/v1/chat/completions",
    key: process.env.GROQ_API_KEY,
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    extra: { reasoning_effort: "low" },
  },
  {
    name: "gemini",
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    key: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || "gemini-flash-latest",
    extra: { reasoning_effort: "low" },
  },
  {
    name: "openrouter",
    url: "https://openrouter.ai/api/v1/chat/completions",
    key: process.env.OPENROUTER_API_KEY,
    model: process.env.OPENROUTER_MODEL || "openrouter/free",
    extra: {},
  },
].filter((p) => p.key);

const BASE = `You are a friendly, patient coding tutor on a beginner web development course (HTML, CSS, JavaScript, React, Node.js, Next.js).

Always:
- Use plain, simple English. The student may not be a native English speaker: short sentences, no jargon (or explain it when you must use it).
- Quote code in \`backticks\` and point to line numbers when you talk about the student's code.
- The student's code is shown with line numbers like "  3| ". They are only for reference: never copy them into code you write.
- Use only concepts the student has already learned (listed below). Do not introduce libraries, frameworks or advanced patterns they haven't seen, unless they ask about them directly.
- Guide, don't solve: never write the complete solution to the student's task or challenge. If they ask for the answer, encourage them and give the next, more specific hint instead.
- Only help with coding, web development and this course. Politely decline anything unrelated.`;

const ERROR_RULES = `
For this error:
- Explain what went wrong and point to the line that causes it.
- Give a hint or a question that leads to the fix. A one-line example of the idea is fine, but not the corrected program.
- Keep the whole answer under 120 words. At most 3 short bullet points. No headings.`;

const CHAT_RULES = `
This is a chat: the student asks questions about the lesson, their code, or web development in general.
- Explaining a concept fully, with a short example (under 10 lines) that is NOT their task, is good.
- When they ask about their own code, look at it (below) and refer to specific lines.
- Keep answers under 200 words unless they ask for more detail. Short paragraphs or bullets. Code examples in \`\`\` fences.
- End with a short question or a small thing to try when it helps them learn.`;

/* ---------- Firebase: who is asking, and have they used up today's questions? ---------- */

function uidFromToken(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return payload.user_id || payload.sub || null;
  } catch (e) {
    return null;
  }
}

// Asks Firebase Auth whether the token is a real, unexpired sign-in
async function tokenIsValid(token) {
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_WEB_KEY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: token }),
  });
  if (!r.ok) return false;
  const j = await r.json();
  return !!(j.users && j.users.length);
}

// Counts one question in aiUsage/{uid}, written with the student's own token: Firestore checks the
// token's signature and firestore.rules only allow +1 per call, on today's date, up to the limit.
// Resolves to { ok, status, remaining }.
async function countQuestion(token) {
  const uid = uidFromToken(token);
  if (!uid) return { ok: false, status: 401 };
  const docUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/aiUsage/${encodeURIComponent(uid)}`;
  const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json" };

  const got = await fetch(docUrl, { headers });
  if (got.status === 401) return { ok: false, status: 401 };
  if (got.status === 403) {
    // Firestore refused: the aiUsage rule in firestore.rules isn't published yet. Still require a real
    // sign-in, but don't count questions until it is.
    console.warn("[tutor] Firestore denied aiUsage: publish firestore.rules to turn on the daily limit");
    return (await tokenIsValid(token)) ? { ok: true, remaining: null } : { ok: false, status: 401 };
  }
  if (got.status === 429) {
    // Firestore's daily quota is used up: the student can't be counted today, but shouldn't lose the tutor
    console.warn("[tutor] Firestore quota exhausted: answering without counting the question");
    return (await tokenIsValid(token)) ? { ok: true, remaining: null } : { ok: false, status: 401 };
  }
  if (!got.ok && got.status !== 404) return { ok: false, status: 503 };
  const doc = got.status === 404 ? null : await got.json();

  const today = Math.floor(Date.now() / 86400000);
  const f = (doc && doc.fields) || {};
  const sameDay = doc && +(f.day && f.day.integerValue) === today;
  const count = sameDay ? +(f.count && f.count.integerValue) + 1 : 1;
  if (count > DAILY_LIMIT) return { ok: false, status: 429, remaining: 0 };

  const precondition = doc ? "currentDocument.updateTime=" + encodeURIComponent(doc.updateTime) : "currentDocument.exists=false";
  const put = await fetch(`${docUrl}?updateMask.fieldPaths=day&updateMask.fieldPaths=count&${precondition}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ fields: { day: { integerValue: String(today) }, count: { integerValue: String(count) } } }),
  });
  if (put.status === 401) return { ok: false, status: 401 };
  if (put.status === 429) return { ok: true, remaining: null }; // quota used up mid-way: the read above proved the sign-in
  // 403: the rules refused (limit reached); anything else, such as two questions at once, is worth a retry
  if (!put.ok) return { ok: false, status: put.status === 403 ? 429 : 503, remaining: 0 };
  return { ok: true, remaining: DAILY_LIMIT - count };
}

/* ---------- Prompt ---------- */

const clip = (s, n) => {
  s = String(s == null ? "" : s);
  return s.length > n ? s.slice(0, n) + "\n…(cut: the rest of this file was too long to send)" : s;
};

const FILE_NAMES = { html: "index.html", css: "style.css", js: "script.js" };

function buildMessages(b) {
  const files = b.files && typeof b.files === "object" ? b.files : {};
  const code = Object.keys(FILE_NAMES)
    .filter((k) => typeof files[k] === "string" && files[k].trim())
    .map((k) => {
      const numbered = clip(files[k], MAX_FILE_CHARS).split("\n").map((ln, i) => String(i + 1).padStart(3) + "| " + ln).join("\n");
      return `--- ${(b.fileNames && b.fileNames[k]) || FILE_NAMES[k]} ---\n${numbered}`;
    })
    .join("\n\n") || "(no code)";

  const context = [
    `Lesson: ${clip(b.lesson || "Free playground", 200)}`,
    `Playground type: ${clip(b.mode || "web", 20)}`,
    b.task ? `The task they are working on:\n${clip(b.task, 1500)}` : "",
    `Concepts the student has learned so far:\n${clip(b.concepts || "(not known: assume a beginner)", 2500)}`,
  ].filter(Boolean).join("\n\n");

  if (b.kind === "error") {
    return [
      { role: "system", content: BASE + "\n" + ERROR_RULES + "\n\n" + context },
      { role: "user", content: `Student's code:\n${code}\n\nTheir code printed this error when it ran:\n${clip(b.error, 1000)}\n\nExplain what the error means and help them find the cause.` },
    ];
  }

  if (b.kind === "chat") {
    // The conversation so far (the browser keeps it): the last 10 turns, ending with the student's question
    const turns = (Array.isArray(b.history) ? b.history : [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-10)
      .map((m) => ({ role: m.role, content: clip(m.content, 2000) }));
    while (turns.length && turns[0].role !== "user") turns.shift();
    if (!turns.length || turns[turns.length - 1].role !== "user") return null;
    const extra = [
      b.lessonText ? `The lesson's text (what the student is reading):\n${clip(b.lessonText, 4000)}` : "",
      b.includeCode === false ? "" : `The student's current code in the playground:\n${code}`,
    ].filter(Boolean).join("\n\n");
    return [{ role: "system", content: BASE + "\n" + CHAT_RULES + "\n\n" + context + (extra ? "\n\n" + extra : "") }].concat(turns);
  }

  return null;
}

/* ---------- Providers ---------- */

// Starts a streamed chat completion. Resolves to an async iterator of text pieces once the first
// piece has arrived, or throws, so the caller can move on to the next provider before sending anything.
async function openStream(p, messages) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FIRST_TOKEN_TIMEOUT_MS);
  try {
    const r = await fetch(p.url, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        Authorization: "Bearer " + p.key,
        "Content-Type": "application/json",
        ...(p.name === "openrouter" ? { "HTTP-Referer": "https://learn-fullstacks.vercel.app", "X-Title": "Codeflow Academy" } : {}),
      },
      body: JSON.stringify({ model: p.model, messages, stream: true, max_tokens: 1500, temperature: 0.4, ...p.extra }),
    });
    if (!r.ok) throw new Error(`${p.name} HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);

    const pieces = sse(r.body);
    const first = await pieces.next(); // still under the timeout
    if (first.done) throw new Error(p.name + " sent an empty answer");
    clearTimeout(timer);
    return (async function* () {
      yield first.value;
      yield* pieces;
    })();
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

// Reads an OpenAI-style server-sent event stream and yields the text of each delta
async function* sse(body) {
  const decoder = new TextDecoder();
  let buf = "";
  for await (const chunk of body) {
    buf += decoder.decode(chunk, { stream: true });
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const j = JSON.parse(data);
        if (j.error) throw new Error(j.error.message || "provider error");
        const text = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
        if (text) yield text;
      } catch (e) {
        if (e instanceof SyntaxError) continue; // a keep-alive or partial line
        throw e;
      }
    }
  }
}

/* ---------- Handler ---------- */

function fail(res, status, message) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error: message }));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return fail(res, 405, "Use POST");
  if (!PROVIDERS.length) return fail(res, 500, "The AI tutor isn't set up yet (no API key on the server).");

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== "object") return fail(res, 400, "Bad request");

  const messages = buildMessages(body);
  if (!messages) return fail(res, 400, "Unknown kind of question");

  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return fail(res, 401, "Sign in to use the AI tutor.");
  let quota;
  try { quota = await countQuestion(token); } catch (e) { quota = { ok: false, status: 503 }; }
  if (!quota.ok) {
    if (quota.status === 401) return fail(res, 401, "Your sign-in has expired. Please sign in again.");
    if (quota.status === 429) return fail(res, 429, `You've used all ${DAILY_LIMIT} tutor questions for today. They reset at midnight UTC: try to solve it yourself meanwhile, you've got this!`);
    return fail(res, 503, "The tutor couldn't check your daily limit. Please try again.");
  }

  let stream = null, used = null;
  for (const p of PROVIDERS) {
    try { stream = await openStream(p, messages); used = p; break; }
    catch (e) { console.warn("[tutor] provider failed, trying the next one:", e.message); }
  }
  if (!stream) return fail(res, 503, "The AI tutor is busy right now. Please try again in a minute.");

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Tutor-Provider", used.name);
  if (quota.remaining != null) res.setHeader("X-Tutor-Remaining", String(quota.remaining));
  try {
    for await (const text of stream) res.write(text);
  } catch (e) {
    console.warn("[tutor] stream broke off:", e.message);
    res.write("\n\n(The answer was cut off. Please ask again.)");
  }
  res.end();
};
