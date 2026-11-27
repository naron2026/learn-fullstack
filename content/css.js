addCourse({
  id: "css",
  title: "CSS Styling & Layout",
  short: "CSS",
  icon: "{ }",
  color: "#2965f1",
  level: "Beginner",
  description: "Make it beautiful. Selectors, the box model, colors, typography, Flexbox, Grid and responsive design.",
  intro: "CSS (Cascading Style Sheets) controls how HTML **looks**: colors, fonts, spacing, layout, animation. HTML is the skeleton; CSS is the skin and clothes.",
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: "selectors",
      title: "Selectors & the Cascade",
      summary: "Target elements with selectors and understand which rule wins.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Anatomy of a CSS rule
A rule has a **selector** (what to style) and a **declaration block** (how to style it):` },
        { type: "code", lang: "css", code: `
h1 {                 /* selector */
  color: tomato;     /* property: value; */
  font-size: 32px;
}` },
        { type: "text", md: `
## Common selectors
| Selector | Example | Targets |
| --- | --- | --- |
| Type | \`p\` | All \`<p>\` elements |
| Class | \`.card\` | Elements with \`class="card"\` |
| ID | \`#logo\` | The element with \`id="logo"\` |
| Descendant | \`nav a\` | \`<a>\` anywhere inside \`<nav>\` |
| Child | \`ul > li\` | \`<li>\` directly inside \`<ul>\` |
| Group | \`h1, h2\` | Both \`h1\` and \`h2\` |
| Pseudo-class | \`a:hover\` | A link while hovered |
| Attribute | \`input[type="email"]\` | Email inputs |

**Classes are your workhorse.** Use them for almost all styling; they're reusable and have predictable specificity.` },
        { type: "playground", mode: "web", title: "Selectors in action",
          explain: `- \`p\` is a **type** selector: it styles every paragraph.
- \`.lead\` is a **class** selector (any element with \`class="lead"\`), and \`#title\` an **id** selector (one unique element).
- \`nav a\` is a **descendant** selector: only links inside the \`<nav>\`. \`nav a:hover\` applies while the mouse is over one.
- \`nav a.active\` combines both: a link inside nav that also has the class \`active\`.
- \`li:nth-child(odd)\` picks the 1st, 3rd, 5th... item, which is how zebra stripes are made.

**Try this:** change \`odd\` to \`even\`, then hover the nav links.`,
          html: `<nav>
  <a href="#">Home</a>
  <a href="#" class="active">Blog</a>
  <a href="#">Contact</a>
</nav>
<h1 id="title">Selectors</h1>
<p class="lead">This paragraph has the class <code>lead</code>.</p>
<p>A regular paragraph.</p>
<ul>
  <li>First</li>
  <li class="highlight">Second (highlighted)</li>
  <li>Third</li>
</ul>`, css: `/* type selector */
p { color: #444; }

/* class selector */
.lead { font-size: 20px; font-weight: bold; }

/* id selector */
#title { color: #7c5cff; }

/* descendant + pseudo-class */
nav a { margin-right: 10px; color: #333; }
nav a:hover { color: tomato; }
nav a.active { text-decoration: underline wavy; }

/* pseudo-class: every other item */
li:nth-child(odd) { background: #f0f0ff; }
.highlight { color: green; }` },
        { type: "text", md: `
## The cascade & specificity
When two rules target the same element and set the same property, the browser decides who wins:

1. **Importance**: \`!important\` beats everything (avoid it!)
2. **Specificity**: more specific selectors win. IDs > classes > elements
3. **Source order**: if specificity ties, the **later** rule wins

Play with the calculator to build intuition:` },
        { type: "widget", name: "specificity" },
        { type: "callout", kind: "tip", md: "Some properties like `color` and `font-family` are **inherited** by children, so set them once on `body`. Others like `border` and `padding` are not." },
        { type: "quiz", questions: [
          { q: "Which selector targets `<p class=\"note\">`?", options: ["`#note`", "`.note`", "`note`", "`p#note`"], answer: 1, explain: "A `.` means class; `#` means id." },
          { q: "Which rule wins for `<p id=\"x\" class=\"y\">`?", code: "#x { color: red; }\n.y { color: blue; }\np  { color: green; }", lang: "css", options: ["red", "blue", "green", "Whichever is last"], answer: 0, explain: "The ID selector has the highest specificity (1,0,0)." },
          { q: "Two rules both use `.btn` and set `color`. Which wins?", options: ["The first one", "The last one", "Neither", "Browser picks randomly"], answer: 1, explain: "Equal specificity, so source order decides: the later rule wins." },
          { q: "What does `ul > li` select?", options: ["Any `li` anywhere after a `ul`", "`li` elements that are direct children of a `ul`", "The first `li` in a `ul`", "`ul` elements inside `li`"], answer: 1, explain: "`>` is the child combinator: direct children only." },
        ] },
        { type: "challenge", title: "Style the menu", mode: "web",
          prompt: "Using CSS only:\n\n1. Make every `.item` have `color: rgb(51, 51, 51)` (that's `#333`)\n2. Make the element with class `special` have `font-weight: bold`\n3. Give the `#menu` a `background-color` of `rgb(240, 240, 255)`",
          html: `<ul id="menu">
  <li class="item">Pizza</li>
  <li class="item special">Today's special: Lasagna</li>
  <li class="item">Salad</li>
</ul>`,
          css: "/* your CSS here */\n",
          tests: [
            { name: "`.item` color is #333", code: "return [...document.querySelectorAll('.item')].every(e => getComputedStyle(e).color === 'rgb(51, 51, 51)');" },
            { name: "`.special` is bold", code: "const w = getComputedStyle(document.querySelector('.special')).fontWeight; return w === '700' || w === 'bold';" },
            { name: "`#menu` has the background", code: "return getComputedStyle(document.querySelector('#menu')).backgroundColor === 'rgb(240, 240, 255)';" },
          ],
          hint: "You need three rules: `.item { ... }`, `.special { ... }`, `#menu { ... }`.",
          solution: { css: ".item { color: #333; }\n.special { font-weight: bold; }\n#menu { background-color: rgb(240, 240, 255); }" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "box-model",
      title: "The Box Model",
      summary: "Every element is a box: content, padding, border and margin.",
      minutes: 12,
      blocks: [
        { type: "text", md: `
## Everything is a box
Every element on a page is a rectangular box made of four layers, from inside out:

1. **Content**: the text or image itself (\`width\`, \`height\`)
2. **Padding**: space *inside* the border, takes the background color
3. **Border**: the line around the padding
4. **Margin**: space *outside* the border, always transparent

Drag the sliders and watch the numbers:` },
        { type: "widget", name: "boxModel" },
        { type: "text", md: `
## \`box-sizing: border-box\`
By default (\`content-box\`), \`width\` only sets the content. Padding and border are **added on top**, which makes layout math painful.

With \`border-box\`, \`width\` includes padding and border. Almost every modern project starts with this reset:` },
        { type: "code", lang: "css", title: "the universal reset", code: `
*, *::before, *::after {
  box-sizing: border-box;
}` },
        { type: "text", md: `
## Shorthand
\`margin\` and \`padding\` accept 1 to 4 values, clockwise from the top:

- \`padding: 10px;\` sets all sides
- \`padding: 10px 20px;\` sets top/bottom 10, left/right 20
- \`padding: 5px 10px 15px 20px;\` sets top, right, bottom, left (think **TRouBLe**)

\`margin: 0 auto;\` centers a block element horizontally (it needs a width).` },
        { type: "playground", mode: "web", title: "Boxes",
          explain: `- Every element is a box: content, then \`padding\`, then \`border\`, then \`margin\` outside.
- Box **a** uses \`content-box\` (the default): \`width: 200px\` is the content only, so the real width is 200 + 2×20 padding + 2×5 border = **250px**.
- Box **b** uses \`border-box\`: padding and border fit **inside** the 200px, which is far easier to reason about.
- \`margin: 0 auto\` centers a block that has a fixed width, by splitting the leftover space equally left and right.

**Try this:** add \`* { box-sizing: border-box; }\` at the top of the CSS: both boxes become the same width.`,
          html: `<div class="box a">content-box</div>
<div class="box b">border-box</div>
<div class="centered">I'm centered with margin: 0 auto</div>`, css: `.box {
  width: 200px;
  padding: 20px;
  border: 5px solid #7c5cff;
  margin-bottom: 12px;
  background: #eef;
}
.a { box-sizing: content-box; } /* real width: 250px */
.b { box-sizing: border-box; }  /* real width: 200px */

.centered {
  width: 260px;
  margin: 0 auto;
  padding: 10px;
  background: #fde68a;
  text-align: center;
  border-radius: 8px;
}` },
        { type: "callout", kind: "info", md: "**Margin collapse:** vertical margins between two block elements don't add up; the larger one wins. Two paragraphs with `margin: 20px` are 20px apart, not 40px." },
        { type: "quiz", questions: [
          { q: "Which layer is between the content and the border?", options: ["Margin", "Padding", "Outline", "Gap"], answer: 1, explain: "Order from inside out: content → padding → border → margin." },
          { q: "With `box-sizing: content-box`, `width: 100px; padding: 10px; border: 2px solid`. What's the visible width?", options: ["100px", "112px", "124px", "120px"], answer: 2, explain: "100 + 10×2 + 2×2 = 124px." },
          { q: "Same box but `box-sizing: border-box`. Visible width?", options: ["100px", "124px", "76px", "112px"], answer: 0, explain: "With border-box, width includes padding and border: the box is exactly 100px." },
          { q: "`margin: 10px 20px;` sets left and right margins to…", options: ["10px", "20px", "30px", "0"], answer: 1, explain: "Two values = vertical horizontal." },
        ] },
        { type: "challenge", title: "Make a card", mode: "web",
          prompt: "Style `.card` so that:\n\n1. It uses `box-sizing: border-box`\n2. Its total visible width is exactly **300px**\n3. It has `20px` padding on all sides\n4. It has a `2px` solid border",
          html: `<div class="card">\n  <h3>Card title</h3>\n  <p>Some content inside the card.</p>\n</div>`,
          css: ".card {\n  \n}",
          tests: [
            { name: "Uses border-box", code: "return getComputedStyle(document.querySelector('.card')).boxSizing === 'border-box';" },
            { name: "Visible width is 300px", code: "return Math.round(document.querySelector('.card').getBoundingClientRect().width) === 300;" },
            { name: "Padding is 20px on all sides", code: "const s = getComputedStyle(document.querySelector('.card')); return ['Top','Right','Bottom','Left'].every(k => s['padding' + k] === '20px');" },
            { name: "Has a 2px solid border", code: "const s = getComputedStyle(document.querySelector('.card')); return s.borderTopWidth === '2px' && s.borderTopStyle === 'solid';" },
          ],
          hint: "With `border-box`, `width: 300px` already includes padding and border.",
          solution: { css: ".card {\n  box-sizing: border-box;\n  width: 300px;\n  padding: 20px;\n  border: 2px solid #ddd;\n  border-radius: 12px;\n}" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "typography",
      title: "Colors, Units & Typography",
      summary: "Color formats, px vs rem vs %, fonts and custom properties (CSS variables).",
      minutes: 12,
      blocks: [
        { type: "text", md: `
## Colors
CSS understands several color formats; they all produce the same result:

- Named: \`tomato\`, \`rebeccapurple\`
- Hex: \`#ff6347\` (or short \`#f63\`)
- RGB: \`rgb(255 99 71)\`, with alpha \`rgb(255 99 71 / 0.5)\`
- HSL: \`hsl(9 100% 64%)\` = hue, saturation, lightness. Great for making shades.

## Units
| Unit | Relative to | Good for |
| --- | --- | --- |
| \`px\` | Fixed pixel | Borders, small details |
| \`rem\` | Root font size (usually 16px) | Font sizes, spacing |
| \`em\` | Parent's font size | Padding that scales with text |
| \`%\` | Parent's size | Fluid widths |
| \`vw\` / \`vh\` | Viewport width / height | Full-screen sections |

Using \`rem\` for font sizes respects the user's browser font settings, which is great for accessibility.` },
        { type: "text", md: `
## CSS custom properties (variables)
Define a value once and reuse it everywhere. Change it in one place to re-theme the whole site.` },
        { type: "playground", mode: "web", title: "Variables & typography",
          explain: `- \`:root\` is the top of the page, so variables defined there (\`--brand\`, \`--radius\`...) are available everywhere.
- \`var(--brand)\` reads a variable. The same color is reused for the border, heading and button.
- \`calc(var(--radius) / 2)\` does math with a variable: the button's corners are half as round as the card's.
- \`font: inherit\` makes the button use the page font, since buttons don't by default.
- \`line-height: 1.6\` adds breathing room between lines, which makes text easier to read.

**Try this:** change \`--brand\` to \`hsl(150 70% 40%)\`: the whole card turns green from one edit.`,
          html: `<div class="card">
  <h1>Design tokens</h1>
  <p>Change the variables at the top of the CSS to re-theme this card.</p>
  <button>Primary action</button>
</div>`, css: `:root {
  --brand: hsl(260 90% 60%);
  --radius: 14px;
  --space: 1.25rem;
  --font: Georgia, serif;
}
body { font-family: var(--font); background: hsl(260 40% 97%); }
.card {
  max-width: 360px;
  padding: var(--space);
  border-radius: var(--radius);
  background: white;
  border-top: 6px solid var(--brand);
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.08);
}
h1 { font-size: 1.75rem; margin: 0 0 .5rem; color: var(--brand); letter-spacing: -0.02em; }
p { line-height: 1.6; color: #555; }
button {
  font: inherit;
  background: var(--brand);
  color: white;
  border: 0;
  padding: .6rem 1.1rem;
  border-radius: calc(var(--radius) / 2);
}` },
        { type: "callout", kind: "tip", md: "For readable body text: `line-height` around **1.5 to 1.7**, line length of **50 to 75 characters** (`max-width: 65ch`), and enough contrast between text and background." },
        { type: "quiz", questions: [
          { q: "If the root font size is 16px, what is `2rem`?", options: ["16px", "2px", "32px", "Depends on the parent"], answer: 2, explain: "rem = root em, so 2 × 16 = 32px." },
          { q: "How do you use a custom property named `--main`?", options: ["`$main`", "`var(--main)`", "`--main()`", "`@main`"], answer: 1, explain: "Read custom properties with `var()`." },
          { q: "In `rgb(0 0 0 / 0.5)`, what does `0.5` mean?", options: ["50% brightness", "50% opacity (alpha)", "Half size", "Blur amount"], answer: 1, explain: "The value after `/` is the alpha channel." },
        ] },
        { type: "challenge", title: "Theme with variables", mode: "web",
          prompt: "1. On `:root`, define a custom property `--accent` with any color\n2. Use `var(--accent)` for the `background-color` of `.btn`\n3. Give `.btn` a `font-size` of `1.25rem` (= 20px)",
          html: `<button class="btn">Click me</button>`,
          css: ":root {\n  \n}\n\n.btn {\n  \n}",
          tests: [
            { name: "`--accent` is defined on :root", code: "return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().length > 0;" },
            { name: "`.btn` background uses --accent", code: "const css = [...document.styleSheets].flatMap(s => [...s.cssRules]).map(r => r.cssText).join(' '); const bg = getComputedStyle(document.querySelector('.btn')).backgroundColor; return /var\\(\\s*--accent\\s*\\)/.test(css) && bg !== 'rgba(0, 0, 0, 0)';" },
            { name: "Font size is 20px", code: "return getComputedStyle(document.querySelector('.btn')).fontSize === '20px';" },
          ],
          hint: "`:root { --accent: hotpink; }` then `.btn { background-color: var(--accent); }`",
          solution: { css: ":root {\n  --accent: #7c5cff;\n}\n\n.btn {\n  background-color: var(--accent);\n  color: white;\n  font-size: 1.25rem;\n  border: 0;\n  padding: .5em 1em;\n  border-radius: 8px;\n}" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "flexbox",
      title: "Flexbox",
      summary: "Lay out items in a row or column, align them and distribute space.",
      minutes: 15,
      blocks: [
        { type: "text", md: `
## One-dimensional layout
**Flexbox** arranges items along one axis, a row or a column. Turn it on with \`display: flex\` on the **parent** (the *flex container*); its direct children become *flex items*.

- \`flex-direction\` sets the **main axis**: \`row\` (default) or \`column\`
- \`justify-content\` aligns items along the **main** axis
- \`align-items\` aligns items along the **cross** axis
- \`gap\` sets space between items
- \`flex-wrap: wrap\` lets items flow onto new lines

Experiment with every option here:` },
        { type: "widget", name: "flexbox" },
        { type: "text", md: `
## Flex items can grow and shrink
On a child, \`flex: 1\` means "take up an equal share of the leftover space". It's shorthand for \`flex-grow: 1; flex-shrink: 1; flex-basis: 0\`.` },
        { type: "playground", mode: "web", title: "Classic navbar + perfect centering",
          explain: `- \`display: flex\` on \`.navbar\` puts the logo and links side by side in a row.
- \`justify-content: space-between\` pushes the first item to the left edge and the last to the right.
- \`align-items: center\` lines them up vertically, even though they have different heights.
- \`.links\` is a flex container too, with \`gap: 16px\` adding space between the links.
- \`.center-me\` uses \`justify-content: center\` + \`align-items: center\` with a fixed height: the classic way to center something both ways.

**Try this:** change \`space-between\` to \`center\` and see where the logo goes.`,
          html: `<nav class="navbar">
  <div class="logo">🚀 Rocket</div>
  <div class="links">
    <a href="#">Docs</a>
    <a href="#">Pricing</a>
    <a href="#" class="cta">Sign up</a>
  </div>
</nav>

<div class="center-me">
  <div class="dot">I'm perfectly centered</div>
</div>`, css: `body { font-family: system-ui; margin: 0; }
.navbar {
  display: flex;
  justify-content: space-between; /* logo left, links right */
  align-items: center;
  padding: 12px 20px;
  background: #111827;
  color: white;
}
.links { display: flex; gap: 16px; align-items: center; }
.links a { color: #cbd5e1; text-decoration: none; }
.cta { background: #7c5cff; color: white !important; padding: 6px 12px; border-radius: 6px; }

.center-me {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 160px;
  background: #f1f5f9;
}
.dot { background: white; padding: 12px 18px; border-radius: 10px; box-shadow: 0 2px 8px #0001; }` },
        { type: "quiz", questions: [
          { q: "Where do you put `display: flex`?", options: ["On each child", "On the parent container", "On `body` only", "On the `html` element"], answer: 1, explain: "The container becomes a flex container; its children become flex items." },
          { q: "With `flex-direction: row`, which property centers items **horizontally**?", options: ["`align-items`", "`justify-content`", "`text-align`", "`align-content`"], answer: 1, explain: "`justify-content` works on the main axis, which is horizontal for rows." },
          { q: "With `flex-direction: column`, `justify-content: center` centers items…", options: ["Horizontally", "Vertically", "Both", "Neither"], answer: 1, explain: "In a column, the main axis is vertical." },
          { q: "What does `flex: 1` on a child do?", options: ["Sets width to 1px", "Makes it grow to fill available space", "Hides it", "Puts it first"], answer: 1, explain: "It lets the item grow to share remaining space." },
        ] },
        { type: "challenge", title: "Center & spread", mode: "web",
          prompt: "1. Make `.toolbar` a flex container that puts space **between** its items and centers them **vertically**\n2. Make `.hero` a flex container that centers its child both horizontally and vertically",
          html: `<div class="toolbar"><button>Back</button><strong>Title</strong><button>Menu</button></div>
<div class="hero"><p class="msg">Center me!</p></div>`,
          css: `.toolbar { height: 60px; background: #eef; }
.hero { height: 200px; background: #fef3c7; }
/* add your flexbox rules below */
`,
          tests: [
            { name: "`.toolbar` is flex with space-between", code: "const s = getComputedStyle(document.querySelector('.toolbar')); return s.display === 'flex' && s.justifyContent === 'space-between';" },
            { name: "`.toolbar` centers vertically", code: "return getComputedStyle(document.querySelector('.toolbar')).alignItems === 'center';" },
            { name: "`.hero` child is centered both ways", code: "const h = document.querySelector('.hero').getBoundingClientRect(), m = document.querySelector('.msg').getBoundingClientRect(); return Math.abs((h.left + h.width/2) - (m.left + m.width/2)) < 3 && Math.abs((h.top + h.height/2) - (m.top + m.height/2)) < 3;" },
          ],
          hint: "For `.hero`: `display: flex; justify-content: center; align-items: center;`. Note that `<p>` has default margins, but they're symmetrical so it still centers.",
          solution: { css: `.toolbar { height: 60px; background: #eef; display: flex; justify-content: space-between; align-items: center; padding: 0 10px; }
.hero { height: 200px; background: #fef3c7; display: flex; justify-content: center; align-items: center; }` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "grid",
      title: "CSS Grid",
      summary: "Two-dimensional layouts with rows and columns.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Two-dimensional layout
Flexbox handles one direction; **Grid** handles rows *and* columns at the same time. It's perfect for page layouts and card galleries.

- \`display: grid\` on the container
- \`grid-template-columns\` defines the columns
- The \`fr\` unit means "a fraction of the free space"
- \`repeat(3, 1fr)\` is shorthand for \`1fr 1fr 1fr\`
- \`grid-column: span 2\` makes an item stretch over 2 columns` },
        { type: "widget", name: "grid" },
        { type: "text", md: `
## The magic responsive line
\`repeat(auto-fill, minmax(200px, 1fr))\` means "fit as many 200px+ columns as possible, then stretch them to fill". It gives you a responsive gallery with **no media queries**.

## Named areas
For page layouts, \`grid-template-areas\` lets you draw the layout with words:` },
        { type: "playground", mode: "web", title: "Page layout with grid areas",
          explain: `- \`display: grid\` turns \`.page\` into a grid, and \`grid-template-columns: 160px 1fr\` makes a fixed sidebar column plus one that takes the rest.
- \`grid-template-rows: auto 1fr auto\` sizes the header and footer to their content and lets the middle row stretch.
- \`grid-template-areas\` draws the layout with names: each quoted string is one row.
- \`grid-area: header\` (and the others) places each element into its named area.
- \`.page > *\` targets the direct children, giving all four boxes the same padding and rounded corners.

**Try this:** change the middle row to \`"main sidebar"\` to move the sidebar to the right, without touching the HTML.`,
          html: `<div class="page">
  <header>Header</header>
  <aside>Sidebar</aside>
  <main>Main content</main>
  <footer>Footer</footer>
</div>`, css: `.page {
  display: grid;
  grid-template-columns: 160px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
  gap: 10px;
  min-height: 260px;
  font-family: system-ui;
}
header { grid-area: header; background: #c7d2fe; }
aside  { grid-area: sidebar; background: #fde68a; }
main   { grid-area: main; background: #bbf7d0; }
footer { grid-area: footer; background: #fecaca; }
.page > * { padding: 12px; border-radius: 8px; }` },
        { type: "callout", kind: "tip", md: "**Flexbox or Grid?** Use Flexbox for components laid out in one line (navbars, button groups). Use Grid for two-dimensional layouts (page structure, galleries). They work great together." },
        { type: "quiz", questions: [
          { q: "What does `grid-template-columns: 1fr 2fr` produce?", options: ["Two equal columns", "Second column twice as wide as the first", "Two rows", "A 1px and 2px column"], answer: 1, explain: "`fr` splits the free space proportionally: 1 part and 2 parts." },
          { q: "How do you make a grid item span three columns?", options: ["`width: 3fr`", "`grid-column: span 3`", "`colspan: 3`", "`grid-span: 3`"], answer: 1, explain: "`grid-column: span 3`." },
          { q: "Which is best for a responsive card gallery without media queries?", options: ["`repeat(3, 1fr)`", "`repeat(auto-fill, minmax(200px, 1fr))`", "`200px 200px 200px`", "`float: left`"], answer: 1, explain: "auto-fill + minmax adapts the number of columns to the available width." },
        ] },
        { type: "challenge", title: "Photo gallery", mode: "web",
          prompt: "Make `.gallery` a grid with **3 equal columns** and a `gap` of `12px`. Then make the `.featured` item span **2 columns**.",
          html: `<div class="gallery">
  <div class="featured">Featured</div>
  <div>2</div><div>3</div><div>4</div><div>5</div><div>6</div><div>7</div>
</div>`,
          css: `.gallery > div { background: #c7d2fe; padding: 20px; text-align: center; border-radius: 8px; font-family: system-ui; }
.gallery {

}
`,
          tests: [
            { name: "`.gallery` is a grid with 3 columns", code: "const s = getComputedStyle(document.querySelector('.gallery')); return s.display === 'grid' && s.gridTemplateColumns.split(' ').length === 3;" },
            { name: "Columns are equal width", code: "const c = getComputedStyle(document.querySelector('.gallery')).gridTemplateColumns.split(' ').map(parseFloat); return c.length === 3 && Math.abs(c[0] - c[2]) < 1;" },
            { name: "Gap is 12px", code: "const s = getComputedStyle(document.querySelector('.gallery')); return s.columnGap === '12px';" },
            { name: "`.featured` spans 2 columns", code: "const f = document.querySelector('.featured').getBoundingClientRect().width, o = document.querySelector('.gallery > div:nth-child(2)').getBoundingClientRect().width; return Math.abs(f - (o * 2 + 12)) < 2;" },
          ],
          hint: "`grid-template-columns: repeat(3, 1fr);` and `.featured { grid-column: span 2; }`",
          solution: { css: `.gallery > div { background: #c7d2fe; padding: 20px; text-align: center; border-radius: 8px; font-family: system-ui; }
.gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.featured { grid-column: span 2; background: #fde68a !important; }` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "responsive",
      title: "Responsive Design & Animation",
      summary: "Media queries, mobile-first thinking, transitions and keyframe animations.",
      minutes: 15,
      blocks: [
        { type: "text", md: `
## Mobile-first
More than half of web traffic is on phones. **Mobile-first** means writing the base styles for small screens, then adding \`@media\` queries to enhance for larger ones:` },
        { type: "code", lang: "css", code: `
/* Base: phones, a single column */
.cards { display: grid; gap: 16px; }

/* Tablets and up */
@media (min-width: 640px) {
  .cards { grid-template-columns: 1fr 1fr; }
}

/* Desktops */
@media (min-width: 1024px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}` },
        { type: "callout", kind: "warn", md: "Don't forget the viewport meta tag in your `<head>`: `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`. Without it, phones pretend to be a desktop and zoom out." },
        { type: "text", md: `
## Other responsive tools
- \`max-width: 100%\` on images stops them overflowing
- \`clamp(1rem, 4vw, 2rem)\` gives fluid font sizes with a min and max
- \`@media (prefers-color-scheme: dark)\` follows the user's dark mode
- \`@media (prefers-reduced-motion: reduce)\` respects users who get motion sickness

## Transitions
A **transition** animates smoothly between two states, for example on \`:hover\`.

## Keyframe animations
\`@keyframes\` defines multi-step animations that can loop.` },
        { type: "playground", mode: "web", title: "Transitions & animations (hover the cards!)",
          explain: `- \`.cards\` is one column by default. The \`@media (min-width: 420px)\` rule switches it to 3 columns on wider screens (mobile-first).
- \`transition: transform .25s\` makes changes to \`transform\` animate smoothly instead of jumping.
- \`.card:hover\` lifts the card with \`translateY(-6px)\` and grows it slightly with \`scale(1.03)\`.
- \`@keyframes spin\` defines an animation, and \`animation: spin 0.9s linear infinite\` runs it forever; one colored border edge makes the spinner visible.
- \`clamp(14px, 5vw, 28px)\` makes the text size follow the screen width, but never smaller than 14px or larger than 28px.

**Try this:** drag the divider to narrow the preview below 420px (watch the size readout at the top) and the cards stack.`,
          html: `<div class="cards">
  <div class="card">Hover me</div>
  <div class="card">And me</div>
  <div class="card">Me too</div>
</div>
<div class="loader"></div>
<p class="fluid">Resize the preview: this text uses clamp()</p>`, css: `body { font-family: system-ui; }
.cards { display: grid; gap: 12px; }
@media (min-width: 420px) { .cards { grid-template-columns: repeat(3, 1fr); } }

.card {
  padding: 24px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  text-align: center;
  transition: transform .25s ease, box-shadow .25s ease;
}
.card:hover {
  transform: translateY(-6px) scale(1.03);
  box-shadow: 0 12px 24px rgb(0 0 0 / .12);
}

.loader {
  width: 36px; height: 36px; margin: 20px auto;
  border: 4px solid #e5e7eb;
  border-top-color: #7c5cff;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.fluid { font-size: clamp(14px, 5vw, 28px); text-align: center; }` },
        { type: "quiz", questions: [
          { q: "In mobile-first CSS, which media query do you typically use?", options: ["`max-width`", "`min-width`", "`orientation`", "`device-pixel-ratio`"], answer: 1, explain: "Start small and add styles as the screen gets wider with `min-width`." },
          { q: "What's needed in `<head>` for media queries to work properly on phones?", options: ["`<meta charset>`", "The viewport meta tag", "A `<link>` to a mobile stylesheet", "Nothing"], answer: 1, explain: "Without it, mobile browsers render at a fake desktop width." },
          { q: "Which property makes a hover color change animate smoothly?", options: ["`animation`", "`transition`", "`transform`", "`@keyframes`"], answer: 1, explain: "`transition` interpolates between the old and new value." },
        ] },
        { type: "challenge", title: "Responsive columns", mode: "web",
          prompt: "1. By default `.row` should be a **single column** grid (`display: grid`)\n2. Add a media query: at `min-width: 500px`, `.row` has **2 columns**\n3. Give `.box` a `transition` on `transform`\n\nThe tests read your stylesheet, so write a real `@media` rule.",
          html: `<div class="row"><div class="box">A</div><div class="box">B</div></div>`,
          css: `.box { background: #c7d2fe; padding: 16px; border-radius: 8px; }
.row {
  gap: 10px;
}
`,
          tests: [
            { name: "`.row` is a grid", code: "return getComputedStyle(document.querySelector('.row')).display === 'grid';" },
            { name: "Has a `min-width: 500px` media query with 2 columns", code: "const rules = [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.media && /min-width:\\s*500px/.test(r.media.mediaText)); return rules.some(m => [...m.cssRules].some(r => { const c = (r.style && r.style.gridTemplateColumns || '').trim(); return r.selectorText === '.row' && (c.split(/\\s+/).length === 2 || c.startsWith('repeat(2')); }));" },
            { name: "`.box` transitions transform", code: "const t = getComputedStyle(document.querySelector('.box')).transitionProperty; return /transform|all/.test(t) && getComputedStyle(document.querySelector('.box')).transitionDuration !== '0s';" },
          ],
          hint: "`@media (min-width: 500px) { .row { grid-template-columns: 1fr 1fr; } }` and `.box { transition: transform .3s; }`",
          solution: { css: `.box { background: #c7d2fe; padding: 16px; border-radius: 8px; transition: transform .3s; }
.box:hover { transform: scale(1.05); }
.row {
  display: grid;
  gap: 10px;
}
@media (min-width: 500px) {
  .row { grid-template-columns: 1fr 1fr; }
}` } },
      ],
    },
  ],
});
