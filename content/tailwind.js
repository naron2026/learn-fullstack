addCourse({
  id: "tailwind",
  title: "Tailwind CSS",
  short: "Tailwind",
  icon: "tw",
  color: "#0369a1",
  level: "Beginner → Intermediate",
  description: "The utility-first framework. Style directly in your markup with spacing, color, flex, grid, responsive and state variants.",
  intro: "Tailwind CSS takes a different approach from Bootstrap: instead of ready-made components, it gives you **small single-purpose classes** (`p-4`, `text-xl`, `bg-sky-500`) that you combine to build any design without leaving your HTML. It's the most popular styling choice for React and Next.js projects.\n\nEvery playground here runs **Tailwind v4**. Classes are compiled live as you type. The inline preview is narrow, so press **⤢** to see larger breakpoints.",
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: "basics",
      title: "Utility-First Basics",
      summary: "Setup, the utility-first mindset, and the core scales: spacing, color, typography, borders and shadows.",
      minutes: 15,
      blocks: [
        { type: "text", md: `
## Utility-first in one picture
With traditional CSS you invent class names and write the styles elsewhere. With Tailwind you apply styles directly with utilities:` },
        { type: "code", lang: "html", run: null, title: "Traditional CSS vs. Tailwind", code: `
<!-- Traditional: name things, then switch to a CSS file -->
<button class="buy-button">Buy</button>
<style>
  .buy-button { background: #0ea5e9; color: white; padding: 8px 16px; border-radius: 8px; font-weight: 600; }
</style>

<!-- Tailwind: style in place -->
<button class="bg-sky-500 text-white px-4 py-2 rounded-lg font-semibold">Buy</button>` },
        { type: "text", md: `
**Why developers love it:** no naming things, no unused CSS piling up (Tailwind only generates the classes you actually use), a consistent design scale, and you can see exactly how an element looks by reading its markup.

**The common objection:** "the HTML gets long". In practice you put repeated markup in a **component** (React, Next.js, Vue…) and write the classes once.

## Setting it up (v4)` },
        { type: "code", lang: "bash", title: "with Vite (or use the Next.js template)", code: `
$ npm install tailwindcss @tailwindcss/vite
# add the plugin to vite.config.js, then in your main CSS file:
@import "tailwindcss";` },
        { type: "text", md: `
For quick experiments there's a browser build: \`<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>\`. That's what powers these playgrounds. Don't use it in production.

## The core scales
| Category | Examples | Notes |
| --- | --- | --- |
| Spacing | \`p-4\`, \`px-6\`, \`mt-2\`, \`gap-3\`, \`space-y-4\` | 1 unit = 0.25rem, so \`p-4\` = 1rem (16px) |
| Sizing | \`w-64\`, \`w-full\`, \`max-w-md\`, \`h-screen\` | |
| Color | \`bg-sky-500\`, \`text-gray-700\`, \`border-rose-300\` | Shades 50 (light) → 950 (dark) |
| Typography | \`text-sm\`…\`text-6xl\`, \`font-bold\`, \`tracking-tight\`, \`leading-relaxed\` | |
| Borders | \`border\`, \`border-2\`, \`rounded\`, \`rounded-xl\`, \`rounded-full\` | |
| Effects | \`shadow\`, \`shadow-lg\`, \`opacity-50\`, \`ring-2\` | |` },
        { type: "playground", mode: "web", libs: ["tailwind"], title: "Edit the classes",
          explain: `- Each class is one CSS rule: \`p-6\` is padding, \`rounded-2xl\` rounded corners, \`shadow-lg\` a shadow, \`bg-white\` the background.
- \`max-w-sm mx-auto\` limits the card's width and centers it.
- \`space-y-4\` adds vertical space between the card's direct children, so you don't set a margin on each one.
- \`flex items-center gap-4\` puts the photo next to the name, vertically centered.
- \`size-14 rounded-full ring-2 ring-sky-400\` makes the round avatar with a colored ring.

**Try this:** change every \`sky\` to \`rose\` (\`ring-sky-400\`, \`text-sky-600\`, \`bg-sky-500\`), or click a color swatch in the editor to pick one.`,
          height: 380, html: `<div class="max-w-sm mx-auto bg-white rounded-2xl shadow-lg p-6 space-y-4 border border-gray-100">
  <div class="flex items-center gap-4">
    <img class="size-14 rounded-full ring-2 ring-sky-400" src="https://i.pravatar.cc/100?img=12" alt="Profile photo of Erin">
    <div>
      <p class="text-lg font-bold text-gray-900">Erin Lindford</p>
      <p class="text-sm text-gray-500">Product Engineer</p>
    </div>
  </div>
  <p class="text-gray-700 leading-relaxed">Builds delightful interfaces with <span class="font-semibold text-sky-600">Tailwind</span> and React.</p>
  <button class="w-full bg-sky-500 text-white font-semibold py-2 rounded-lg shadow">Follow</button>
</div>` },
        { type: "callout", kind: "tip", md: "Get the **Tailwind CSS IntelliSense** extension for VS Code. It autocompletes class names and shows the CSS each class produces when you hover it." },
        { type: "quiz", questions: [
          { q: "With Tailwind's default scale, how much padding does `p-4` add?", options: ["4px", "1rem (16px)", "4rem", "0.4rem"], answer: 1, explain: "Each spacing unit is 0.25rem, and 4 × 0.25rem = 1rem." },
          { q: "What does \"utility-first\" mean?", options: ["Using JavaScript utilities for styling", "Building designs by combining small single-purpose classes", "Writing utilities in a separate CSS file", "Only styling utility pages"], answer: 1, explain: "Each class does one thing; you compose them in markup." },
          { q: "Which color is darker?", options: ["`bg-sky-200`", "`bg-sky-800`", "They're the same", "Depends on the browser"], answer: 1, explain: "Higher numbers are darker: 50 is lightest, 950 darkest." },
          { q: "How does Tailwind avoid shipping huge CSS files?", options: ["It compresses images", "It only generates CSS for the classes you actually use", "It loads styles from a CDN on demand", "It doesn't, files are large"], answer: 1, explain: "Tailwind scans your source files and outputs just the classes it finds." },
        ] },
        { type: "challenge", title: "Style a button", mode: "web", libs: ["tailwind"],
          prompt: "Using **only Tailwind classes** on `#buy` (no CSS tab), give it:\n\n1. A colored background (any `bg-{color}-{shade}`, e.g. `bg-emerald-500`)\n2. White text (`text-white`)\n3. Horizontal padding `px-6` and vertical padding `py-2`\n4. Rounded corners (`rounded-lg` or more)\n5. Semibold or bold text",
          html: `<button id="buy">Buy now</button>`,
          tests: [
            { name: "Has a colored background", code: "const b = document.querySelector('#buy'); return [...b.classList].some(c => /^bg-[a-z]+-\\d{2,3}$/.test(c)) && getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)';" },
            { name: "White text", code: "return getComputedStyle(document.querySelector('#buy')).color === 'rgb(255, 255, 255)';" },
            { name: "px-6 (24px) and py-2 (8px)", code: "const s = getComputedStyle(document.querySelector('#buy')); return s.paddingLeft === '24px' && s.paddingRight === '24px' && s.paddingTop === '8px';" },
            { name: "Rounded corners (8px+)", code: "return parseFloat(getComputedStyle(document.querySelector('#buy')).borderTopLeftRadius) >= 8;" },
            { name: "Semibold or bold", code: "return +getComputedStyle(document.querySelector('#buy')).fontWeight >= 600;" },
          ],
          hint: "`class=\"bg-emerald-500 text-white px-6 py-2 rounded-lg font-semibold\"`",
          solution: { html: `<button id="buy" class="bg-emerald-500 text-white px-6 py-2 rounded-lg font-semibold shadow">Buy now</button>` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "layout",
      title: "Flexbox & Grid Layouts",
      summary: "Build navbars, centered layouts and card grids with flex and grid utilities.",
      minutes: 15,
      blocks: [
        { type: "text", md: `
## Your CSS knowledge, as classes
Everything from the Flexbox and Grid lessons maps directly onto Tailwind utilities:

| CSS | Tailwind |
| --- | --- |
| \`display: flex\` | \`flex\` |
| \`flex-direction: column\` | \`flex-col\` |
| \`justify-content: space-between\` | \`justify-between\` |
| \`align-items: center\` | \`items-center\` |
| \`gap: 1rem\` | \`gap-4\` |
| \`flex: 1\` | \`flex-1\` |
| \`display: grid; grid-template-columns: repeat(3, 1fr)\` | \`grid grid-cols-3\` |
| \`grid-column: span 2\` | \`col-span-2\` |

Shortcut for vertical stacks: \`space-y-4\` adds margin between children.` },
        { type: "playground", mode: "web", libs: ["tailwind"], title: "Navbar + dashboard grid",
          explain: `- The navbar is \`flex items-center justify-between\`: brand on the left, links on the right, vertically centered.
- \`grid grid-cols-3 gap-4\` creates a 3-column grid with 16px gaps.
- \`col-span-2\` makes Revenue and the chart box span two columns, so each row still adds up to three.
- Colors pair a light background with darker text of the same hue (\`bg-sky-100\` + \`text-sky-700\`) for readable contrast.
- The last box uses \`flex items-center justify-center\` with \`h-40\` to center the label both ways; \`border-dashed\` draws the dotted outline.

**Try this:** change \`grid-cols-3\` to \`grid-cols-2\` and see how the spans reflow.`,
          height: 440, html: `<nav class="flex items-center justify-between bg-slate-900 text-white px-5 py-3 rounded-xl">
  <span class="font-bold text-lg">📊 Metrics</span>
  <div class="flex gap-4 text-sm text-slate-300">
    <a href="#" class="text-white">Overview</a>
    <a href="#">Reports</a>
    <a href="#">Settings</a>
  </div>
</nav>

<div class="grid grid-cols-3 gap-4 mt-4">
  <div class="col-span-2 bg-sky-100 rounded-xl p-4">
    <p class="text-sm text-sky-700">Revenue</p>
    <p class="text-3xl font-bold text-sky-950">$48,210</p>
  </div>
  <div class="bg-emerald-100 rounded-xl p-4">
    <p class="text-sm text-emerald-700">Users</p>
    <p class="text-3xl font-bold text-emerald-950">1,284</p>
  </div>
  <div class="bg-amber-100 rounded-xl p-4">
    <p class="text-sm text-amber-700">Orders</p>
    <p class="text-3xl font-bold text-amber-950">392</p>
  </div>
  <div class="col-span-2 bg-rose-100 rounded-xl p-4 flex items-center justify-center h-28">
    <p class="text-rose-800 font-medium">Chart goes here</p>
  </div>
</div>

<div class="h-40 mt-4 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center">
  <span class="bg-white shadow px-4 py-2 rounded-lg">Perfectly centered</span>
</div>` },
        { type: "quiz", questions: [
          { q: "Which classes put items in a row, spread to both ends and centered vertically?", options: ["`flex justify-between items-center`", "`row space-between middle`", "`flex-row center`", "`grid place-center`"], answer: 0, explain: "Same as the CSS properties: justify along the row, align on the cross axis." },
          { q: "How do you make a 4-column grid with a 1.5rem gap?", options: ["`grid cols-4 gap-1.5`", "`grid grid-cols-4 gap-6`", "`flex grid-4 gap-6`", "`grid-4 space-6`"], answer: 1, explain: "`gap-6` = 6 × 0.25rem = 1.5rem." },
          { q: "What does `col-span-2` do on a grid child?", options: ["Makes 2 columns inside it", "Makes it span 2 columns", "Adds 2 units of padding", "Hides it on 2 breakpoints"], answer: 1, explain: "It's `grid-column: span 2 / span 2`." },
        ] },
        { type: "challenge", title: "Header & card grid", mode: "web", libs: ["tailwind"],
          prompt: "Using Tailwind classes only:\n\n1. `#header`: a flex container with items spread to both ends (`justify-between`) and vertically centered\n2. `#cards`: a grid with **3 equal columns** and `gap-4` (16px)\n3. Make the first card (`#featured`) span **2 columns**",
          html: `<header id="header">
  <strong>Logo</strong>
  <button>Menu</button>
</header>

<section id="cards">
  <div id="featured" class="bg-sky-100 p-4 rounded">Featured</div>
  <div class="bg-sky-100 p-4 rounded">Two</div>
  <div class="bg-sky-100 p-4 rounded">Three</div>
  <div class="bg-sky-100 p-4 rounded">Four</div>
</section>`,
          tests: [
            { name: "Header is flex + justify-between + items-center", code: "const s = getComputedStyle(document.querySelector('#header')); return s.display === 'flex' && s.justifyContent === 'space-between' && s.alignItems === 'center';" },
            { name: "Cards: grid with 3 equal columns", code: "const s = getComputedStyle(document.querySelector('#cards')); const c = s.gridTemplateColumns.split(' ').map(parseFloat); return s.display === 'grid' && c.length === 3 && Math.abs(c[0] - c[2]) < 1;" },
            { name: "Gap is 16px", code: "return getComputedStyle(document.querySelector('#cards')).columnGap === '16px';" },
            { name: "#featured spans 2 columns", code: "const f = document.querySelector('#featured').getBoundingClientRect().width, o = document.querySelectorAll('#cards > div')[1].getBoundingClientRect().width; return Math.abs(f - (2 * o + 16)) < 2;" },
          ],
          hint: "`<header id=\"header\" class=\"flex justify-between items-center\">`, `<section id=\"cards\" class=\"grid grid-cols-3 gap-4\">`, and add `col-span-2` to `#featured`.",
          solution: { html: `<header id="header" class="flex justify-between items-center mb-4">
  <strong>Logo</strong>
  <button class="px-3 py-1 rounded bg-gray-100">Menu</button>
</header>

<section id="cards" class="grid grid-cols-3 gap-4">
  <div id="featured" class="col-span-2 bg-sky-100 p-4 rounded">Featured</div>
  <div class="bg-sky-100 p-4 rounded">Two</div>
  <div class="bg-sky-100 p-4 rounded">Three</div>
  <div class="bg-sky-100 p-4 rounded">Four</div>
</section>` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "responsive-states",
      title: "Responsive Design & Hover/Focus States",
      summary: "Breakpoint prefixes like md: and state variants like hover:, focus: and group-hover:.",
      minutes: 15,
      blocks: [
        { type: "text", md: `
## Variants: prefixes that add conditions
Put a **variant** in front of any utility to apply it only under a condition:

### Responsive (mobile-first)
| Prefix | Applies from |
| --- | --- |
| *(none)* | All sizes |
| \`sm:\` | 40rem (640px) and up |
| \`md:\` | 48rem (768px) and up |
| \`lg:\` | 64rem (1024px) and up |
| \`xl:\` / \`2xl:\` | 80rem / 96rem and up |

\`class="grid grid-cols-1 md:grid-cols-3"\` gives one column on phones and three from tablets up.

### States
\`hover:\`, \`focus:\`, \`active:\`, \`disabled:\`, \`focus-visible:\`, \`first:\`, \`odd:\`, \`placeholder:\`…

### Parent and sibling state
Mark a parent with \`group\`, then children can react to it with \`group-hover:\`. Similarly, \`peer\` + \`peer-invalid:\` lets an element react to a sibling input.

Variants stack: \`md:hover:bg-sky-600\` means "on hover, from md up".` },
        { type: "playground", mode: "web", libs: ["tailwind"], title: "Hover, focus, group & breakpoints (try ⤢)",
          explain: `- \`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3\` is **mobile-first**: one column, two from 640px, three from 1024px.
- \`hover:\`, \`focus:\`, \`active:\` and \`disabled:\` apply a class only in that state, like \`hover:bg-sky-600\` or \`active:scale-95\`.
- \`group\` on the card + \`group-hover:text-sky-600\` on the title means "change the title when the **card** is hovered".
- The third box changes color with \`md:bg-amber-100 lg:bg-emerald-100\`, and \`hidden md:inline\` shows the right label per size.
- \`peer\` on the email input + \`peer-invalid:visible\` on the message shows the error only while the input is invalid.

**Try this:** watch the breakpoint badge next to the preview size as you drag the divider, and type a bad email.`,
          height: 460, html: `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  <a href="#" class="group block rounded-xl border border-gray-200 p-4 transition hover:border-sky-400 hover:shadow-lg hover:-translate-y-1">
    <p class="font-semibold text-gray-900 group-hover:text-sky-600">Hover this card →</p>
    <p class="text-sm text-gray-500">The title reacts with <code>group-hover:</code></p>
  </a>
  <div class="rounded-xl border border-gray-200 p-4 space-y-2">
    <input class="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100" placeholder="Focus me">
    <button class="w-full rounded-lg bg-sky-500 py-2 font-semibold text-white hover:bg-sky-600 active:scale-95 transition">Press me</button>
    <button disabled class="w-full rounded-lg bg-sky-500 py-2 text-white disabled:opacity-40 disabled:cursor-not-allowed">Disabled</button>
  </div>
  <div class="rounded-xl p-4 bg-rose-100 md:bg-amber-100 lg:bg-emerald-100">
    <p class="font-semibold">I change color by screen size</p>
    <p class="text-sm"><span class="md:hidden">📱 small</span><span class="hidden md:inline lg:hidden">💻 md</span><span class="hidden lg:inline">🖥 lg+</span></p>
  </div>
</div>

<form class="mt-4">
  <input type="email" required placeholder="email@example.com" class="peer w-full rounded-lg border px-3 py-2 invalid:border-rose-500">
  <p class="invisible peer-invalid:visible text-sm text-rose-600 mt-1">Please enter a valid email (uses peer-invalid:)</p>
</form>` },
        { type: "callout", kind: "warn", md: "**Mobile-first trap:** `sm:` does **not** mean \"on small screens\". It means \"from 640px *up*\". Write the phone style without a prefix, then override for larger screens." },
        { type: "quiz", questions: [
          { q: "What does `md:flex` mean?", options: ["Flex on medium screens only", "Flex from the md breakpoint (768px) and up", "Flex below 768px", "Medium-sized flex gap"], answer: 1, explain: "Breakpoint variants are min-width: they apply from that size upward." },
          { q: "Which makes a button darker on hover?", options: ["`bg-sky-500 hover:bg-sky-700`", "`hover-bg-sky-700`", "`bg-sky-500:hover`", "`on-hover:bg-sky-700`"], answer: 0, explain: "The variant goes first, then a colon, then the utility." },
          { q: "A card has class `group`. How does a child change color when the **card** is hovered?", options: ["`hover:text-red-500`", "`group-hover:text-red-500`", "`parent-hover:text-red-500`", "`card-hover:text-red-500`"], answer: 1, explain: "`group-hover:` reacts to hovering the nearest `group` ancestor." },
          { q: "Which gives 1 column on phones and 4 on large screens?", options: ["`grid-cols-4 sm:grid-cols-1`", "`grid grid-cols-1 lg:grid-cols-4`", "`grid lg:grid-cols-1 grid-cols-4`", "`grid-cols-1-4`"], answer: 1, explain: "Base (mobile) first, then override at the larger breakpoint." },
        ] },
        { type: "challenge", title: "Responsive gallery with states", mode: "web", libs: ["tailwind"],
          prompt: "1. `#gallery` is a grid: **1 column** by default and **3 columns** from `md` up, with a gap\n2. The `#cta` button gets a **darker background on hover** (`hover:bg-…`)\n3. The `#email` input shows a **focus ring** (`focus:ring-…`)\n\nTip: the tests check whatever screen size your preview has, so it works whether or not you've expanded it.",
          html: `<div id="gallery">
  <div class="bg-violet-200 h-20 rounded"></div>
  <div class="bg-violet-200 h-20 rounded"></div>
  <div class="bg-violet-200 h-20 rounded"></div>
</div>

<div class="mt-4 flex gap-2">
  <input id="email" class="border rounded px-3 py-2" placeholder="Email">
  <button id="cta" class="bg-violet-500 text-white px-4 py-2 rounded">Join</button>
</div>`,
          tests: [
            { name: "Gallery is a grid with a gap", code: "const s = getComputedStyle(document.querySelector('#gallery')); return s.display === 'grid' && parseFloat(s.columnGap) > 0;" },
            { name: "1 column on small screens, 3 from md up", code: "const n = getComputedStyle(document.querySelector('#gallery')).gridTemplateColumns.split(' ').length; const md = matchMedia('(min-width: 48rem)').matches; return document.querySelector('#gallery').classList.contains('md:grid-cols-3') && n === (md ? 3 : 1);" },
            { name: "Button has a hover background", code: "return [...document.querySelector('#cta').classList].some(c => /^hover:bg-/.test(c));" },
            { name: "Input has a focus ring", code: "return [...document.querySelector('#email').classList].some(c => /^focus(-visible)?:ring/.test(c));" },
          ],
          hint: "`class=\"grid grid-cols-1 md:grid-cols-3 gap-4\"`, `hover:bg-violet-700` on the button and `focus:ring-2 focus:ring-violet-300` on the input.",
          solution: { html: `<div id="gallery" class="grid grid-cols-1 md:grid-cols-3 gap-4">
  <div class="bg-violet-200 h-20 rounded"></div>
  <div class="bg-violet-200 h-20 rounded"></div>
  <div class="bg-violet-200 h-20 rounded"></div>
</div>

<div class="mt-4 flex gap-2">
  <input id="email" class="border rounded px-3 py-2 outline-none focus:ring-2 focus:ring-violet-300" placeholder="Email">
  <button id="cta" class="bg-violet-500 hover:bg-violet-700 text-white px-4 py-2 rounded transition">Join</button>
</div>` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "customizing",
      title: "Dark Mode, Theming & Custom Styles",
      summary: "dark: variant, @theme design tokens, arbitrary values, @apply, and transitions.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Dark mode
Prefix any utility with \`dark:\` to style dark mode: \`bg-white dark:bg-slate-900\`. By default it follows the operating system setting. To control it with a toggle button instead, redefine the variant in your CSS so it activates when a \`.dark\` class is present:` },
        { type: "code", lang: "css", code: `
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));` },
        { type: "text", md: `
## Your own design tokens with \`@theme\`
Tailwind v4 is configured **in CSS**. Variables in an \`@theme\` block become new utilities automatically: \`--color-brand\` gives you \`bg-brand\`, \`text-brand\`, \`border-brand\`…

## Escape hatches
- **Arbitrary values:** \`w-[137px]\`, \`bg-[#1da1f2]\`, \`grid-cols-[200px_1fr]\` for one-off values
- **\`@apply\`:** reuse utilities inside your own CSS class (use sparingly; prefer components)
- **Transitions & animation:** \`transition\`, \`duration-300\`, \`ease-out\`, \`animate-spin\`, \`animate-pulse\`

In these playgrounds the **CSS tab is processed by Tailwind**, so \`@theme\`, \`@custom-variant\` and \`@apply\` all work there.` },
        { type: "playground", mode: "web", libs: ["tailwind"], title: "Theme tokens + class-based dark mode",
          explain: `- \`@theme { --color-brand: #7c5cff; }\` creates a new color, and Tailwind instantly gives you \`bg-brand\`, \`text-brand\`, \`border-brand\`...
- \`@custom-variant dark (...)\` makes \`dark:\` classes depend on a \`dark\` class on \`<html>\`, which the button's JavaScript toggles.
- \`@apply\` in \`.btn-brand\` bundles many utilities into one reusable class name.
- Square brackets set any exact value: \`w-[137px]\`, \`bg-[#1da1f2]\`.
- \`animate-spin\` and \`animate-pulse\` are ready-made animations; \`transition-colors duration-300\` fades the dark-mode switch.

**Try this:** change \`--color-brand\` to \`#e11d48\` and every brand-colored element updates.`,
          height: 440, html: `<div class="min-h-56 rounded-2xl p-6 bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100 transition-colors duration-300">
  <div class="flex items-center justify-between">
    <h1 class="text-2xl font-bold">Acme <span class="text-brand">Cloud</span></h1>
    <button id="toggle" class="rounded-full px-3 py-1 text-sm bg-slate-100 dark:bg-slate-700">🌙 / ☀️</button>
  </div>
  <p class="mt-2 text-slate-500 dark:text-slate-400">Custom colors from <code>@theme</code>, dark mode from a class.</p>
  <div class="mt-4 flex flex-wrap gap-2">
    <button class="btn-brand">Primary action</button>
    <button class="rounded-lg px-4 py-2 border border-brand text-brand">Secondary</button>
    <span class="w-[137px] bg-[#1da1f2] text-white text-center rounded-lg py-2">w-[137px]</span>
  </div>
  <div class="mt-4 flex items-center gap-3 text-sm">
    <span class="size-5 rounded-full border-2 border-brand border-t-transparent animate-spin"></span> Loading…
    <span class="size-3 rounded-full bg-emerald-500 animate-pulse"></span> Live
  </div>
</div>`, css: `@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-brand: #7c5cff;
  --font-display: "Georgia", serif;
}

/* @apply bundles utilities into a reusable class */
.btn-brand {
  @apply rounded-lg px-4 py-2 font-semibold text-white bg-brand hover:opacity-90 transition;
}`, js: `document.querySelector("#toggle").addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
});` },
        { type: "quiz", questions: [
          { q: "Where do you define custom colors in Tailwind v4?", options: ["tailwind.config.js only", "An `@theme` block in your CSS", "In the HTML `<head>`", "You can't customize colors"], answer: 1, explain: "v4 is CSS-first: `@theme { --color-brand: … }` creates `bg-brand`, `text-brand` and more." },
          { q: "What does `w-[137px]` do?", options: ["Invalid class", "Sets width to exactly 137px (arbitrary value)", "Width of 137 units", "Max-width 137px"], answer: 1, explain: "Square brackets let you use any one-off value." },
          { q: "What does `dark:bg-slate-900` mean?", options: ["Always dark background", "Use `bg-slate-900` only when dark mode is active", "A darker shade of slate", "Disable in dark mode"], answer: 1, explain: "`dark:` is a variant, applied only in dark mode." },
          { q: "When should you reach for `@apply`?", options: ["For every element", "Occasionally, for small repeated patterns when you can't use a component", "Never, it doesn't work", "Only for colors"], answer: 1, explain: "Overusing @apply brings back the problems of traditional CSS. Components are usually better." },
        ] },
        { type: "challenge", title: "Brand color + dark mode toggle", mode: "web", libs: ["tailwind"],
          prompt: "1. In the CSS tab, add an `@theme` block that defines `--color-brand: #e11d48`\n2. Give `#signup` the classes `bg-brand text-white`\n3. Enable class-based dark mode (`@custom-variant dark …`) and give `#panel` a dark background in dark mode with `dark:bg-slate-900`\n4. Make `#toggle` toggle the `dark` class on `<html>`",
          html: `<div id="panel" class="p-6 rounded-xl bg-white">
  <button id="toggle" class="border rounded px-3 py-1">Toggle theme</button>
  <button id="signup" class="rounded-lg px-4 py-2 font-semibold">Sign up</button>
</div>`,
          css: "/* @theme and @custom-variant go here */\n",
          js: "// toggle the dark class here\n",
          tests: [
            { name: "#signup uses the brand color (#e11d48)", code: "return getComputedStyle(document.querySelector('#signup')).backgroundColor === 'rgb(225, 29, 72)';" },
            { name: "#signup text is white", code: "return getComputedStyle(document.querySelector('#signup')).color === 'rgb(255, 255, 255)';" },
            { name: "Clicking #toggle adds the dark class", code: "document.querySelector('#toggle').click(); await sleep(100); return document.documentElement.classList.contains('dark');" },
            { name: "#panel turns dark in dark mode", code: "const c = getComputedStyle(document.querySelector('#panel')).backgroundColor; const n = (c.match(/[\\d.]+/g) || []).map(Number); return c !== 'rgb(255, 255, 255)' && (c.startsWith('oklch') ? n[0] < 0.4 : n[0] < 80);" },
          ],
          hint: "CSS tab: `@custom-variant dark (&:where(.dark, .dark *));` and `@theme { --color-brand: #e11d48; }`. JS: `document.documentElement.classList.toggle(\"dark\")`.",
          solution: { css: `@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-brand: #e11d48;
}`, html: `<div id="panel" class="p-6 rounded-xl bg-white dark:bg-slate-900">
  <button id="toggle" class="border rounded px-3 py-1 dark:text-white">Toggle theme</button>
  <button id="signup" class="bg-brand text-white rounded-lg px-4 py-2 font-semibold">Sign up</button>
</div>`, js: `document.querySelector("#toggle").addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
});` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "components",
      title: "Building Components & Choosing a Framework",
      summary: "Compose a real pricing section, reuse styles in React, and compare Tailwind with Bootstrap.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Putting it together
Real interfaces combine everything: layout, spacing, color, typography, states and responsiveness. Here's a pricing section. Expand it to see the 3-column layout.` },
        { type: "playground", mode: "web", libs: ["tailwind"], title: "Pricing section",
          explain: `- \`grid gap-6 md:grid-cols-3\` stacks the plans on phones and puts them side by side from 768px up.
- Each card is \`flex flex-col\`, and the feature list has \`flex-1\`, so it stretches and the buttons line up at the bottom of every card.
- The middle card stands out with \`ring-2 ring-indigo-500\`, \`shadow-xl\` and \`md:scale-105\` (slightly bigger on wider screens).
- The "Most popular" badge is \`absolute -top-3 left-1/2 -translate-x-1/2\`: pinned above the card's top edge and centered. Its card is \`relative\` so the badge positions against it.
- \`tracking-tight\`, \`text-4xl font-bold\` and \`text-slate-500\` create the typographic hierarchy.

**Try this:** move \`md:scale-105\` and the ring classes to the Team card to make it the featured plan.`,
          height: 500, html: `<section class="bg-slate-50 rounded-2xl py-10 px-4">
  <h2 class="text-center text-3xl font-bold tracking-tight text-slate-900">Simple pricing</h2>
  <p class="text-center text-slate-500 mt-2">Start free, upgrade when you grow.</p>

  <div class="mt-8 grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
    <div class="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 flex flex-col">
      <h3 class="font-semibold text-slate-900">Hobby</h3>
      <p class="mt-4"><span class="text-4xl font-bold">$0</span><span class="text-slate-500">/mo</span></p>
      <ul class="mt-6 space-y-2 text-sm text-slate-600 flex-1">
        <li>✓ 1 project</li><li>✓ Community support</li>
      </ul>
      <button class="mt-6 rounded-lg border border-slate-300 py-2 font-semibold hover:bg-slate-50">Get started</button>
    </div>

    <div class="relative rounded-2xl bg-white p-6 shadow-xl ring-2 ring-indigo-500 flex flex-col md:scale-105">
      <span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-500 px-3 py-0.5 text-xs font-semibold text-white">Most popular</span>
      <h3 class="font-semibold text-indigo-600">Pro</h3>
      <p class="mt-4"><span class="text-4xl font-bold">$19</span><span class="text-slate-500">/mo</span></p>
      <ul class="mt-6 space-y-2 text-sm text-slate-600 flex-1">
        <li>✓ Unlimited projects</li><li>✓ Priority support</li><li>✓ Analytics</li>
      </ul>
      <button class="mt-6 rounded-lg bg-indigo-500 py-2 font-semibold text-white hover:bg-indigo-600">Upgrade</button>
    </div>

    <div class="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 flex flex-col">
      <h3 class="font-semibold text-slate-900">Team</h3>
      <p class="mt-4"><span class="text-4xl font-bold">$49</span><span class="text-slate-500">/mo</span></p>
      <ul class="mt-6 space-y-2 text-sm text-slate-600 flex-1">
        <li>✓ Everything in Pro</li><li>✓ 10 seats</li><li>✓ SSO</li>
      </ul>
      <button class="mt-6 rounded-lg border border-slate-300 py-2 font-semibold hover:bg-slate-50">Contact sales</button>
    </div>
  </div>
</section>` },
        { type: "text", md: `
## Don't repeat yourself: use components
Notice the three cards repeat many classes. In React (or Next.js) you'd write the card **once** and pass data in as props. This is how Tailwind is meant to be used at scale:` },
        { type: "code", lang: "jsx", run: null, title: "PlanCard.jsx", code: `
export function PlanCard({ name, price, features, featured = false }) {
  return (
    <div className={
      "rounded-2xl bg-white p-6 flex flex-col " +
      (featured ? "ring-2 ring-indigo-500 shadow-xl md:scale-105" : "ring-1 ring-slate-200 shadow-sm")
    }>
      <h3 className="font-semibold">{name}</h3>
      <p className="mt-4 text-4xl font-bold">\${price}<span className="text-base text-slate-500">/mo</span></p>
      <ul className="mt-6 space-y-2 text-sm flex-1">
        {features.map(f => <li key={f}>✓ {f}</li>)}
      </ul>
    </div>
  );
}` },
        { type: "callout", kind: "tip", md: "Popular helpers in the Tailwind ecosystem: **clsx**/**tailwind-merge** for conditional classes, **shadcn/ui** for copy-paste accessible components, **Headless UI** for unstyled interactive widgets, and the official **Prettier plugin** that sorts your classes automatically." },
        { type: "text", md: `
## Bootstrap or Tailwind?
| | Bootstrap | Tailwind CSS |
| --- | --- | --- |
| Approach | Pre-built components | Utility classes you compose |
| Speed to a decent UI | ⚡ Very fast | Fast once you know the classes |
| Unique design | Needs theming work | Easy: nothing is pre-styled |
| Interactive widgets | Included (modal, dropdown…) | Bring your own (Headless UI, React) |
| CSS size | Fixed bundle | Only the classes you use |
| Best fit | Admin panels, prototypes, server-rendered sites | React/Next.js apps, custom designs |

Both are great tools, and many developers know both. Since the rest of this path is React and Next.js, **Tailwind** is what you'll most often see there. (\`create-next-app\` can set it up for you.)` },
        { type: "quiz", questions: [
          { q: "The same 8 Tailwind classes repeat on every card. What's the recommended fix?", options: ["Copy-paste is fine forever", "Extract a reusable component (e.g. a React `Card`)", "Switch back to inline styles", "Use `!important`"], answer: 1, explain: "Components keep markup DRY while you keep the benefits of utilities." },
          { q: "Which is a strength of Bootstrap compared to Tailwind?", options: ["Smaller CSS by default", "Ready-made interactive components like modals and dropdowns", "Easier to make unique designs", "No HTML needed"], answer: 1, explain: "Bootstrap ships component styles and JavaScript behavior out of the box." },
          { q: "What does `ring-2 ring-indigo-500` create?", options: ["A 2px indigo outline-style ring (a box-shadow)", "A circular element", "A border-radius", "An animation"], answer: 0, explain: "Rings are box-shadows that don't affect layout, which makes them great for highlights and focus states." },
        ] },
        { type: "challenge", title: "Feature cards section", mode: "web", libs: ["tailwind"],
          prompt: "Build a features section with Tailwind:\n\n1. `#features` is a grid with **1 column** on phones and **3 from md up**, with a gap\n2. It contains **3 cards**, each with padding, rounded corners and a shadow (`shadow` / `shadow-md` / …)\n3. Each card has an `<h3>` styled **bold** and a `<p>` in a gray color (`text-gray-…` or `text-slate-…`)\n4. Highlight the **middle** card with a ring (`ring-2 ring-…`)",
          html: `<section id="features">
  <!-- 3 cards here -->
</section>`,
          tests: [
            { name: "Responsive grid (1 col → 3 cols at md)", code: "const g = document.querySelector('#features'); const n = getComputedStyle(g).gridTemplateColumns.split(' ').length; return getComputedStyle(g).display === 'grid' && g.classList.contains('md:grid-cols-3') && n === (matchMedia('(min-width: 48rem)').matches ? 3 : 1) && parseFloat(getComputedStyle(g).rowGap) > 0;" },
            { name: "Three cards with padding, rounding and a shadow", code: "const c = [...document.querySelectorAll('#features > *')]; return c.length === 3 && c.every(x => { const s = getComputedStyle(x); return parseFloat(s.paddingTop) >= 8 && parseFloat(s.borderTopLeftRadius) > 0 && s.boxShadow !== 'none'; });" },
            { name: "Bold h3 + gray p in each card", code: "return [...document.querySelectorAll('#features > *')].every(x => { const h = x.querySelector('h3'), p = x.querySelector('p'); return h && p && +getComputedStyle(h).fontWeight >= 700 && [...p.classList].some(k => /^text-(gray|slate|zinc|neutral|stone)-\\d+$/.test(k)); });" },
            { name: "Middle card has a ring", code: "const m = document.querySelectorAll('#features > *')[1]; return m && [...m.classList].some(k => /^ring-\\d$/.test(k) || k === 'ring');" },
          ],
          hint: "Section: `grid grid-cols-1 md:grid-cols-3 gap-6`. Card: `p-6 rounded-xl shadow-md bg-white`, plus `ring-2 ring-sky-500` on the middle one.",
          solution: { html: `<section id="features" class="grid grid-cols-1 md:grid-cols-3 gap-6">
  <div class="p-6 rounded-xl shadow-md bg-white">
    <h3 class="font-bold text-lg">⚡ Fast</h3>
    <p class="text-gray-500">Optimized from day one.</p>
  </div>
  <div class="p-6 rounded-xl shadow-md bg-white ring-2 ring-sky-500">
    <h3 class="font-bold text-lg">🎨 Flexible</h3>
    <p class="text-gray-500">Style anything, your way.</p>
  </div>
  <div class="p-6 rounded-xl shadow-md bg-white">
    <h3 class="font-bold text-lg">🔒 Secure</h3>
    <p class="text-gray-500">Best practices built in.</p>
  </div>
</section>` } },
      ],
    },
  ],
});
