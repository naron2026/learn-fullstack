addCourse({
  id: "node",
  title: "Node.js & Express",
  short: "Node.js",
  icon: "N",
  color: "#4a9a3f",
  level: "Intermediate",
  description: "JavaScript on the server. Modules, files, events, HTTP servers and REST APIs with Express.",
  intro: "Node.js lets you run JavaScript **outside the browser**: on servers, in command-line tools, anywhere. It's how you build the **backend** that your React frontend talks to.\n\nThe playgrounds here use a **Node simulator** that runs in your browser, with an in-memory file system, `http`, `events` and a mini `express`. A special `request(url, options)` function acts as an HTTP client so you can test your servers. Everything you learn works the same in real Node.",
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: "intro",
      title: "Node.js, npm & Modules",
      summary: "What Node is, how to run it, npm packages and splitting code into modules.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## What is Node.js?
Node.js is a JavaScript **runtime** built on Chrome's V8 engine. Same language as the browser, but a different environment:

| Browser | Node.js |
| --- | --- |
| \`window\`, \`document\`, DOM | No DOM. Has \`process\`, \`fs\`, \`http\` instead |
| Sandboxed: can't read your files | Full access to files, network, OS |
| Runs on the user's device | Usually runs on a server |

## Running Node on your computer
1. Install from [nodejs.org](https://nodejs.org) (choose the LTS version)
2. Create a file \`index.js\`
3. Run it in the terminal with \`node index.js\`` },
        { type: "code", lang: "bash", title: "terminal", code: `
$ node --version
v22.11.0
$ mkdir my-app && cd my-app
$ npm init -y            # creates package.json
$ npm install express    # adds a dependency (into node_modules/)
$ node index.js` },
        { type: "text", md: `
## npm & package.json
**npm** is Node's package manager, with over two million open-source packages. \`package.json\` describes your project: its name, scripts and **dependencies**. Never commit \`node_modules/\` to git; anyone can recreate it with \`npm install\`.

## Modules
Split code into files. Node supports two module systems:` },
        { type: "code", lang: "js", run: null, title: "CommonJS (classic): math.js + index.js", code: `
// math.js
function add(a, b) { return a + b; }
const PI = 3.14159;
module.exports = { add, PI };

// index.js
const { add, PI } = require("./math");
console.log(add(2, 3), PI);` },
        { type: "code", lang: "js", run: null, title: "ES Modules (modern, set \"type\": \"module\" in package.json)", code: `
// math.js
export function add(a, b) { return a + b; }
export const PI = 3.14159;

// index.js
import { add, PI } from "./math.js";
console.log(add(2, 3), PI);` },
        { type: "text", md: `
## Built-in modules
Node ships with powerful modules: no install needed. Try some:` },
        { type: "playground", mode: "node", title: "Built-in modules",
          explain: `- \`require("os")\` and \`require("path")\` load modules built into Node, with nothing to install.
- \`os.platform()\` and \`os.cpus()\` describe the computer; \`process.version\`, \`process.cwd()\` and \`process.env\` describe the running program.
- \`path.join\` builds a file path with the right separators and resolves \`..\` (go up one folder).
- \`basename\`, \`extname\` and \`dirname\` split a path into file name, extension and folder; \`path.parse\` gives them all at once.

**Try this:** add \`console.log(path.join("a", "b", "../c"))\` and predict the result first.`,
          js: `const os = require("os");
const path = require("path");

console.log("Platform:", os.platform(), "| CPUs:", os.cpus().length);
console.log("Node version:", process.version);
console.log("Current dir:", process.cwd());
console.log("Env:", process.env.NODE_ENV);

// path builds file paths safely across operating systems
const file = path.join(__dirname, "uploads", "..", "images", "cat.png");
console.log(file);
console.log(path.basename(file), path.extname(file), path.dirname(file));
console.log(path.parse("/home/user/report.final.pdf"));` },
        { type: "quiz", questions: [
          { q: "Which of these is NOT available in Node.js by default?", options: ["`process`", "`require`", "`document`", "`setTimeout`"], answer: 2, explain: "There's no DOM in Node, so no `document` or `window`." },
          { q: "What command installs a package and adds it to package.json?", options: ["`node install x`", "`npm install x`", "`npm get x`", "`require x`"], answer: 1, explain: "`npm install <pkg>` (or `npm i`) downloads into node_modules and records it in dependencies." },
          { q: "In CommonJS, how do you export a function so other files can `require` it?", options: ["`export default fn`", "`module.exports = fn`", "`exports fn`", "`return fn`"], answer: 1, explain: "CommonJS uses `module.exports`. (`export` is ES Modules syntax.)" },
          { q: "Should `node_modules/` be committed to git?", options: ["Yes, always", "No, it's regenerated from package.json with `npm install`", "Only on Windows", "Only for private repos"], answer: 1, explain: "Add `node_modules` to `.gitignore`. `package-lock.json` *should* be committed though." },
        ] },
        { type: "challenge", title: "Path helpers", mode: "node",
          prompt: "Using the `path` module:\n\n1. Create `const uploadPath` = the result of joining `\"/app\"`, `\"uploads\"`, `\"avatar.png\"`\n2. Create `const ext` = the extension of `uploadPath` (should be `\".png\"`)\n3. Write a function `toJson(filename)` that replaces any extension with `.json`, e.g. `toJson(\"data.csv\")` → `\"data.json\"`",
          js: `const path = require("path");

// your code here
`,
          tests: [
            { name: "uploadPath is /app/uploads/avatar.png", code: "return uploadPath === '/app/uploads/avatar.png';" },
            { name: "ext is .png", code: "return ext === '.png';" },
            { name: "toJson(\"data.csv\") → \"data.json\"", code: "return toJson('data.csv') === 'data.json';" },
            { name: "toJson(\"report\") → \"report.json\"", code: "return toJson('report') === 'report.json';" },
          ],
          hint: "`path.basename(file, path.extname(file))` gives the name without its extension.",
          solution: { js: `const path = require("path");

const uploadPath = path.join("/app", "uploads", "avatar.png");
const ext = path.extname(uploadPath);

function toJson(filename) {
  return path.basename(filename, path.extname(filename)) + ".json";
}

console.log(uploadPath, ext, toJson("data.csv"));` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "fs",
      title: "Working with Files",
      summary: "Read and write files with the fs module, synchronously and asynchronously.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## The \`fs\` module
\`fs\` (file system) reads, writes and manages files. It comes in three flavours:

| Style | Example | When |
| --- | --- | --- |
| Sync | \`fs.readFileSync(p, "utf8")\` | Scripts and startup only. **Blocks** everything |
| Callback | \`fs.readFile(p, "utf8", (err, data) => …)\` | Older code |
| Promise | \`await fs.promises.readFile(p, "utf8")\` | ✅ Modern servers |

The simulator has a few files ready: \`notes.txt\`, \`data/users.json\` and \`package.json\`.` },
        { type: "playground", mode: "node", title: "Reading & writing files",
          explain: `- \`fs.readdirSync\` and \`fs.readFileSync\` are **synchronous**: simple, but they block everything until they finish.
- \`fs/promises\` methods are asynchronous and used with \`await\` inside an \`async\` function.
- Reading JSON is two steps: read the file as text, then \`JSON.parse\` it. Writing back uses \`JSON.stringify(users, null, 2)\` for readable formatting.
- \`appendFile\` adds to the end of a file instead of replacing it, which is perfect for logs.
- Reading a missing file throws an error with \`code\` \`ENOENT\`, caught here with \`try / catch\`.

**Try this:** press Run again and watch the user count and the log grow.`,
          height: 340, js: `const fs = require("fs");
const fsp = require("fs/promises");

// Sync: simple, but blocks
console.log(fs.readdirSync("."));
const notes = fs.readFileSync("notes.txt", "utf8");
console.log(notes.split("\\n").length, "lines of notes");

async function main() {
  // Read + parse JSON
  const raw = await fsp.readFile("data/users.json", "utf8");
  const users = JSON.parse(raw);
  console.log("Users:", users.map(u => u.name));

  // Modify + write back
  users.push({ id: 4, name: "Margaret", role: "user" });
  await fsp.writeFile("data/users.json", JSON.stringify(users, null, 2));
  console.log("Saved. Now", JSON.parse(await fsp.readFile("data/users.json", "utf8")).length, "users");

  // Append to a log
  await fsp.appendFile("app.log", new Date().toISOString() + " started\\n");
  console.log(await fsp.readFile("app.log", "utf8"));

  // Handling a missing file
  try {
    await fsp.readFile("nope.txt", "utf8");
  } catch (err) {
    console.error(err.code, "→", err.message);
  }
}
main();` },
        { type: "callout", kind: "warn", md: "Never use `*Sync` methods inside a request handler on a real server: while one user's file is being read, **every** other user waits." },
        { type: "quiz", questions: [
          { q: "What does `\"utf8\"` do in `readFileSync(p, \"utf8\")`?", options: ["Encrypts the file", "Returns a string instead of a raw Buffer", "Makes it async", "Sets permissions"], answer: 1, explain: "Without an encoding Node returns a Buffer of raw bytes." },
          { q: "What error code means a file doesn't exist?", options: ["`EEXIST`", "`ENOENT`", "`EACCES`", "`404`"], answer: 1, explain: "ENOENT = Error NO ENTry." },
          { q: "How do you turn a JS object into text to save as JSON?", options: ["`JSON.parse(obj)`", "`JSON.stringify(obj)`", "`obj.toString()`", "`String(obj)`"], answer: 1, explain: "`stringify` serialises; `parse` goes the other way." },
        ] },
        { type: "challenge", title: "Tiny JSON database", mode: "node",
          prompt: "Write two **async** functions that use `fs/promises`:\n\n1. `loadUsers()` reads `data/users.json` and returns the parsed array\n2. `addUser(name)` loads the users, adds `{ id, name, role: \"user\" }` where `id` is one more than the current highest id, saves the file, and returns the new user",
          js: `const fsp = require("fs/promises");
const FILE = "data/users.json";

async function loadUsers() {

}

async function addUser(name) {

}

addUser("Katherine").then(u => console.log("added", u));`,
          tests: [
            { name: "loadUsers returns an array of users", code: "const u = await loadUsers(); return Array.isArray(u) && u[0].name === 'Ada';" },
            { name: "addUser returns the new user with role \"user\"", code: "const u = await addUser('Test'); return u && u.name === 'Test' && u.role === 'user';" },
            { name: "New id is max + 1", code: "const all = await loadUsers(); const max = Math.max(...all.map(u => u.id)); const u = await addUser('Next'); return u.id === max + 1;" },
            { name: "File is actually updated", code: "const before = (await loadUsers()).length; await addUser('Persist'); const raw = require('fs').readFileSync('data/users.json', 'utf8'); return JSON.parse(raw).length === before + 1;" },
          ],
          hint: "`const id = Math.max(...users.map(u => u.id)) + 1;` then `await fsp.writeFile(FILE, JSON.stringify(users, null, 2));`",
          solution: { js: `const fsp = require("fs/promises");
const FILE = "data/users.json";

async function loadUsers() {
  const raw = await fsp.readFile(FILE, "utf8");
  return JSON.parse(raw);
}

async function addUser(name) {
  const users = await loadUsers();
  const id = Math.max(0, ...users.map(u => u.id)) + 1;
  const user = { id, name, role: "user" };
  users.push(user);
  await fsp.writeFile(FILE, JSON.stringify(users, null, 2));
  return user;
}

addUser("Katherine").then(u => console.log("added", u));` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "events",
      title: "Events & Async Patterns",
      summary: "EventEmitter, the callback → promise evolution, and the Node event loop.",
      minutes: 13,
      blocks: [
        { type: "text", md: `
## Event-driven architecture
Much of Node is built on **events**: a server emits \`"request"\`, a stream emits \`"data"\` and \`"end"\`. You can create your own with \`EventEmitter\`:

- \`emitter.on(name, fn)\` subscribes
- \`emitter.once(name, fn)\` subscribes for one event only
- \`emitter.emit(name, ...args)\` publishes
- \`emitter.off(name, fn)\` unsubscribes` },
        { type: "playground", mode: "node", title: "Custom events",
          explain: `- \`class Shop extends EventEmitter\` gives the shop the \`on\`, \`once\` and \`emit\` methods.
- \`this.emit("purchase", data)\` announces an event, and every listener for it runs with that data.
- Two listeners on \`"purchase"\` both run, in the order they were added.
- \`once\` listens only one time and then removes itself, so the fourth buyer gets no message.
- Code that emits doesn't need to know who's listening, which keeps parts of a program independent.

**Try this:** change \`once\` to \`on\` and run again.`,
          js: `const EventEmitter = require("events");

class Shop extends EventEmitter {
  constructor() {
    super();
    this.stock = 2;
  }
  buy(customer) {
    if (this.stock === 0) {
      this.emit("soldOut", customer);
      return;
    }
    this.stock--;
    this.emit("purchase", { customer, left: this.stock });
  }
}

const shop = new Shop();
shop.on("purchase", ({ customer, left }) => console.log(\`🛒 \${customer} bought one. \${left} left\`));
shop.on("purchase", () => console.log("   📧 sending receipt..."));
shop.once("soldOut", (c) => console.log(\`😢 Sorry \${c}, sold out!\`));

shop.buy("Ada");
shop.buy("Linus");
shop.buy("Grace");
shop.buy("Alan"); // "once" listener already removed: nothing logged` },
        { type: "text", md: `
## From callbacks to async/await
Older Node APIs use **error-first callbacks**: \`(err, result) => {}\`. Nesting them leads to "callback hell". \`util.promisify\` converts them to promises so you can use \`await\`.` },
        { type: "playground", mode: "node", title: "Callback → Promise",
          explain: `- \`getWeather\` is old **callback** style: it calls \`callback(error, result)\`, with the error first and \`null\` when there is none.
- \`util.promisify\` converts that kind of function into one that returns a Promise.
- With a Promise you can use \`await\` and \`Promise.all\` (two cities fetched at the same time).
- An error passed to the callback becomes a rejected Promise, which \`try / catch\` handles.

**Try this:** add a third city to the \`Promise.all\` and to the destructuring.`,
          js: `const util = require("util");

// An old-style callback API
function getWeather(city, callback) {
  setTimeout(() => {
    if (!city) return callback(new Error("City required"));
    callback(null, { city, temp: Math.round(15 + Math.random() * 10) });
  }, 200);
}

// Callback style
getWeather("Paris", (err, data) => {
  if (err) return console.error(err.message);
  console.log("callback:", data);
});

// Promisified
const getWeatherAsync = util.promisify(getWeather);

(async () => {
  const [a, b] = await Promise.all([getWeatherAsync("Tokyo"), getWeatherAsync("Lima")]);
  console.log("await:", a, b);
  try { await getWeatherAsync(""); } catch (e) { console.error("caught:", e.message); }
})();` },
        { type: "quiz", questions: [
          { q: "In an error-first callback `(err, data)`, what is `err` when it succeeds?", options: ["`undefined` or `null`", "`false`", "`0`", "An empty Error"], answer: 0, explain: "By convention, `err` is null/undefined on success." },
          { q: "What does `once()` do?", options: ["Emits the event once", "Registers a listener that is removed after it fires once", "Limits the emitter to one listener", "Delays the event"], answer: 1, explain: "The listener auto-unsubscribes after its first call." },
          { q: "What does `util.promisify(fn)` return?", options: ["A Promise", "A new function that returns a Promise", "An EventEmitter", "The callback"], answer: 1, explain: "It wraps an error-first-callback function into a promise-returning function." },
        ] },
        { type: "challenge", title: "Download tracker", mode: "node",
          prompt: "Create a class `Downloader` that **extends EventEmitter** with a method `start(chunks)` that:\n\n1. Emits `\"progress\"` with a percent number (e.g. 25, 50, 75, 100 for 4 chunks), once per chunk\n2. Then emits `\"done\"` once\n\nIt can be synchronous.",
          js: `const EventEmitter = require("events");

class Downloader /* extends ... */ {
  start(chunks) {

  }
}

// Try it (works once Downloader extends EventEmitter):
const d = new Downloader();
if (d.on) {
  d.on("progress", p => console.log(p + "%"));
  d.on("done", () => console.log("✅ done"));
  d.start(4);
}`,
          tests: [
            { name: "Downloader extends EventEmitter", code: "return new Downloader() instanceof require('events');" },
            { name: "Emits progress 25, 50, 75, 100 for 4 chunks", code: "const d = new Downloader(), got = []; d.on('progress', p => got.push(p)); d.start(4); await sleep(20); return got.join() === '25,50,75,100';" },
            { name: "Emits done exactly once, after progress", code: "const d = new Downloader(), got = []; d.on('progress', p => got.push(p)); d.on('done', () => got.push('done')); d.start(2); await sleep(20); return got.join() === '50,100,done';" },
          ],
          hint: "`for (let i = 1; i <= chunks; i++) this.emit(\"progress\", (i / chunks) * 100);` then `this.emit(\"done\")`.",
          solution: { js: `const EventEmitter = require("events");

class Downloader extends EventEmitter {
  start(chunks) {
    for (let i = 1; i <= chunks; i++) {
      this.emit("progress", Math.round((i / chunks) * 100));
    }
    this.emit("done");
  }
}

const d = new Downloader();
d.on("progress", p => console.log(p + "%"));
d.on("done", () => console.log("✅ done"));
d.start(4);` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "http",
      title: "Building an HTTP Server",
      summary: "How the web works under the hood: requests, responses, status codes, and a raw Node server.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## HTTP in 60 seconds
When your browser loads a page or calls an API, it sends an **HTTP request**, and a server sends back a **response**.

A **request** has a method (\`GET\`, \`POST\`, \`PUT\`, \`PATCH\`, \`DELETE\`), a URL path (\`/api/users?page=2\`), headers and sometimes a body.

A **response** has a status code, headers (like \`Content-Type\`) and a body (HTML, JSON, …).

| Status | Meaning |
| --- | --- |
| \`200\` OK / \`201\` Created | Success |
| \`301\` / \`302\` | Redirect |
| \`400\` Bad Request | Client sent invalid data |
| \`401\` / \`403\` | Not logged in / not allowed |
| \`404\` Not Found | No such resource |
| \`500\` Internal Server Error | The server crashed |` },
        { type: "playground", mode: "node", title: "A raw Node HTTP server",
          explain: `- \`http.createServer\` runs your function for **every** request, with \`req\` (what came in) and \`res\` (what you send back).
- Routing is just \`if\` checks on \`req.url\`.
- \`res.writeHead(status, headers)\` sets the status code and \`Content-Type\` (HTML, JSON or plain text).
- \`res.end(...)\` sends the body and finishes the response. JSON must be turned into text first with \`JSON.stringify\`.
- \`server.listen(3000)\` starts the server, and the simulated \`request()\` calls it like a browser would.

**Try this:** add an \`/api/hello\` route that returns \`{ message: "hi" }\`.`,
          height: 380, js: `const http = require("http");

const server = http.createServer((req, res) => {
  console.log("→", req.method, req.url);

  if (req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end("<h1>Welcome!</h1>");
  } else if (req.url === "/api/time") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ now: new Date().toISOString() }));
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
  }
});

server.listen(3000, async () => {
  console.log("Listening on http://localhost:3000");

  // In real life you'd open a browser or use curl.
  // Here, request() simulates a client:
  for (const url of ["/", "/api/time", "/missing"]) {
    const res = await request(url);
    console.log("←", res.status, res.body);
  }
});` },
        { type: "text", md: `
## Reading a request body
POST bodies arrive in **chunks** as a stream, so you listen for \`"data"\` and \`"end"\` events. (Express will do this for you in the next lesson. Notice how much nicer it gets!)` },
        { type: "playground", mode: "node", title: "Handling POST",
          explain: `- A POST body arrives in **chunks**, so the code collects them in the \`"data"\` event.
- The \`"end"\` event means the whole body has arrived; only then is it parsed with \`JSON.parse\`.
- Status \`201\` means "Created", the usual response after saving something new.
- \`return\` after handling the POST stops the code from also sending the \`405\` response.
- Any other method gets \`405 Method Not Allowed\`, as the GET request shows.

**Try this:** send a second POST with a different text and log the \`total\`.`,
          js: `const http = require("http");
const messages = [];

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/messages") {
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", () => {
      const msg = JSON.parse(body);
      messages.push(msg);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ saved: msg, total: messages.length }));
    });
    return;
  }
  res.writeHead(405);
  res.end("Method not allowed");
}).listen(3000, async () => {
  const r1 = await request("/messages", { method: "POST", body: { text: "Hi!" } });
  console.log(r1.status, r1.body);
  const r2 = await request("/messages", { method: "GET" });
  console.log(r2.status, r2.body);
});` },
        { type: "quiz", questions: [
          { q: "Which status code means a new resource was created?", options: ["200", "201", "204", "302"], answer: 1, explain: "201 Created is the standard response to a successful POST that creates something." },
          { q: "Which HTTP method is typically used to **read** data?", options: ["POST", "GET", "PUT", "DELETE"], answer: 1, explain: "GET retrieves data and should never change anything on the server." },
          { q: "A user requests data they aren't permitted to see while logged in. Best status?", options: ["400", "401", "403", "500"], answer: 2, explain: "403 Forbidden: authenticated, but not allowed. 401 means not authenticated at all." },
          { q: "What header tells the client the body is JSON?", options: ["`Accept: json`", "`Content-Type: application/json`", "`Body: json`", "`X-Json: true`"], answer: 1, explain: "`Content-Type` describes the format of the body being sent." },
        ] },
        { type: "challenge", title: "Health-check server", mode: "node",
          prompt: "Using only the `http` module, create a server and call `.listen(3000)` on it. It should handle:\n\n- `GET /health` → status **200**, JSON body `{ \"status\": \"ok\" }`\n- any other URL → status **404**",
          js: `const http = require("http");

// your server here
`,
          tests: [
            { name: "GET /health returns 200", code: "const r = await request('/health'); return r.status === 200;" },
            { name: "Body is JSON { status: \"ok\" }", code: "const r = await request('/health'); return r.body && r.body.status === 'ok';" },
            { name: "Unknown URL returns 404", code: "const r = await request('/nope'); return r.status === 404;" },
          ],
          hint: "Set the header with `res.writeHead(200, { \"Content-Type\": \"application/json\" })` and send `JSON.stringify({ status: \"ok\" })`.",
          solution: { js: `const http = require("http");

http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(3000, () => console.log("ready"));` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "express",
      title: "REST APIs with Express",
      summary: "Build a full CRUD API with routes, params, query strings and JSON bodies.",
      minutes: 18,
      blocks: [
        { type: "text", md: `
## Express: the most popular Node framework
Express wraps Node's \`http\` with a friendly API: routing by method + path, automatic JSON, URL parameters and **middleware**.

## REST conventions
A **REST API** maps HTTP methods onto a *resource* (like \`/api/todos\`):

| Method & path | Action | Success code |
| --- | --- | --- |
| \`GET /api/todos\` | List all | 200 |
| \`GET /api/todos/:id\` | Get one | 200 (404 if missing) |
| \`POST /api/todos\` | Create | 201 |
| \`PATCH /api/todos/:id\` | Update some fields | 200 |
| \`DELETE /api/todos/:id\` | Delete | 204 |` },
        { type: "playground", mode: "node", title: "A complete CRUD API",
          explain: `- \`app.use(express.json())\` parses JSON request bodies into \`req.body\` for every route.
- Routes are a method plus a path: \`app.get\`, \`app.post\`, \`app.patch\`, \`app.delete\`. Together they form CRUD (create, read, update, delete).
- \`:id\` in a path is a route parameter, read with \`req.params.id\`. It's always a **string**, hence \`Number(...)\`.
- \`req.query.done\` reads \`?done=true\` from the URL.
- \`res.status(404).json(...)\` sets a status and sends JSON; \`return\` stops the handler right there.

**Try this:** add a request that PATCHes todo 1's title, then GET it.`,
          height: 460, js: `const express = require("express");
const app = express();
app.use(express.json());              // parse JSON bodies into req.body

let todos = [
  { id: 1, title: "Learn Node", done: true },
  { id: 2, title: "Learn Express", done: false },
];
let nextId = 3;

// List (with optional ?done=true filter from the query string)
app.get("/api/todos", (req, res) => {
  let result = todos;
  if (req.query.done) result = todos.filter(t => String(t.done) === req.query.done);
  res.json(result);
});

// Read one: :id is a route parameter
app.get("/api/todos/:id", (req, res) => {
  const todo = todos.find(t => t.id === Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
});

// Create
app.post("/api/todos", (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "title is required" });
  const todo = { id: nextId++, title, done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

// Update
app.patch("/api/todos/:id", (req, res) => {
  const todo = todos.find(t => t.id === Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  Object.assign(todo, req.body);
  res.json(todo);
});

// Delete
app.delete("/api/todos/:id", (req, res) => {
  todos = todos.filter(t => t.id !== Number(req.params.id));
  res.sendStatus(204);
});

app.listen(3000, async () => {
  const log = (label, r) => console.log(label, "→", r.status, r.body);
  log("GET all", await request("/api/todos"));
  log("POST", await request("/api/todos", { method: "POST", body: { title: "Build an API" } }));
  log("POST bad", await request("/api/todos", { method: "POST", body: {} }));
  log("PATCH", await request("/api/todos/2", { method: "PATCH", body: { done: true } }));
  log("GET ?done=false", await request("/api/todos?done=false"));
  log("DELETE", await request("/api/todos/1", { method: "DELETE" }));
  log("GET 1", await request("/api/todos/1"));
});` },
        { type: "callout", kind: "tip", md: "Route params are always **strings**. `req.params.id` is `\"2\"`, not `2`, so convert with `Number()` before comparing with `===`." },
        { type: "text", md: `
## Connecting to your React frontend
From a React component you'd call this API with \`fetch\`:` },
        { type: "code", lang: "jsx", run: null, code: `
useEffect(() => {
  fetch("/api/todos").then(r => r.json()).then(setTodos);
}, []);

async function addTodo(title) {
  const res = await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  const created = await res.json();
  setTodos(todos => [...todos, created]);
}` },
        { type: "quiz", questions: [
          { q: "In the route `/users/:id`, how do you read the id?", options: ["`req.query.id`", "`req.params.id`", "`req.body.id`", "`req.id`"], answer: 1, explain: "`:id` is a route parameter, available on `req.params`." },
          { q: "For `/search?q=cats`, how do you read `cats`?", options: ["`req.params.q`", "`req.query.q`", "`req.body.q`", "`req.search`"], answer: 1, explain: "Query string values live on `req.query`." },
          { q: "What's `req.body` if you forget `app.use(express.json())`?", options: ["The parsed object", "`undefined`", "A string", "An error is thrown"], answer: 1, explain: "Without the JSON middleware, the body isn't parsed." },
          { q: "Which method + path is RESTful for deleting product 7?", options: ["`POST /deleteProduct?id=7`", "`GET /products/7/delete`", "`DELETE /products/7`", "`PUT /products/delete/7`"], answer: 2, explain: "REST uses the HTTP method to express the action on the resource URL." },
        ] },
        { type: "challenge", title: "Books API", mode: "node",
          prompt: "Build an Express API for books (start with the `books` array) and call `app.listen(3000)`:\n\n1. `GET /api/books` → 200 with all books\n2. `GET /api/books/:id` → the book, or **404** with `{ error }` if not found\n3. `POST /api/books` with `{ title, author }` → **201** with the new book (give it a new id). If `title` is missing → **400**",
          js: `const express = require("express");
const app = express();
app.use(express.json());

const books = [
  { id: 1, title: "Dune", author: "Frank Herbert" },
  { id: 2, title: "Neuromancer", author: "William Gibson" },
];

// your routes here

app.listen(3000);`,
          tests: [
            { name: "GET /api/books lists 2+ books", code: "const r = await request('/api/books'); return r.status === 200 && Array.isArray(r.body) && r.body.length >= 2;" },
            { name: "GET /api/books/2 returns Neuromancer", code: "const r = await request('/api/books/2'); return r.status === 200 && r.body.title === 'Neuromancer';" },
            { name: "GET /api/books/99 returns 404", code: "const r = await request('/api/books/99'); return r.status === 404;" },
            { name: "POST creates a book with 201", code: "const r = await request('/api/books', { method: 'POST', body: { title: 'Snow Crash', author: 'Neal Stephenson' } }); const all = await request('/api/books'); return r.status === 201 && r.body.id && r.body.title === 'Snow Crash' && all.body.some(b => b.title === 'Snow Crash');" },
            { name: "POST without title returns 400", code: "const r = await request('/api/books', { method: 'POST', body: { author: 'x' } }); return r.status === 400;" },
          ],
          hint: "Copy the patterns from the CRUD example above. For a new id: `Math.max(...books.map(b => b.id)) + 1`.",
          solution: { js: `const express = require("express");
const app = express();
app.use(express.json());

const books = [
  { id: 1, title: "Dune", author: "Frank Herbert" },
  { id: 2, title: "Neuromancer", author: "William Gibson" },
];

app.get("/api/books", (req, res) => res.json(books));

app.get("/api/books/:id", (req, res) => {
  const book = books.find(b => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

app.post("/api/books", (req, res) => {
  const { title, author } = req.body;
  if (!title) return res.status(400).json({ error: "title is required" });
  const book = { id: Math.max(0, ...books.map(b => b.id)) + 1, title, author };
  books.push(book);
  res.status(201).json(book);
});

app.listen(3000);` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "middleware",
      title: "Middleware, Errors & Security",
      summary: "Logging, authentication, centralized error handling, environment variables and production tips.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Middleware
**Middleware** are functions that run *between* the request arriving and your route handler. Each one receives \`(req, res, next)\` and either sends a response or calls \`next()\` to pass control along the chain.

\`request → logger → auth → route handler → response\`

Uses: logging, parsing bodies, authentication, rate limiting, CORS headers…

## Error-handling middleware
A middleware with **four** arguments \`(err, req, res, next)\` catches errors. Put it **last**. Call \`next(err)\`, or just throw inside an async handler (Express 5), to reach it.` },
        { type: "playground", mode: "node", title: "Logger, auth guard & error handler",
          explain: `- Middleware is a function \`(req, res, next)\` that runs **before** your route. It either responds or calls \`next()\` to pass the request on.
- The logger runs for every request and logs the status and timing when the response finishes.
- \`requireAuth\` is added only to \`/private\`. It checks the \`Authorization\` header and attaches \`req.user\` for the handler.
- A missing or wrong token gets \`401 Unauthorized\` and never reaches the route.
- The error handler has **four** parameters, is registered last, and catches the crash from \`/boom\` without exposing the real message.

**Try this:** send \`/private\` with the wrong token, for example \`"Bearer nope"\`.`,
          height: 460, js: `const express = require("express");
const app = express();
app.use(express.json());

// 1. Logger: runs for every request
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => console.log(\`  [log] \${req.method} \${req.path} → \${res.statusCode} (\${Date.now() - start}ms)\`));
  next();
});

// 2. Auth middleware: only applied where we choose
function requireAuth(req, res, next) {
  const token = req.headers["authorization"];
  if (token !== "Bearer secret123") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  req.user = { name: "Ada" };          // attach data for later handlers
  next();
}

app.get("/public", (req, res) => res.json({ msg: "Anyone can see this" }));
app.get("/private", requireAuth, (req, res) => res.json({ msg: \`Hello \${req.user.name}\` }));

// 3. A route that crashes
app.get("/boom", async (req, res) => {
  throw new Error("Database connection lost");
});

// 4. Error handler: four arguments, registered last
app.use((err, req, res, next) => {
  console.error("  [error]", err.message);
  res.status(500).json({ error: "Something went wrong" }); // don't leak details!
});

app.listen(3000, async () => {
  console.log((await request("/public")).body);
  console.log((await request("/private")).body);
  console.log((await request("/private", { headers: { Authorization: "Bearer secret123" } })).body);
  console.log((await request("/boom")).body);
});` },
        { type: "text", md: `
## Production checklist
- **Environment variables**: never hard-code secrets. Read them from \`process.env.DATABASE_URL\` (load a local \`.env\` file with \`node --env-file=.env\`). Never commit \`.env\`!
- **Validate all input** on the server (libraries like **zod** help). Never trust the client.
- **Hash passwords** with bcrypt or argon2. Never store them as plain text.
- **Use HTTPS**, set security headers (the **helmet** package), and enable **CORS** only for origins you trust.
- **Use a real database** (PostgreSQL, MongoDB, SQLite) instead of in-memory arrays.
- **Rate-limit** login and other sensitive endpoints.` },
        { type: "callout", kind: "warn", md: "The #1 beginner security mistake is building SQL queries with string concatenation (`\"... WHERE id = \" + req.params.id`). That allows **SQL injection**. Always use parameterized queries or an ORM." },
        { type: "quiz", questions: [
          { q: "What happens if a middleware neither sends a response nor calls `next()`?", options: ["Express skips it", "The request hangs forever", "A 404 is sent", "It throws"], answer: 1, explain: "The chain stops and the client waits until it times out." },
          { q: "How does Express recognise an error-handling middleware?", options: ["It's named `errorHandler`", "It has 4 parameters `(err, req, res, next)`", "It's registered first", "It uses `app.error()`"], answer: 1, explain: "Express checks the function's arity: four arguments means error handler." },
          { q: "Where should an API key be stored?", options: ["Hard-coded in the source", "In an environment variable", "In the frontend code", "In a public GitHub repo"], answer: 1, explain: "Secrets belong in environment variables (and a secrets manager in production)." },
        ] },
        { type: "challenge", title: "API key guard", mode: "node",
          prompt: "1. Write middleware `apiKey(req, res, next)` that responds **401** with `{ error: \"Missing API key\" }` unless the `x-api-key` header equals `\"letmein\"`\n2. Protect `GET /api/secret` (returns `{ secret: 42 }`) with it\n3. Leave `GET /api/open` (returns `{ open: true }`) public\n4. Add an error-handling middleware that returns **500** with `{ error: \"Server error\" }`, and a route `GET /api/crash` that throws",
          js: `const express = require("express");
const app = express();

// your code here

app.listen(3000);`,
          tests: [
            { name: "/api/open is public", code: "const r = await request('/api/open'); return r.status === 200 && r.body.open === true;" },
            { name: "/api/secret without key → 401", code: "const r = await request('/api/secret'); return r.status === 401 && r.body.error === 'Missing API key';" },
            { name: "/api/secret with key → 42", code: "const r = await request('/api/secret', { headers: { 'x-api-key': 'letmein' } }); return r.status === 200 && r.body.secret === 42;" },
            { name: "/api/crash handled with 500 JSON", code: "const r = await request('/api/crash'); return r.status === 500 && r.body && r.body.error === 'Server error';" },
          ],
          hint: "Read the header with `req.headers[\"x-api-key\"]`. Use it per-route: `app.get(\"/api/secret\", apiKey, handler)`. The error handler goes after all routes.",
          solution: { js: `const express = require("express");
const app = express();

function apiKey(req, res, next) {
  if (req.headers["x-api-key"] !== "letmein") {
    return res.status(401).json({ error: "Missing API key" });
  }
  next();
}

app.get("/api/open", (req, res) => res.json({ open: true }));
app.get("/api/secret", apiKey, (req, res) => res.json({ secret: 42 }));
app.get("/api/crash", () => { throw new Error("kaboom"); });

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: "Server error" });
});

app.listen(3000);` } },
      ],
    },
  ],
});
