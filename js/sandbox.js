/* ==========================================================
   Sandbox — runs learner code inside an isolated iframe.
   Modes: "web" (HTML/CSS/JS), "js", "react", "node" (simulated)
   The functions below are stringified and injected into the
   iframe, so they must not reference anything outside themselves.
   ========================================================== */

(function () {
  const REACT_LIBS = [
    "https://unpkg.com/react@18.3.1/umd/react.development.js",
    "https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js",
    "https://unpkg.com/@babel/standalone@7.24.7/babel.min.js",
  ];

  // CSS frameworks a web-mode playground can opt into with `libs: ["bootstrap"]` etc.
  const CSS_LIBS = {
    bootstrap: {
      label: "Bootstrap 5.3",
      head: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css">' +
        '<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js"><\/script>',
    },
    tailwind: {
      label: "Tailwind CSS v4",
      // The browser build compiles classes found in the page, plus <style type="text/tailwindcss">
      head: '<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.3/dist/index.global.js"><\/script>',
      styleType: "text/tailwindcss",
    },
  };

  // Font Awesome icons are always available in web and React previews: <i class="fa-solid fa-house"></i>
  const ICONS = '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.0/css/all.min.css">';

  // React previews always have Tailwind's theme and utilities, but not its preflight reset, so the
  // examples keep normal headings, lists and buttons. The base styles go in the "base" layer, so any
  // utility class (in the later "utilities" layer) wins over them.
  const REACT_TAILWIND = CSS_LIBS.tailwind.head +
    '<style type="text/tailwindcss">@import "tailwindcss/theme.css" layer(theme);@import "tailwindcss/utilities.css" layer(utilities);</style>';

  /* ---------- Injected: console capture ---------- */
  function prelude(RUN) {
    var post = function (m) { m.__sb = 1; m.run = RUN; try { parent.postMessage(m, "*"); } catch (e) {} };
    window.__post = post;
    window.__logs = [];
    function fmt(v, d, seen) {
      d = d || 0; seen = seen || [];
      if (v === null) return "null";
      if (v === undefined) return "undefined";
      var t = typeof v;
      if (t === "string") return d ? JSON.stringify(v) : v;
      if (t === "number" || t === "boolean") return String(v);
      if (t === "bigint") return String(v) + "n";
      if (t === "symbol") return v.toString();
      if (t === "function") return /^class\s/.test(Function.prototype.toString.call(v)) ? "[class " + (v.name || "anonymous") + "]" : "[Function: " + (v.name || "anonymous") + "]";
      if (v instanceof Error) return v.name + ": " + v.message;
      if (typeof Element !== "undefined" && v instanceof Element) {
        var cls = typeof v.className === "string" && v.className.trim() ? "." + v.className.trim().split(/\s+/).join(".") : "";
        return "<" + v.tagName.toLowerCase() + (v.id ? "#" + v.id : "") + cls + ">";
      }
      if (seen.indexOf(v) > -1) return "[Circular]";
      if (d > 3) return Array.isArray(v) ? "[Array]" : "[Object]";
      seen = seen.concat([v]);
      if (Array.isArray(v)) return "[" + v.map(function (x) { return fmt(x, d + 1, seen); }).join(", ") + "]";
      if (v instanceof Map) return "Map(" + v.size + ") {" + Array.from(v).map(function (e) { return fmt(e[0], d + 1, seen) + " => " + fmt(e[1], d + 1, seen); }).join(", ") + "}";
      if (v instanceof Set) return "Set(" + v.size + ") {" + Array.from(v).map(function (x) { return fmt(x, d + 1, seen); }).join(", ") + "}";
      if (typeof Promise !== "undefined" && v instanceof Promise) return "Promise { <pending> }";
      if (v instanceof Date) return v.toISOString();
      if (v instanceof RegExp) return String(v);
      var keys = Object.keys(v);
      var name = v.constructor && v.constructor.name && v.constructor.name !== "Object" ? v.constructor.name + " " : "";
      if (!keys.length) return name + "{}";
      return name + "{ " + keys.map(function (k) { return (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ": " + fmt(v[k], d + 1, seen); }).join(", ") + " }";
    }
    window.__fmt = fmt;
    ["log", "info", "warn", "error", "debug"].forEach(function (level) {
      var orig = console[level];
      console[level] = function () {
        var text = Array.prototype.map.call(arguments, function (a) { return fmt(a); }).join(" ");
        window.__logs.push(text);
        post({ type: "console", level: level === "debug" ? "log" : level, text: text });
        try { orig.apply(console, arguments); } catch (e) {}
      };
    });
    console.table = function (data) {
      if (!data || typeof data !== "object") return console.log(data);
      var rows = Array.isArray(data) ? data : Object.keys(data).map(function (k) { return Object.assign({ "(index)": k }, data[k]); });
      var cols = [];
      rows.forEach(function (r) { Object.keys(r).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); });
      var lines = [cols.join(" | ")].concat(rows.map(function (r) { return cols.map(function (c) { return fmt(r[c], 1); }).join(" | "); }));
      console.log(lines.join("\n"));
    };
    console.clear = function () { window.__logs = []; post({ type: "clear" }); };
    window.addEventListener("error", function (e) {
      var msg = (e.error && e.error.name ? e.error.name + ": " + e.error.message : e.message) || "Unknown error";
      if (e.lineno) msg += "  (line " + e.lineno + ")";
      window.__logs.push(msg);
      post({ type: "console", level: "error", text: msg });
    });
    window.addEventListener("unhandledrejection", function (e) {
      var r = e.reason;
      var msg = "Uncaught (in promise) " + (r && r.message ? (r.name || "Error") + ": " + r.message : fmt(r));
      post({ type: "console", level: "error", text: msg });
    });
  }

  /* ---------- Injected: simulated Node.js runtime ---------- */
  function nodeShim() {
    class EventEmitter {
      constructor() { this._ev = {}; }
      _l(n) { this._ev = this._ev || {}; return (this._ev[n] = this._ev[n] || []); }
      on(n, f) { this._l(n).push(f); return this; }
      addListener(n, f) { return this.on(n, f); }
      prependListener(n, f) { this._l(n).unshift(f); return this; }
      once(n, f) { var self = this; function w() { self.off(n, w); return f.apply(self, arguments); } w.listener = f; return this.on(n, w); }
      off(n, f) { this._ev = this._ev || {}; this._ev[n] = this._l(n).filter(function (x) { return x !== f && x.listener !== f; }); return this; }
      removeListener(n, f) { return this.off(n, f); }
      removeAllListeners(n) { this._ev = this._ev || {}; if (n) delete this._ev[n]; else this._ev = {}; return this; }
      emit(n) {
        var args = Array.prototype.slice.call(arguments, 1);
        var ls = this._l(n).slice();
        if (n === "error" && !ls.length) throw args[0] instanceof Error ? args[0] : new Error("Unhandled 'error' event");
        var self = this;
        ls.forEach(function (f) { f.apply(self, args); });
        return ls.length > 0;
      }
      listenerCount(n) { return this._l(n).length; }
      eventNames() { this._ev = this._ev || {}; var e = this._ev; return Object.keys(e).filter(function (k) { return e[k].length; }); }
    }
    EventEmitter.EventEmitter = EventEmitter;

    /* path */
    function normalize(p) {
      var abs = p.charAt(0) === "/";
      var parts = [];
      p.split("/").forEach(function (s) {
        if (!s || s === ".") return;
        if (s === "..") { if (parts.length && parts[parts.length - 1] !== "..") parts.pop(); else if (!abs) parts.push(".."); }
        else parts.push(s);
      });
      var out = (abs ? "/" : "") + parts.join("/");
      return out || (abs ? "/" : ".");
    }
    var path = {
      sep: "/",
      delimiter: ":",
      normalize: normalize,
      join: function () { return normalize(Array.prototype.filter.call(arguments, Boolean).join("/")); },
      resolve: function () {
        var p = "/app";
        Array.prototype.forEach.call(arguments, function (a) { a = String(a); p = a.charAt(0) === "/" ? a : p + "/" + a; });
        return normalize(p);
      },
      basename: function (p, ext) { var b = String(p).replace(/\/+$/, "").split("/").pop(); return ext && b.slice(-ext.length) === ext ? b.slice(0, -ext.length) : b; },
      dirname: function (p) { var s = String(p).replace(/\/+$/, "").split("/"); s.pop(); return s.join("/") || (String(p).charAt(0) === "/" ? "/" : "."); },
      extname: function (p) { var b = path.basename(p); var i = b.lastIndexOf("."); return i > 0 ? b.slice(i) : ""; },
      isAbsolute: function (p) { return String(p).charAt(0) === "/"; },
      relative: function (from, to) {
        var f = path.resolve(from).split("/").filter(Boolean), t = path.resolve(to).split("/").filter(Boolean);
        while (f.length && t.length && f[0] === t[0]) { f.shift(); t.shift(); }
        return f.map(function () { return ".."; }).concat(t).join("/");
      },
      parse: function (p) { var ext = path.extname(p); var base = path.basename(p); return { root: String(p).charAt(0) === "/" ? "/" : "", dir: path.dirname(p), base: base, ext: ext, name: ext ? base.slice(0, -ext.length) : base }; },
    };
    path.posix = path;

    /* fs (in-memory) */
    var files = {
      "/app/notes.txt": "Remember to drink water.\nLearn Node.js!\nBuild something cool.",
      "/app/data/users.json": JSON.stringify([{ id: 1, name: "Ada", role: "admin" }, { id: 2, name: "Linus", role: "user" }, { id: 3, name: "Grace", role: "user" }], null, 2),
      "/app/package.json": JSON.stringify({ name: "my-app", version: "1.0.0", main: "index.js", scripts: { start: "node index.js" } }, null, 2),
    };
    var dirs = { "/": 1, "/app": 1, "/app/data": 1 };
    function full(p) { return path.resolve(String(p)); }
    function enoent(p, op) { var e = new Error("ENOENT: no such file or directory, " + op + " '" + p + "'"); e.code = "ENOENT"; e.errno = -2; e.syscall = op; e.path = p; return e; }
    function isDir(p) { if (dirs[p]) return true; var pre = p === "/" ? "/" : p + "/"; return Object.keys(files).some(function (k) { return k.indexOf(pre) === 0; }); }
    var fs = {
      readFileSync: function (p, enc) { var f = full(p); if (!(f in files)) throw enoent(p, "open"); return files[f]; },
      writeFileSync: function (p, data) { var f = full(p); if (!isDir(path.dirname(f))) throw enoent(p, "open"); files[f] = typeof data === "string" ? data : String(data); },
      appendFileSync: function (p, data) { var f = full(p); files[f] = (files[f] || "") + data; },
      existsSync: function (p) { var f = full(p); return f in files || isDir(f); },
      unlinkSync: function (p) { var f = full(p); if (!(f in files)) throw enoent(p, "unlink"); delete files[f]; },
      mkdirSync: function (p, opts) { var f = full(p); if (opts && opts.recursive) { var acc = ""; f.split("/").filter(Boolean).forEach(function (s) { acc += "/" + s; dirs[acc] = 1; }); } else { if (!isDir(path.dirname(f))) throw enoent(p, "mkdir"); dirs[f] = 1; } },
      readdirSync: function (p) {
        var f = full(p); if (!isDir(f)) throw enoent(p, "scandir");
        var pre = f === "/" ? "/" : f + "/"; var out = {};
        Object.keys(files).concat(Object.keys(dirs)).forEach(function (k) { if (k.indexOf(pre) === 0 && k !== f) out[k.slice(pre.length).split("/")[0]] = 1; });
        return Object.keys(out).sort();
      },
      statSync: function (p) {
        var f = full(p); var dir = isDir(f);
        if (!(f in files) && !dir) throw enoent(p, "stat");
        return { size: dir ? 0 : files[f].length, isFile: function () { return !dir; }, isDirectory: function () { return dir; }, mtime: new Date() };
      },
      renameSync: function (a, b) { var fa = full(a); if (!(fa in files)) throw enoent(a, "rename"); files[full(b)] = files[fa]; delete files[fa]; },
    };
    var asyncNames = ["readFile", "writeFile", "appendFile", "unlink", "mkdir", "readdir", "stat", "rename"];
    fs.promises = {};
    asyncNames.forEach(function (n) {
      var sync = fs[n + "Sync"];
      fs[n] = function () {
        var args = Array.prototype.slice.call(arguments);
        var cb = typeof args[args.length - 1] === "function" ? args.pop() : null;
        setTimeout(function () {
          var r, err = null;
          try { r = sync.apply(fs, args); } catch (e) { err = e; }
          if (cb) cb(err, r);
        }, 5);
      };
      fs.promises[n] = function () {
        var args = arguments;
        return new Promise(function (res, rej) { setTimeout(function () { try { res(sync.apply(fs, args)); } catch (e) { rej(e); } }, 5); });
      };
    });
    fs.promises.access = function (p) { return fs.existsSync(p) ? Promise.resolve() : Promise.reject(enoent(p, "access")); };

    /* http + request simulator */
    var servers = [];
    var STATUS = { 200: "OK", 201: "Created", 204: "No Content", 301: "Moved Permanently", 302: "Found", 304: "Not Modified", 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 409: "Conflict", 422: "Unprocessable Entity", 429: "Too Many Requests", 500: "Internal Server Error", 503: "Service Unavailable" };
    function listenFn(handler, target) {
      return function () {
        var args = Array.prototype.slice.call(arguments);
        var cb = args.filter(function (a) { return typeof a === "function"; })[0];
        servers.push(handler);
        setTimeout(function () { if (cb) cb(); if (target.emit) target.emit("listening"); }, 0);
        return target;
      };
    }
    var http = {
      STATUS_CODES: STATUS,
      createServer: function (handler) {
        var srv = new EventEmitter();
        var h = function (req, res) { srv.emit("request", req, res); };
        if (handler) srv.on("request", handler);
        srv.listen = listenFn(h, srv);
        srv.close = function (cb) { servers = servers.filter(function (s) { return s !== h; }); if (cb) setTimeout(cb, 0); return srv; };
        return srv;
      },
    };
    function makeRes(done) {
      var res = new EventEmitter();
      res.statusCode = 200; res.headers = {}; res.body = ""; res.finished = false; res.headersSent = false;
      res.setHeader = function (k, v) { res.headers[String(k).toLowerCase()] = v; return res; };
      res.getHeader = function (k) { return res.headers[String(k).toLowerCase()]; };
      res.removeHeader = function (k) { delete res.headers[String(k).toLowerCase()]; };
      res.writeHead = function (c, msg, h) { res.statusCode = c; h = typeof msg === "object" ? msg : h; if (h) Object.keys(h).forEach(function (k) { res.setHeader(k, h[k]); }); res.headersSent = true; return res; };
      res.write = function (c) { res.headersSent = true; res.body += c; return true; };
      res.end = function (c) { if (res.finished) return res; if (c != null) res.body += c; res.finished = true; res.headersSent = true; done(); res.emit("finish"); return res; };
      return res;
    }
    window.request = function (url, opts) {
      opts = opts || {};
      var srv = servers[servers.length - 1];
      if (!srv) return Promise.reject(new Error("No server is listening. Did you call .listen()?"));
      return new Promise(function (resolve) {
        var u = new URL(url, "http://localhost:3000");
        var raw = opts.body == null ? "" : typeof opts.body === "string" ? opts.body : JSON.stringify(opts.body);
        var req = new EventEmitter();
        req.method = (opts.method || "GET").toUpperCase();
        req.url = u.pathname + u.search;
        req.path = u.pathname;
        req.query = {}; u.searchParams.forEach(function (v, k) { req.query[k] = v; });
        req.headers = { host: "localhost:3000", "user-agent": "codeflow-sim" };
        if (raw) req.headers["content-type"] = "application/json";
        Object.keys(opts.headers || {}).forEach(function (k) { req.headers[k.toLowerCase()] = opts.headers[k]; });
        req.get = function (k) { return req.headers[String(k).toLowerCase()]; };
        req.params = {};
        req.__raw = raw;
        var timer;
        var res = makeRes(function () {
          clearTimeout(timer);
          var body = res.body, ct = String(res.headers["content-type"] || "");
          if (ct.indexOf("json") > -1) { try { body = JSON.parse(body); } catch (e) {} }
          resolve({ status: res.statusCode, headers: res.headers, body: body });
        });
        timer = setTimeout(function () {
          if (!res.finished) { res.finished = true; resolve({ status: 0, headers: {}, body: "No response after 3s. Did you forget res.end() / res.send()?" }); }
        }, 3000);
        setTimeout(function () {
          try { srv(req, res); } catch (e) { console.error(e); if (!res.finished) { res.statusCode = 500; res.end("Internal Server Error"); } }
          setTimeout(function () { if (raw) req.emit("data", raw); req.emit("end"); }, 0);
        }, 0);
      });
    };

    /* mini express */
    function compile(p, prefix) {
      var keys = [];
      var src = String(p).replace(/\/$/, "").replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/:(\w+)/g, function (_, k) { keys.push(k); return "([^/]+)"; });
      return { keys: keys, re: new RegExp(prefix ? "^" + src + "(?=/|$)" : "^" + src + "/?$", "i") };
    }
    function express() {
      var stack = [];
      function app(req, res) { app.handle(req, res); }
      app.locals = {};
      function add(method, p, hs) { var c = compile(p, method === "USE"); stack.push({ method: method, path: p, re: c.re, keys: c.keys, handlers: hs }); }
      app.use = function () {
        var a = Array.prototype.slice.call(arguments);
        var p = typeof a[0] === "string" ? a.shift() : "/";
        a.forEach(function (h) { if (h && h.__router) { var sub = h; add("USE", p, [function (req, res, next) { var orig = req.path; req.path = orig.slice(p === "/" ? 0 : p.length) || "/"; sub.handle(req, res, function (e) { req.path = orig; next(e); }); }]); } else add("USE", p, [h]); });
        return app;
      };
      ["get", "post", "put", "patch", "delete", "all"].forEach(function (m) {
        app[m] = function (p) { add(m.toUpperCase(), p, Array.prototype.slice.call(arguments, 1)); return app; };
      });
      app.route = function (p) { var r = {}; ["get", "post", "put", "patch", "delete"].forEach(function (m) { r[m] = function () { app[m].apply(app, [p].concat(Array.prototype.slice.call(arguments))); return r; }; }); return r; };
      app.listen = function () { return listenFn(app, { close: function () {} }).apply(null, arguments); };
      app.handle = function (req, res, out) {
        if (!res.status) {
          res.status = function (c) { res.statusCode = c; return res; };
          res.set = function (k, v) { res.setHeader(k, v); return res; };
          res.json = function (o) { res.setHeader("content-type", "application/json"); return res.end(JSON.stringify(o)); };
          res.send = function (b) {
            if (b !== null && typeof b === "object") return res.json(b);
            if (!res.getHeader("content-type")) res.setHeader("content-type", "text/html");
            return res.end(b == null ? "" : String(b));
          };
          res.sendStatus = function (c) { return res.status(c).send(STATUS[c] || String(c)); };
          res.redirect = function (a, b) { var code = typeof a === "number" ? a : 302; res.setHeader("location", typeof a === "number" ? b : a); return res.status(code).end(); };
        }
        var i = 0;
        function next(err) {
          if (res.finished) return;
          if (err === "route") err = undefined;
          var layer = stack[i++];
          if (!layer) {
            if (out) return out(err);
            if (err) { console.error(err); res.statusCode = err.status || err.statusCode || 500; res.setHeader("content-type", "text/html"); return res.end("Internal Server Error: " + (err.message || err)); }
            res.statusCode = 404; res.setHeader("content-type", "text/html"); return res.end("Cannot " + req.method + " " + req.path);
          }
          if (layer.method !== "USE" && layer.method !== "ALL" && layer.method !== req.method) return next(err);
          var m = layer.re.exec(req.path);
          if (!m) return next(err);
          if (layer.method !== "USE") { req.params = {}; layer.keys.forEach(function (k, j) { req.params[k] = decodeURIComponent(m[j + 1]); }); }
          var h = 0;
          function step(e) {
            if (e === "route") return next();
            var fn = layer.handlers[h++];
            if (!fn) return next(e);
            try {
              var r;
              if (e) { if (fn.length === 4) r = fn(e, req, res, step); else return step(e); }
              else { if (fn.length === 4) return step(); r = fn(req, res, step); }
              if (r && typeof r.then === "function") r.then(null, step);
            } catch (ex) { step(ex); }
          }
          step(err);
        }
        next();
      };
      return app;
    }
    express.json = function () {
      return function jsonParser(req, res, next) {
        if (req.__raw && /json/.test(req.headers["content-type"] || "")) {
          try { req.body = JSON.parse(req.__raw); } catch (e) { e.status = 400; return next(e); }
        } else if (req.body === undefined) req.body = {};
        next();
      };
    };
    express.urlencoded = function () { return function (req, res, next) { next(); }; };
    express.static = function () { return function (req, res, next) { next(); }; };
    express.Router = function () { var r = express(); r.__router = true; return r; };

    var uuid = function () { return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 0x3) | 0x8).toString(16); }); };
    var modules = {
      fs: fs,
      "fs/promises": fs.promises,
      path: path,
      events: EventEmitter,
      http: http,
      express: express,
      os: {
        EOL: "\n", platform: function () { return "linux"; }, type: function () { return "Linux"; }, arch: function () { return "x64"; },
        hostname: function () { return "codeflow-sandbox"; }, homedir: function () { return "/home/learner"; }, tmpdir: function () { return "/tmp"; },
        cpus: function () { var n = navigator.hardwareConcurrency || 4, a = []; for (var i = 0; i < n; i++) a.push({ model: "Virtual CPU", speed: 2400 }); return a; },
        totalmem: function () { return 8 * 1024 * 1024 * 1024; }, freemem: function () { return 3.2 * 1024 * 1024 * 1024; }, uptime: function () { return Math.round(performance.now() / 1000); },
      },
      util: {
        promisify: function (fn) { return function () { var a = Array.prototype.slice.call(arguments); return new Promise(function (res, rej) { fn.apply(null, a.concat([function (e, v) { e ? rej(e) : res(v); }])); }); }; },
        inspect: function (v) { return window.__fmt(v, 1); },
        format: function () { return Array.prototype.map.call(arguments, function (a) { return window.__fmt(a); }).join(" "); },
        types: { isPromise: function (p) { return p instanceof Promise; } },
      },
      crypto: { randomUUID: uuid, randomInt: function (a, b) { if (b === undefined) { b = a; a = 0; } return a + Math.floor(Math.random() * (b - a)); } },
      url: { URL: URL, URLSearchParams: URLSearchParams },
      timers: { setTimeout: setTimeout, setInterval: setInterval, clearTimeout: clearTimeout, clearInterval: clearInterval },
    };
    window.require = function (name) {
      var n = String(name).replace(/^node:/, "");
      if (modules[n]) return modules[n];
      if (/^\.{0,2}\//.test(n)) throw new Error("Cannot find module '" + name + "'. This browser simulator runs a single file. Built-in modules: " + Object.keys(modules).join(", "));
      throw new Error("Cannot find module '" + name + "'. (Simulator supports: " + Object.keys(modules).join(", ") + ")");
    };
    window.module = { exports: {} };
    window.exports = window.module.exports;
    window.__dirname = "/app";
    window.__filename = "/app/index.js";
    window.global = window;
    window.globalThis.setImmediate = function (fn) { var a = Array.prototype.slice.call(arguments, 1); return setTimeout(function () { fn.apply(null, a); }, 0); };
    window.process = {
      argv: ["/usr/local/bin/node", "/app/index.js"],
      env: { NODE_ENV: "development", PORT: "3000", USER: "learner" },
      platform: "linux", version: "v22.11.0", versions: { node: "22.11.0", v8: "12.4" }, pid: 4242,
      cwd: function () { return "/app"; },
      exit: function (c) { console.log("[process exited with code " + (c || 0) + "]"); },
      nextTick: function (fn) { var a = Array.prototype.slice.call(arguments, 1); queueMicrotask(function () { fn.apply(null, a); }); },
      memoryUsage: function () { return { rss: 30e6, heapTotal: 8e6, heapUsed: 5.4e6 }; },
      uptime: function () { return performance.now() / 1000; },
      hrtime: { bigint: function () { return BigInt(Math.round(performance.now() * 1e6)); } },
      on: function () {}, once: function () {},
      stdout: { write: function (s) { console.log(String(s).replace(/\n$/, "")); return true; } },
    };
  }

  /* ---------- Injected: execute code & run tests ---------- */
  function runner(cfg) {
    var post = window.__post;
    var code = cfg.code || "";
    var original = code;
    // Single-file sandbox: drop module syntax so snippets written as modules still run
    var stripModules = function (src) {
      return src
        .replace(/^\s*import\s[^;\n]*;?[ \t]*$/gm, "")
        .replace(/^\s*["']use (client|server)["'];?/gm, "")
        .replace(/^\s*export\s+default\s+[A-Za-z_$][\w$]*\s*;?\s*$/gm, "")
        .replace(/export\s+default\s+(?=(async\s+)?(function|class))/g, "")
        .replace(/^(\s*)export\s+(?=(async\s+)?(const|let|var|function|class))/gm, "$1");
    };
    if (cfg.mode === "js") {
      code = stripModules(code);
      if (typeof Response !== "undefined" && Response.json) window.NextResponse = { json: function (d, init) { return Response.json(d, init); } };
    }
    if (cfg.mode === "react") {
      if (typeof React === "undefined" || typeof Babel === "undefined" || typeof ReactDOM === "undefined") {
        console.error("Could not load React/Babel from the CDN. React lessons need an internet connection.");
        code = null;
      } else {
        ["useState", "useEffect", "useRef", "useMemo", "useCallback", "useReducer", "useContext", "createContext", "Fragment", "useId", "useLayoutEffect", "memo", "forwardRef", "Suspense", "lazy", "startTransition", "useTransition", "useDeferredValue", "useImperativeHandle", "useSyncExternalStore", "useDebugValue", "useInsertionEffect", "Children", "cloneElement"].forEach(function (k) { if (React[k]) window[k] = React[k]; });
        code = stripModules(code);
        try { code = Babel.transform(code, { presets: ["react"], filename: "App.jsx" }).code; }
        catch (e) { console.error("SyntaxError: " + String(e.message).replace(/^App\.jsx:\s*/, "").split("\n")[0]); code = null; }
      }
    }
    if (code != null && code.trim()) {
      var s = document.createElement("script");
      s.textContent = code;
      document.body.appendChild(s);
    }
    if (cfg.mode === "react" && code != null && !/createRoot|ReactDOM\.render/.test(original)) {
      var Comp;
      try { Comp = (0, eval)('typeof App!=="undefined"?App:(typeof Page!=="undefined"?Page:undefined)'); } catch (e) {}
      if (typeof Comp === "function") {
        try { ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(Comp)); }
        catch (e) { console.error(e); }
      }
    }
    if (cfg.tests && cfg.tests.length) {
      setTimeout(function () {
        var AF = (async function () {}).constructor;
        var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
        (async function () {
          var results = [];
          for (var i = 0; i < cfg.tests.length; i++) {
            var t = cfg.tests[i];
            try {
              var fn = new AF("sleep", "logs", t.code);
              var r = await fn(sleep, window.__logs);
              results.push({ name: t.name, pass: !!r });
            } catch (e) {
              results.push({ name: t.name, pass: false, error: String((e && e.message) || e) });
            }
          }
          post({ type: "tests", results: results });
        })();
      }, cfg.mode === "react" ? 250 : cfg.mode === "node" ? 120 : cfg.slowLibs ? 500 : 60);
    }
    post({ type: "ran" });
  }

  const BASE_CSS = "html,body{margin:0}body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;padding:12px;color:#111;line-height:1.5}";
  const REACT_CSS = "button{font:inherit;padding:6px 12px;border-radius:8px;border:1px solid #ccc;background:#f5f5f7;cursor:pointer}button:hover{background:#ebebf0}input,select,textarea{font:inherit;padding:6px 8px;border-radius:6px;border:1px solid #ccc}";

  function build({ mode, html = "", css = "", js = "", tests = null, run, libs = [] }) {
    libs = mode === "web" ? libs.filter((l) => CSS_LIBS[l]) : [];
    // Tailwind generates its CSS asynchronously, so tests wait a little longer
    const cfg = { mode, code: js, tests, run, slowLibs: libs.includes("tailwind") };
    const styleType = libs.map((l) => CSS_LIBS[l].styleType).find(Boolean);
    const json = JSON.stringify(cfg).replace(/</g, "\\u003c");
    const head = [
      '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
      mode === "react"
        ? "<style>@layer theme, base, components, utilities; @layer base {" + BASE_CSS + REACT_CSS + "}</style>"
        : "<style>" + BASE_CSS + "</style>",
      "<script>(" + prelude.toString() + ")(" + JSON.stringify(run) + ")<\/script>",
      mode === "node" ? "<script>(" + nodeShim.toString() + ")()<\/script>" : "",
      mode === "web" || mode === "react" ? ICONS : "",
      mode === "react" ? REACT_LIBS.map((s) => '<script src="' + s + '"><\/script>').join("") + REACT_TAILWIND : "",
      libs.map((l) => CSS_LIBS[l].head).join(""),
      mode === "web" ? "<style" + (styleType ? ' type="' + styleType + '"' : "") + ">" + css + "</style>" : "",
    ].join("");
    const body = mode === "web" ? html : mode === "react" ? '<div id="root"></div>' : "";
    // The runner is a deferred script in <head>, not appended after the learner's HTML: an
    // unfinished tag like "<header" would otherwise swallow it and show its source as page text.
    // Deferred scripts still run after the body is parsed and before DOMContentLoaded.
    const runnerSrc = "data:text/javascript;charset=utf-8," + encodeURIComponent("(" + runner.toString() + ")(" + json + ")");
    return "<!doctype html><html><head>" + head + '<script defer src="' + runnerSrc + '"><\/script></head><body>' + body + "</body></html>";
  }

  /* ---------- Message routing ---------- */
  const handlers = new Map();
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || !d.__sb) return;
    const h = handlers.get(d.run);
    if (h) h(d);
  });

  let counter = 0;
  window.Sandbox = {
    build,
    CSS_LIBS,
    newRun(handler) {
      const id = "r" + Date.now().toString(36) + "_" + ++counter;
      handlers.set(id, handler);
      return id;
    },
    dispose(id) { handlers.delete(id); },
  };
})();
