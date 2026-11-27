addCourse({
  id: "nextjs",
  title: "Next.js Full-Stack",
  short: "Next.js",
  icon: "▲",
  color: "#52525b",
  level: "Advanced",
  description: "The React framework for production. App Router, layouts, server components, data fetching, APIs and deployment.",
  intro: "Next.js combines **everything you've learned**: React for the UI, Node-style server code for data and APIs, all in one project. It adds file-based routing, server rendering, caching and one-command deployment.\n\nNext.js runs on a real server, so these lessons combine annotated code, simulators and React playgrounds that mimic Next patterns. When you're ready, run `npx create-next-app@latest` on your computer to build for real.",
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: "routing",
      title: "Why Next.js? File-based Routing",
      summary: "What Next.js adds to React, project setup, and how folders become URLs.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## What problems does Next.js solve?
Plain React (in the browser only) leaves a lot up to you. Next.js gives you:

- **Routing** from your folder structure, with no router setup
- **Server rendering** so pages arrive as real HTML: fast, and SEO-friendly
- **Server Components** that fetch data directly on the server, sending less JavaScript
- **API endpoints** in the same project (*full-stack*)
- **Optimisations** for images, fonts, code splitting and caching, built in

## Create a project` },
        { type: "code", lang: "bash", title: "terminal", code: `
$ npx create-next-app@latest my-app
$ cd my-app
$ npm run dev        # → http://localhost:3000` },
        { type: "text", md: `
## The App Router
Inside the \`app/\` folder, **folders define URL segments** and a special \`page.tsx\` file makes that segment visible:

| File | URL |
| --- | --- |
| \`app/page.tsx\` | \`/\` |
| \`app/about/page.tsx\` | \`/about\` |
| \`app/blog/[slug]/page.tsx\` | \`/blog/anything\` (dynamic) |
| \`app/shop/[...categories]/page.tsx\` | \`/shop/a/b/c\` (catch-all) |
| \`app/(marketing)/pricing/page.tsx\` | \`/pricing\` (group folder ignored) |
| \`app/api/users/route.ts\` | \`/api/users\` (API endpoint) |

Other special files: \`layout.tsx\` (shared UI wrapper), \`loading.tsx\` (loading state), \`error.tsx\` (error boundary), \`not-found.tsx\` (404).

Try visiting URLs in the simulator:` },
        { type: "widget", name: "nextRouter" },
        { type: "code", lang: "tsx", title: "app/blog/[slug]/page.tsx", code: `
// The dynamic segment arrives in params
export default async function BlogPost({ params }) {
  const { slug } = await params;
  return <h1>Post: {slug}</h1>;
}` },
        { type: "quiz", questions: [
          { q: "Which file creates the page at `/contact`?", options: ["`app/contact.tsx`", "`app/contact/page.tsx`", "`pages/contact/index.html`", "`app/page/contact.tsx`"], answer: 1, explain: "In the App Router, a folder plus `page.tsx` creates a route." },
          { q: "What URL does `app/(shop)/cart/page.tsx` map to?", options: ["`/(shop)/cart`", "`/shop/cart`", "`/cart`", "It's invalid"], answer: 2, explain: "Parentheses create a route group, which organises files without affecting the URL." },
          { q: "For `app/blog/[slug]/page.tsx`, visiting `/blog/my-trip` gives params…", options: ["`{ blog: \"my-trip\" }`", "`{ slug: \"my-trip\" }`", "`{ id: \"my-trip\" }`", "`[\"my-trip\"]`"], answer: 1, explain: "The folder name inside brackets becomes the param key." },
          { q: "Which file name makes an API endpoint?", type: "fill", answers: ["route.ts", "route.js", "route"], explain: "`route.ts` exports functions like `GET` and `POST`." },
        ] },
        { type: "challenge", title: "Build a route matcher", mode: "js",
          prompt: "Implement the core of a file-based router! Write `matchRoute(pattern, url)` that returns a params object if the URL matches, or `null` if not.\n\n- `matchRoute(\"/about\", \"/about\")` → `{}`\n- `matchRoute(\"/blog/[slug]\", \"/blog/hello\")` → `{ slug: \"hello\" }`\n- `matchRoute(\"/users/[id]/posts/[postId]\", \"/users/7/posts/3\")` → `{ id: \"7\", postId: \"3\" }`\n- `matchRoute(\"/blog/[slug]\", \"/blog\")` → `null`",
          js: `function matchRoute(pattern, url) {
  const p = pattern.split("/").filter(Boolean);
  const u = url.split("/").filter(Boolean);
  // your code here
}

console.log(matchRoute("/blog/[slug]", "/blog/hello"));`,
          tests: [
            { name: "Static match returns {}", code: "const r = matchRoute('/about', '/about'); return r && typeof r === 'object' && Object.keys(r).length === 0;" },
            { name: "Dynamic segment captured", code: "const r = matchRoute('/blog/[slug]', '/blog/hello'); return r && r.slug === 'hello';" },
            { name: "Multiple params", code: "const r = matchRoute('/users/[id]/posts/[postId]', '/users/7/posts/3'); return r && r.id === '7' && r.postId === '3';" },
            { name: "Wrong length → null", code: "return matchRoute('/blog/[slug]', '/blog') === null && matchRoute('/a', '/a/b') === null;" },
            { name: "Static mismatch → null", code: "return matchRoute('/about', '/contact') === null;" },
          ],
          hint: "If lengths differ return null. Loop over segments: if `p[i]` starts with `[`, store `u[i]` under the name `p[i].slice(1, -1)`; otherwise they must be equal.",
          solution: { js: `function matchRoute(pattern, url) {
  const p = pattern.split("/").filter(Boolean);
  const u = url.split("/").filter(Boolean);
  if (p.length !== u.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith("[") && p[i].endsWith("]")) {
      params[p[i].slice(1, -1)] = u[i];
    } else if (p[i] !== u[i]) {
      return null;
    }
  }
  return params;
}

console.log(matchRoute("/blog/[slug]", "/blog/hello"));` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "layouts",
      title: "Layouts & Navigation",
      summary: "Share UI between pages with nested layouts and navigate with <Link>.",
      minutes: 13,
      blocks: [
        { type: "text", md: `
## Layouts wrap pages
A \`layout.tsx\` wraps every page in its folder **and all subfolders**. The page is passed in as \`children\`. Layouts **persist** across navigation: they don't re-render or lose state when you move between their child pages.

The root \`app/layout.tsx\` is required and contains \`<html>\` and \`<body>\`.` },
        { type: "code", lang: "tsx", title: "app/layout.tsx", code: `
import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "My Site",
  description: "Built with Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/dashboard">Dashboard</Link>
        </nav>
        <main>{children}</main>
        <footer>© 2026</footer>
      </body>
    </html>
  );
}` },
        { type: "code", lang: "tsx", title: "app/dashboard/layout.tsx (nested)", code: `
export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard">
      <aside>Sidebar: Overview · Settings</aside>
      <section>{children}</section>
    </div>
  );
}
// /dashboard/settings renders:
// RootLayout > DashboardLayout > SettingsPage` },
        { type: "text", md: `
## \`<Link>\` for navigation
Use \`<Link href="/about">\` instead of \`<a>\`. It does **client-side navigation**: no full page reload, the layout stays put, and Next.js **prefetches** linked pages in the background so they load instantly.

For navigating in code (after a form submit, say), use the \`useRouter()\` hook: \`router.push("/dashboard")\`.

Here's a mini simulation of how layouts and client-side navigation fit together. Notice the layout's counter **keeps its state** as you switch pages:` },
        { type: "playground", mode: "react", title: "Simulated layouts + Link",
          explain: `- This simulates Next.js routing in the browser: \`path\` state is the URL, and \`routes\` maps paths to page components.
- \`Link\` prevents the normal page load (\`preventDefault\`) and only changes \`path\`, which is what Next.js's \`<Link>\` does: no full reload.
- \`RootLayout\` wraps every page. Its counter keeps its value when you switch pages, because layouts aren't re-created.
- \`DashboardLayout\` is a nested layout that wraps only the dashboard page.
- An unknown path falls back to a 404 page.

**Try this:** click the layout counter a few times, then switch pages: the count stays.`,
          height: 380, js: `// --- A tiny fake router so we can mimic Next.js in the browser ---
const RouterCtx = createContext(null);
function Link({ href, children }) {
  const { path, setPath } = useContext(RouterCtx);
  return (
    <a href={href} onClick={e => { e.preventDefault(); setPath(href); }}
       style={{ marginRight: 12, fontWeight: path === href ? "bold" : "normal" }}>
      {children}
    </a>
  );
}

// --- "app/layout.tsx" ---
function RootLayout({ children }) {
  const [visits, setVisits] = useState(0);
  return (
    <div style={{ fontFamily: "system-ui" }}>
      <nav style={{ padding: 10, background: "#111", color: "#fff" }}>
        <Link href="/">Home</Link><Link href="/about">About</Link><Link href="/dashboard">Dashboard</Link>
        <button onClick={() => setVisits(v => v + 1)} style={{ float: "right" }}>Layout state: {visits}</button>
      </nav>
      <main style={{ padding: 16 }}>{children}</main>
    </div>
  );
}

// --- "app/dashboard/layout.tsx" ---
function DashboardLayout({ children }) {
  return <div style={{ display: "flex", gap: 16 }}><aside style={{ background: "#eef", padding: 8 }}>📊 Dashboard nav</aside>{children}</div>;
}

// --- pages ---
const routes = {
  "/": () => <h1>🏠 Home page</h1>,
  "/about": () => <h1>👋 About page</h1>,
  "/dashboard": () => <DashboardLayout><h1>📈 Dashboard</h1></DashboardLayout>,
};

function App() {
  const [path, setPath] = useState("/");
  const Page = routes[path] || (() => <h1>404</h1>);
  return (
    <RouterCtx.Provider value={{ path, setPath }}>
      <RootLayout><Page /></RootLayout>
    </RouterCtx.Provider>
  );
}` },
        { type: "quiz", questions: [
          { q: "What does a layout receive to render the current page?", options: ["`page`", "`children`", "`content`", "`outlet`"], answer: 1, explain: "Layouts receive the nested layout or page as `children`." },
          { q: "What happens to a layout's state when you navigate between its child pages?", options: ["It resets", "It's preserved: layouts don't re-mount", "It's saved to localStorage", "It throws an error"], answer: 1, explain: "Layouts persist across navigations within their segment." },
          { q: "Why use `<Link>` instead of `<a>`?", options: ["`<a>` doesn't work in Next.js", "Client-side navigation without a full reload, plus prefetching", "It's required for SEO", "It adds styles automatically"], answer: 1, explain: "Link keeps the app state and makes navigation near-instant." },
        ] },
        { type: "challenge", title: "Build a layout", mode: "react",
          prompt: "Write a `Layout` component that renders:\n\n- a `<header>` containing the text **My Blog**\n- a `<main>` containing its `children`\n- a `<footer>` with `© 2026`\n\nThen `App` should render `<Layout><h1>Home</h1></Layout>`.",
          js: `function Layout({ children }) {

}

function App() {
  return null;
}`,
          tests: [
            { name: "Renders a header with \"My Blog\"", code: "const h = document.querySelector('#root header'); return h && h.textContent.includes('My Blog');" },
            { name: "Page content is inside <main>", code: "const m = document.querySelector('#root main h1'); return m && m.textContent.trim() === 'Home';" },
            { name: "Has a footer with ©", code: "const f = document.querySelector('#root footer'); return f && f.textContent.includes('©');" },
          ],
          hint: "`return (<><header>My Blog</header><main>{children}</main><footer>© 2026</footer></>);`",
          solution: { js: `function Layout({ children }) {
  return (
    <>
      <header>My Blog</header>
      <main>{children}</main>
      <footer>© 2026</footer>
    </>
  );
}

function App() {
  return <Layout><h1>Home</h1></Layout>;
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "server-components",
      title: "Server & Client Components",
      summary: "The most important Next.js concept: what runs on the server, what runs in the browser, and why.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Two kinds of components
In the App Router, every component is a **Server Component by default**.

| | Server Component (default) | Client Component (\`"use client"\`) |
| --- | --- | --- |
| Runs on | The server only | Server for the first HTML, then the browser |
| Can be \`async\` / \`await\` data | ✅ Yes | ❌ No |
| Access database, secrets, files | ✅ Directly | ❌ Never |
| \`useState\`, \`useEffect\`, \`onClick\` | ❌ No | ✅ Yes |
| JS sent to the browser | **None** | Its code ships in the bundle |

**Rule of thumb:** keep components on the server, and add \`"use client"\` only to the small interactive pieces (buttons, forms, anything with state or browser APIs).` },
        { type: "code", lang: "tsx", title: "app/products/page.tsx (Server Component)", code: `
import { db } from "@/lib/db";
import AddToCart from "./AddToCart";

// async component: fetch data right here, on the server
export default async function ProductsPage() {
  const products = await db.product.findMany();  // direct DB access, safe!

  return (
    <ul>
      {products.map(p => (
        <li key={p.id}>
          {p.name}: \${p.price}
          <AddToCart productId={p.id} />   {/* interactive island */}
        </li>
      ))}
    </ul>
  );
}` },
        { type: "code", lang: "tsx", title: "app/products/AddToCart.tsx (Client Component)", code: `
"use client";   // ← this line makes it (and its imports) client-side

import { useState } from "react";

export default function AddToCart({ productId }) {
  const [added, setAdded] = useState(false);
  return (
    <button onClick={() => setAdded(true)}>
      {added ? "✓ Added" : "Add to cart"}
    </button>
  );
}` },
        { type: "callout", kind: "info", md: "**Props passed from Server → Client Components must be serialisable**: strings, numbers, plain objects and arrays. You can't pass functions or class instances across that boundary (Server Actions are the exception, next lesson)." },
        { type: "text", md: `
## Simulated: server data + client interactivity
The "server" part prepares data; the client component handles interaction. In this browser simulation it all runs client-side, but the split mirrors a real Next app:` },
        { type: "playground", mode: "react", title: "Server/client split (simulated)",
          explain: `- \`ProductsPage\` plays the **server component**: it prepares data and renders the list, with no state or event handlers.
- \`AddToCart\` plays the **client component** (\`"use client"\` in real Next.js) because it needs \`useState\` and \`onClick\`.
- The server part passes plain data (\`name\`) as props to the client part.
- Each \`AddToCart\` keeps its own quantity, while the rest of the page stays static.
- In real Next.js, the server part could query a database directly and send only HTML, which keeps the browser's JavaScript small.

**Try this:** add a product to \`PRODUCTS\`: it gets its own working Add button.`,
          js: `// ---- "Server Component": in real Next.js this would be async and query a DB ----
const PRODUCTS = [
  { id: 1, name: "Mechanical keyboard", price: 129 },
  { id: 2, name: "USB-C hub", price: 39 },
  { id: 3, name: "4K monitor", price: 399 },
];

function ProductsPage() {
  return (
    <div>
      <h2>🖥 Products (rendered on the server)</h2>
      <ul>
        {PRODUCTS.map(p => (
          <li key={p.id} style={{ marginBottom: 6 }}>
            {p.name}: \${p.price} <AddToCart name={p.name} />
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- "use client" ----
function AddToCart({ name }) {
  const [qty, setQty] = useState(0);
  return (
    <span>
      <button onClick={() => setQty(qty + 1)}>Add</button>
      {qty > 0 && <small> {qty} in cart ✓</small>}
    </span>
  );
}

function App() {
  return <ProductsPage />;
}` },
        { type: "quiz", questions: [
          { q: "In the App Router, components are ___ by default.", options: ["Client Components", "Server Components", "Static HTML", "Web Components"], answer: 1, explain: "Everything is a Server Component unless marked with `\"use client\"`." },
          { q: "Which component needs `\"use client\"`?", options: ["A page that fetches blog posts from a DB", "A footer with static links", "A dropdown that opens on click with `useState`", "A layout with metadata"], answer: 2, explain: "State and event handlers only work in Client Components." },
          { q: "Why prefer Server Components when possible?", options: ["They're easier to style", "They send no JavaScript to the browser and can access data securely", "They support useEffect", "They work offline"], answer: 1, explain: "Less JS = faster pages, and secrets/DB queries stay on the server." },
          { q: "Can a Client Component import `fs` or read `process.env.DB_PASSWORD`?", options: ["Yes", "No, client code ends up in the browser", "Only in development", "Only with `await`"], answer: 1, explain: "Anything in a client component can be seen by users. Keep secrets server-side." },
        ] },
        { type: "challenge", title: "Interactive island", mode: "react",
          prompt: "The \"server\" `ArticlePage` renders static content. Add a **client** component `ClapButton` inside it that:\n\n- shows `👏 0` initially\n- increments the number on each click (`👏 1`, `👏 2`, …)",
          js: `// "use client"
function ClapButton() {
  return <button>👏 0</button>;
}

// Server component
function ArticlePage() {
  return (
    <article>
      <h1>Understanding Server Components</h1>
      <p>They render on the server and ship zero JavaScript.</p>
      {/* add <ClapButton /> here */}
    </article>
  );
}

function App() {
  return <ArticlePage />;
}`,
          tests: [
            { name: "Button rendered inside the article", code: "return !!document.querySelector('#root article button');" },
            { name: "Starts at 👏 0", code: "return document.querySelector('#root article button').textContent.replace(/\\s/g, '') === '👏0';" },
            { name: "Clicks increment", code: "document.querySelector('#root article button').click(); await sleep(50); document.querySelector('#root article button').click(); await sleep(50); return document.querySelector('#root article button').textContent.replace(/\\s/g, '') === '👏2';" },
          ],
          hint: "`const [claps, setClaps] = useState(0);` and `<button onClick={() => setClaps(claps + 1)}>👏 {claps}</button>`",
          solution: { js: `// "use client"
function ClapButton() {
  const [claps, setClaps] = useState(0);
  return <button onClick={() => setClaps(claps + 1)}>👏 {claps}</button>;
}

// Server component
function ArticlePage() {
  return (
    <article>
      <h1>Understanding Server Components</h1>
      <p>They render on the server and ship zero JavaScript.</p>
      <ClapButton />
    </article>
  );
}

function App() {
  return <ArticlePage />;
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "data",
      title: "Data Fetching, Caching & Rendering",
      summary: "Fetch in Server Components, choose static vs dynamic rendering, revalidate, and stream with Suspense.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Fetching data on the server
In a Server Component, just \`await\` your data: \`fetch\`, a database query, reading a file. There's no \`useEffect\`, no loading state boilerplate, and no API keys leaking to the browser.` },
        { type: "code", lang: "tsx", title: "app/posts/page.tsx", code: `
export default async function PostsPage() {
  const res = await fetch("https://api.example.com/posts", {
    next: { revalidate: 60 },     // cache, refresh at most every 60s
  });
  const posts = await res.json();

  return (
    <ul>
      {posts.map(post => <li key={post.id}>{post.title}</li>)}
    </ul>
  );
}` },
        { type: "text", md: `
## Rendering strategies
| Strategy | When HTML is built | Use for |
| --- | --- | --- |
| **Static** (SSG) | At build time | Marketing pages, docs, blogs |
| **Revalidated** (ISR) | At build, then refreshed in the background every N seconds | Product pages, news |
| **Dynamic** (SSR) | On every request | Dashboards, personalised pages, search |

Next.js picks automatically: a route is **static** unless it uses dynamic things like \`cookies()\`, \`headers()\`, search params, or uncached data. You can also be explicit:` },
        { type: "code", lang: "tsx", code: `
// Revalidate the whole page every hour
export const revalidate = 3600;

// Per-request data (never cached)
await fetch(url, { cache: "no-store" });

// Pre-build dynamic routes at build time
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(p => ({ slug: p.slug }));
}` },
        { type: "text", md: `
## Loading UI & streaming
Add a \`loading.tsx\` next to a page and Next.js shows it **instantly** while the page's data loads. For finer control, wrap slow parts in \`<Suspense>\` so the rest of the page **streams** in first.` },
        { type: "code", lang: "tsx", title: "app/dashboard/page.tsx", code: `
import { Suspense } from "react";

export default function Dashboard() {
  return (
    <>
      <h1>Dashboard</h1>                       {/* shows immediately */}
      <Suspense fallback={<p>Loading stats…</p>}>
        <SlowStats />                          {/* streams in when ready */}
      </Suspense>
    </>
  );
}` },
        { type: "quiz", questions: [
          { q: "Where can you use `await fetch()` directly in the component body?", options: ["Client Components", "Server Components", "Both", "Neither"], answer: 1, explain: "Only Server Components can be `async`." },
          { q: "A product page should be fast but update prices every 5 minutes. Best strategy?", options: ["Fully static", "Revalidate (ISR) with `revalidate: 300`", "Dynamic on every request", "Client-side fetch only"], answer: 1, explain: "ISR serves cached HTML and refreshes it in the background." },
          { q: "What does `loading.tsx` do?", options: ["Preloads images", "Shows an instant loading UI while the page's data loads", "Lazy-loads JavaScript", "Displays a progress bar in the URL bar"], answer: 1, explain: "It automatically wraps the page in a Suspense boundary." },
          { q: "Which makes a fetch skip the cache entirely?", options: ["`{ cache: \"no-store\" }`", "`{ revalidate: true }`", "`{ static: false }`", "`{ fresh: 1 }`"], answer: 0, explain: "`no-store` fetches fresh data on every request." },
        ] },
        { type: "challenge", title: "Build a revalidating cache", mode: "js",
          prompt: "Implement the idea behind ISR! Write `createCache(revalidateMs)` that returns an **async** function `get(key, fetcher)`:\n\n- First call for a key: `await fetcher()`, store the result with a timestamp, return it\n- Later calls **within** `revalidateMs`: return the cached value **without** calling `fetcher`\n- Calls **after** `revalidateMs`: fetch again and update the cache",
          js: `function createCache(revalidateMs) {
  const store = new Map();
  return async function get(key, fetcher) {
    // your code here
  };
}

// Try it
const get = createCache(200);
let calls = 0;
const fetcher = async () => ++calls;
(async () => {
  console.log(await get("a", fetcher), await get("a", fetcher)); // 1 1
  await new Promise(r => setTimeout(r, 250));
  console.log(await get("a", fetcher));                          // 2
})();`,
          tests: [
            { name: "Returns the fetched value", code: "const get = createCache(1000); return (await get('x', async () => 42)) === 42;" },
            { name: "Uses cache within the window", code: "const get = createCache(1000); let n = 0; const f = async () => ++n; await get('k', f); await get('k', f); return n === 1 && (await get('k', f)) === 1;" },
            { name: "Different keys cached separately", code: "const get = createCache(1000); return (await get('a', async () => 'A')) === 'A' && (await get('b', async () => 'B')) === 'B';" },
            { name: "Refetches after expiry", code: "const get = createCache(60); let n = 0; const f = async () => ++n; await get('k', f); await sleep(90); return (await get('k', f)) === 2;" },
          ],
          hint: "Store `{ value, time: Date.now() }`. If `store.has(key)` and `Date.now() - entry.time < revalidateMs`, return `entry.value`.",
          solution: { js: `function createCache(revalidateMs) {
  const store = new Map();
  return async function get(key, fetcher) {
    const entry = store.get(key);
    if (entry && Date.now() - entry.time < revalidateMs) return entry.value;
    const value = await fetcher();
    store.set(key, { value, time: Date.now() });
    return value;
  };
}

const get = createCache(200);
let calls = 0;
const fetcher = async () => ++calls;
(async () => {
  console.log(await get("a", fetcher), await get("a", fetcher));
  await new Promise(r => setTimeout(r, 250));
  console.log(await get("a", fetcher));
})();` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "api",
      title: "Route Handlers, Server Actions & Deploying",
      summary: "Build API endpoints and form mutations inside Next.js, then ship it.",
      minutes: 18,
      blocks: [
        { type: "text", md: `
## Route Handlers: APIs in your Next app
A \`route.ts\` file exports functions named after HTTP methods. They use the standard Web \`Request\` and \`Response\` objects, so it's the same idea as your Express API, but living in your Next project.` },
        { type: "code", lang: "ts", title: "app/api/todos/route.ts", code: `
import { NextResponse } from "next/server";

const todos = [{ id: 1, title: "Ship it" }];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  return NextResponse.json(todos.filter(t => t.title.includes(q)));
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.title) {
    return NextResponse.json({ error: "title required" }, { status: 400 });
  }
  const todo = { id: Date.now(), title: body.title };
  todos.push(todo);
  return NextResponse.json(todo, { status: 201 });
}` },
        { type: "text", md: `
## Server Actions: mutations without an API
For forms in your own app, you often don't need an API route at all. A **Server Action** is an async function marked \`"use server"\` that you pass straight to a form's \`action\`. Next.js wires up the network request for you, and it even works before JavaScript loads.` },
        { type: "code", lang: "tsx", title: "app/guestbook/page.tsx", code: `
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export default async function Guestbook() {
  const entries = await db.entry.findMany();

  async function addEntry(formData: FormData) {
    "use server";                                // runs on the server
    const message = String(formData.get("message") || "").trim();
    if (!message) return;
    await db.entry.create({ data: { message } });
    revalidatePath("/guestbook");                // refresh the page data
  }

  return (
    <>
      <form action={addEntry}>
        <input name="message" placeholder="Say hi!" />
        <button>Sign</button>
      </form>
      <ul>{entries.map(e => <li key={e.id}>{e.message}</li>)}</ul>
    </>
  );
}` },
        { type: "callout", kind: "warn", md: "Server Actions are public HTTP endpoints under the hood. **Always validate input and check authentication** inside them, exactly like an API route." },
        { type: "text", md: `
## Deploying
1. Push your project to GitHub
2. Import it on [Vercel](https://vercel.com) (made by the creators of Next.js), or any host that runs Node: Netlify, Railway, Render, Fly.io, a Docker container…
3. Add your environment variables (\`DATABASE_URL\`, API keys) in the host's dashboard
4. Every push to \`main\` deploys automatically; every pull request gets a preview URL

Build locally first to catch errors: \`npm run build && npm start\`.

## 🎓 Your full-stack toolkit
You now know the whole path: **HTML** structure → **CSS** design → **JavaScript** logic → **React** UIs → **Node/Express** servers → **Next.js** full-stack apps. Next steps to explore: TypeScript, a database with Prisma or Drizzle, authentication (Auth.js / Clerk), and testing (Vitest, Playwright).` },
        { type: "quiz", questions: [
          { q: "In `app/api/hello/route.ts`, how do you handle GET requests?", options: ["`export default function handler()`", "`export async function GET(request)`", "`app.get('/api/hello')`", "`export const get = …`"], answer: 1, explain: "Route Handlers export functions named after HTTP methods." },
          { q: "What directive marks a Server Action?", options: ["`\"use client\"`", "`\"use server\"`", "`\"use action\"`", "`@server`"], answer: 1, explain: "`\"use server\"` marks functions that run on the server and can be called from forms/clients." },
          { q: "After a Server Action changes data, how do you refresh a page's cached data?", options: ["`location.reload()`", "`revalidatePath(\"/path\")`", "`router.refresh()` only", "Restart the server"], answer: 1, explain: "`revalidatePath` (or `revalidateTag`) purges cached data so the page re-renders fresh." },
          { q: "Where should production secrets like `DATABASE_URL` be configured?", options: ["Hard-coded in `route.ts`", "In the hosting provider's environment variables", "In a client component", "In `package.json`"], answer: 1, explain: "Set them as environment variables on the host and never commit them." },
        ] },
        { type: "challenge", title: "Write a route handler", mode: "js",
          prompt: "Write a Next.js-style route handler: `export async function GET(request)` that reads the `name` search param and returns JSON `{ message: \"Hello, <name>!\" }`. If `name` is missing, return `{ message: \"Hello, world!\" }`.\n\nAlso export `POST(request)` that reads a JSON body `{ a, b }` and returns `{ sum: a + b }` with status **201**.\n\n`NextResponse.json(data, { status })` is available (it wraps the standard `Response.json`).",
          js: `import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

}

export async function POST(request) {

}

// Simulate a request:
GET(new Request("http://localhost/api/hello?name=Ada"))
  .then(r => (r ? r.json() : "GET didn't return a Response yet"))
  .then(console.log);`,
          tests: [
            { name: "GET ?name=Ada → \"Hello, Ada!\"", code: "const r = await GET(new Request('http://x/api/hello?name=Ada')); return (await r.json()).message === 'Hello, Ada!';" },
            { name: "GET without name → \"Hello, world!\"", code: "const r = await GET(new Request('http://x/api/hello')); return (await r.json()).message === 'Hello, world!';" },
            { name: "POST sums numbers", code: "const r = await POST(new Request('http://x/api/sum', { method: 'POST', body: JSON.stringify({ a: 2, b: 40 }) })); return (await r.json()).sum === 42;" },
            { name: "POST responds 201", code: "const r = await POST(new Request('http://x/api/sum', { method: 'POST', body: JSON.stringify({ a: 1, b: 1 }) })); return r.status === 201;" },
          ],
          hint: "`const name = searchParams.get(\"name\") ?? \"world\";` and `const { a, b } = await request.json();`",
          solution: { js: `import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name") ?? "world";
  return NextResponse.json({ message: \`Hello, \${name}!\` });
}

export async function POST(request) {
  const { a, b } = await request.json();
  return NextResponse.json({ sum: a + b }, { status: 201 });
}

GET(new Request("http://localhost/api/hello?name=Ada"))
  .then(r => r.json()).then(console.log);` } },
      ],
    },
  ],
});
