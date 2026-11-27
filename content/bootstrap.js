addCourse({
  id: "bootstrap",
  title: "Bootstrap 5",
  short: "Bootstrap",
  icon: "B",
  color: "#7952b3",
  level: "Beginner",
  description: "The classic component framework. A responsive grid, utilities, ready-made components and interactive widgets without writing CSS.",
  intro: "Bootstrap is the world's most widely used CSS framework. You add pre-written **classes** to your HTML and instantly get a responsive layout and polished components: buttons, cards, navbars, modals and more.\n\nEvery playground here has Bootstrap 5.3 loaded. Tip: the inline preview is narrow like a phone. Press **⤢** to expand it and see the desktop layout.",
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: "grid",
      title: "Getting Started & the Grid",
      summary: "Add Bootstrap to a page and build responsive layouts with containers, rows and columns.",
      minutes: 15,
      blocks: [
        { type: "text", md: `
## Why a CSS framework?
Writing every button, form and layout from scratch takes time and is easy to get inconsistent. A framework gives you a tested **design system** out of the box. Bootstrap's approach: **semantic component classes** like \`btn\`, \`card\` and \`navbar\`, plus a set of utility classes.

## Adding Bootstrap
The quickest way is two lines from a CDN: the CSS in \`<head>\`, and the JavaScript bundle (needed for interactive components) before \`</body>\`. In a build setup you'd run \`npm install bootstrap\` instead.` },
        { type: "code", lang: "html", run: null, title: "index.html", code: `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>
  <h1 class="text-primary">Hello, Bootstrap!</h1>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>` },
        { type: "text", md: `
## The 12-column grid
Bootstrap layouts are built from three pieces:

1. \`.container\` centers your content with a sensible max-width (\`.container-fluid\` is full width)
2. \`.row\` is a horizontal group of columns (it's a flexbox!)
3. \`.col-*\` are the columns. Each row has **12 units** to share

| Class | Meaning |
| --- | --- |
| \`col\` | Share the space equally |
| \`col-6\` | Always half the width (6 of 12) |
| \`col-md-4\` | Full width on small screens, **⅓ width from the md breakpoint (768px) up** |
| \`col-12 col-lg-8\` | Full width, then ⅔ on large screens |

**Breakpoints:** \`sm\` ≥576px · \`md\` ≥768px · \`lg\` ≥992px · \`xl\` ≥1200px · \`xxl\` ≥1400px. Like the CSS course, Bootstrap is **mobile-first**: a breakpoint class applies from that width *upward*.` },
        { type: "playground", mode: "web", libs: ["bootstrap"], title: "The grid (expand ⤢ to see it change)",
          explain: `- \`.container\` centers the content and limits its width; \`.row\` holds columns; \`.col-*\` are the columns.
- A row has **12** columns. \`col-12 col-md-4\` means full width on phones, then 4 of 12 (a third) from the \`md\` breakpoint (768px) up.
- \`col-8\` + \`col-4\` always add up to 12, so they share the row 2:1 at every size.
- Plain \`col\` splits the row equally, however many columns there are (4 here).
- \`g-3\` sets the gap (gutter) between columns, and \`mt-1\` adds a little space above each row.

**Try this:** press ⤢ to expand: the first row switches from stacked to three across once the preview is wider than 768px.`,
          height: 380, html: `<div class="container py-3">
  <div class="row g-3">
    <div class="col-12 col-md-4"><div class="box">col-12 col-md-4</div></div>
    <div class="col-12 col-md-4"><div class="box">col-12 col-md-4</div></div>
    <div class="col-12 col-md-4"><div class="box">col-12 col-md-4</div></div>
  </div>

  <div class="row g-3 mt-1">
    <div class="col-8"><div class="box">col-8</div></div>
    <div class="col-4"><div class="box">col-4</div></div>
  </div>

  <div class="row g-3 mt-1">
    <div class="col"><div class="box">col</div></div>
    <div class="col"><div class="box">col</div></div>
    <div class="col"><div class="box">col</div></div>
    <div class="col"><div class="box">col</div></div>
  </div>
</div>`, css: `.box {
  background: #e9e3f5;
  border: 1px solid #7952b3;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
  font-family: monospace;
}` },
        { type: "callout", kind: "tip", md: "`g-3` on a row sets the **gutter** (the gap between columns). `g-0` removes it; `g-5` makes it large. Use `gx-*` and `gy-*` for horizontal or vertical gaps only." },
        { type: "quiz", questions: [
          { q: "How many column units does a Bootstrap row have?", options: ["10", "12", "16", "24"], answer: 1, explain: "12 divides nicely into halves, thirds, quarters and sixths." },
          { q: "What does `col-md-6` mean?", options: ["Always half width", "Half width from 768px and up; full width below", "Half width only on medium screens", "6px wide"], answer: 1, explain: "Breakpoint classes apply from that size upward (mobile-first). Below md, columns stack at full width." },
          { q: "What must columns be placed inside?", options: ["A `.container` directly", "A `.row`", "A `<table>`", "A `.grid`"], answer: 1, explain: "Columns belong in a `.row`, which is usually inside a `.container`." },
          { q: "Which part of Bootstrap must be included for dropdowns and modals to work?", options: ["Only the CSS", "The JavaScript bundle", "jQuery", "Sass"], answer: 1, explain: "Interactive components need `bootstrap.bundle.min.js`. Bootstrap 5 no longer needs jQuery." },
        ] },
        { type: "challenge", title: "Three-feature layout", mode: "web", libs: ["bootstrap"],
          prompt: "Build a features section:\n\n1. A `.container` holding a `.row`\n2. Inside the row, **three** columns that are full width on phones and **one third** from the `md` breakpoint up\n3. Each column contains an `<h3>` and a `<p>`",
          html: "<!-- Bootstrap is loaded. Build your grid here -->\n",
          tests: [
            { name: "Has a `.container` with a `.row`", code: "return !!document.querySelector('.container > .row');" },
            { name: "The row has exactly 3 columns", code: "const r = document.querySelector('.container > .row'); return r && r.children.length === 3;" },
            { name: "Columns use `col-12` (or `col`) + `col-md-4`", code: "const cols = [...document.querySelector('.container > .row').children]; return cols.every(c => c.classList.contains('col-md-4') && (c.classList.contains('col-12') || c.classList.contains('col') || ![...c.classList].some(x => /^col-(sm-)?\\d+$/.test(x) && x !== 'col-12')));" },
            { name: "Each column has an h3 and a p", code: "return [...document.querySelector('.container > .row').children].every(c => c.querySelector('h3') && c.querySelector('p'));" },
            { name: "Layout really is responsive", code: "const cols = [...document.querySelector('.container > .row').children]; const w = cols[0].getBoundingClientRect().width, rw = document.querySelector('.container > .row').getBoundingClientRect().width; return matchMedia('(min-width: 768px)').matches ? w < rw / 2 : w > rw * 0.9;" },
          ],
          hint: "`<div class=\"col-12 col-md-4\">` three times inside `<div class=\"row\">`, inside `<div class=\"container\">`.",
          solution: { html: `<div class="container py-4">
  <div class="row g-4">
    <div class="col-12 col-md-4">
      <h3>⚡ Fast</h3>
      <p>Pages load in a flash.</p>
    </div>
    <div class="col-12 col-md-4">
      <h3>🔒 Secure</h3>
      <p>Your data stays yours.</p>
    </div>
    <div class="col-12 col-md-4">
      <h3>📱 Responsive</h3>
      <p>Looks great on every screen.</p>
    </div>
  </div>
</div>` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "utilities",
      title: "Typography, Colors & Utilities",
      summary: "Style anything with spacing, color, flex and text utility classes.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Utility classes
Besides components, Bootstrap ships hundreds of small **utility classes** that each do one thing. They save you from writing one-off CSS.

### Spacing: \`{property}{side}-{size}\`
- property: \`m\` (margin) or \`p\` (padding)
- side: \`t\` top, \`b\` bottom, \`s\` start (left), \`e\` end (right), \`x\` left+right, \`y\` top+bottom, or nothing for all sides
- size: \`0\` to \`5\` (\`1\` = 0.25rem, \`2\` = 0.5rem, \`3\` = 1rem, \`4\` = 1.5rem, \`5\` = 3rem), or \`auto\`

Examples: \`mt-3\` = margin-top 1rem · \`px-4\` = horizontal padding 1.5rem · \`mx-auto\` = center horizontally.

### Colors
Theme colors: \`primary\`, \`secondary\`, \`success\`, \`danger\`, \`warning\`, \`info\`, \`light\`, \`dark\`. Use them as \`text-success\`, \`bg-danger\`, \`border-primary\`, and \`text-bg-warning\` (background plus a readable text color).

### Flex & display
\`d-flex\`, \`d-none\`, \`d-md-block\`, \`justify-content-between\`, \`align-items-center\`, \`flex-column\`, \`gap-3\`

### Text
\`text-center\`, \`fw-bold\`, \`fs-4\`, \`text-uppercase\`, \`lead\`, \`display-4\`, \`text-muted\`, \`text-truncate\`

### Borders & shadows
\`border\`, \`rounded\`, \`rounded-pill\`, \`shadow\`, \`shadow-lg\`` },
        { type: "playground", mode: "web", libs: ["bootstrap"], title: "Utilities only, no custom CSS",
          explain: `- Each class does **one** job: \`p-3\` adds padding, \`mb-3\` margin below, \`rounded\` corners, \`border\` a border.
- \`d-flex justify-content-between align-items-center\` is flexbox written as classes: the label left, the badge right.
- \`text-bg-primary\` (and success, warning...) sets a background color **and** a readable text color together.
- \`fw-bold\`, \`fs-1\`, \`text-uppercase\` and \`small\` control the text; \`display-6\` is a big headline size.
- \`mx-auto\` centers the card horizontally (with its \`max-width\`), and \`shadow\` adds depth.

**Try this:** change \`shadow\` to \`shadow-lg\` and \`rounded-3\` to \`rounded-pill\`.`,
          height: 400, html: `<div class="container py-4">
  <h1 class="display-6 fw-bold">Utility classes</h1>
  <p class="lead text-muted">Everything here is styled with classes alone.</p>

  <div class="d-flex justify-content-between align-items-center p-3 mb-3 bg-light border rounded">
    <span class="fw-semibold">Notifications</span>
    <span class="badge text-bg-danger rounded-pill">3 new</span>
  </div>

  <div class="d-flex gap-2 flex-wrap mb-3">
    <span class="p-2 text-bg-primary rounded">primary</span>
    <span class="p-2 text-bg-success rounded">success</span>
    <span class="p-2 text-bg-warning rounded">warning</span>
    <span class="p-2 text-bg-danger rounded">danger</span>
    <span class="p-2 text-bg-dark rounded">dark</span>
  </div>

  <div class="p-4 shadow rounded-3 text-center mx-auto" style="max-width: 320px">
    <div class="fs-1">🚀</div>
    <h2 class="h5 text-uppercase">Centered card</h2>
    <p class="mb-0 small text-secondary">p-4 · shadow · rounded-3 · mx-auto</p>
  </div>
</div>` },
        { type: "callout", kind: "info", md: "Responsive utilities follow the same breakpoint pattern as the grid: `d-none d-md-block` hides an element on phones and shows it from md up. `text-center text-lg-start` centers text on small screens only." },
        { type: "quiz", questions: [
          { q: "What does `mb-3` do?", options: ["Margin on all sides", "Margin-bottom of 1rem", "Max-width of 3", "Padding-bottom 3px"], answer: 1, explain: "`m` = margin, `b` = bottom, `3` = 1rem in the spacing scale." },
          { q: "Which classes center a flex child horizontally **and** vertically?", options: ["`text-center`", "`d-flex justify-content-center align-items-center`", "`mx-auto my-auto`", "`center`"], answer: 1, explain: "Same as Flexbox in CSS, expressed as utility classes." },
          { q: "How do you hide something on phones but show it on desktops (lg and up)?", options: ["`d-lg-none`", "`d-none d-lg-block`", "`hidden-sm`", "`visible-lg`"], answer: 1, explain: "Hidden by default (`d-none`), then displayed from lg up (`d-lg-block`)." },
          { q: "What does `px-4` set?", options: ["Left and right padding", "Top and bottom padding", "Pixel width 4", "Padding on all sides"], answer: 0, explain: "`x` means the horizontal axis: left and right." },
        ] },
        { type: "challenge", title: "Hero banner with utilities", mode: "web", libs: ["bootstrap"],
          prompt: "Style the `#hero` section **using only Bootstrap classes** (leave the CSS tab empty):\n\n1. A dark background with readable white text (`bg-dark text-white`, or `text-bg-dark`)\n2. Padding of `p-5` (3rem) and rounded corners\n3. Its content centered with `text-center`\n4. The button is a large primary button: `btn btn-primary btn-lg`",
          html: `<section id="hero">
  <h1>Learn to code</h1>
  <p>Interactive lessons, right in your browser.</p>
  <a href="#" id="cta">Get started</a>
</section>`,
          tests: [
            { name: "Dark background, white text", code: "const s = getComputedStyle(document.querySelector('#hero')); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.color === 'rgb(255, 255, 255)' && parseInt(s.backgroundColor.match(/\\d+/)[0]) < 80;" },
            { name: "3rem (48px) padding", code: "const s = getComputedStyle(document.querySelector('#hero')); return s.paddingTop === '48px' && s.paddingLeft === '48px';" },
            { name: "Rounded corners", code: "return parseFloat(getComputedStyle(document.querySelector('#hero')).borderTopLeftRadius) > 0;" },
            { name: "Text centered", code: "return getComputedStyle(document.querySelector('#hero')).textAlign === 'center';" },
            { name: "Large primary button", code: "const c = document.querySelector('#cta').classList; return c.contains('btn') && c.contains('btn-primary') && c.contains('btn-lg');" },
          ],
          hint: "`<section id=\"hero\" class=\"text-bg-dark p-5 rounded-3 text-center\">` and `<a class=\"btn btn-primary btn-lg\">`.",
          solution: { html: `<section id="hero" class="text-bg-dark p-5 rounded-3 text-center">
  <h1>Learn to code</h1>
  <p class="lead">Interactive lessons, right in your browser.</p>
  <a href="#" id="cta" class="btn btn-primary btn-lg">Get started</a>
</section>` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "components",
      title: "Components: Buttons, Cards, Alerts & More",
      summary: "Assemble UIs from Bootstrap's ready-made components.",
      minutes: 15,
      blocks: [
        { type: "text", md: `
## Ready-made building blocks
Components are groups of classes designed to work together. You compose them like LEGO.

- **Buttons:** \`btn\` + a variant (\`btn-primary\`, \`btn-outline-danger\`, \`btn-link\`) + an optional size (\`btn-sm\`, \`btn-lg\`)
- **Cards:** \`card\` → \`card-img-top\`, \`card-body\` → \`card-title\`, \`card-text\`
- **Alerts:** \`alert alert-success\` for feedback messages
- **Badges:** \`badge text-bg-info\` for small labels and counters
- **List groups:** \`list-group\` + \`list-group-item\`
- **Progress bars, spinners, placeholders…** the [docs](https://getbootstrap.com/docs/5.3/components/) list them all` },
        { type: "playground", mode: "web", libs: ["bootstrap"], title: "Component gallery",
          explain: `- Buttons are \`btn\` + a variant: \`btn-primary\`, \`btn-outline-secondary\`, \`btn-sm\` for small, and \`disabled\` to turn one off.
- \`alert alert-success\` is a colored message box; \`role="alert"\` tells screen readers to announce it.
- A card is \`card\` > \`card-img-top\` + \`card-body\` > \`card-title\`, \`card-text\` and a button. \`h-100\` makes both columns the same height.
- \`list-group\` with \`list-group-item\` builds a styled list, and \`active\` highlights one item.
- \`progress\` + \`progress-bar\` show 65% through the inline \`width\`, and \`spinner-border\` is a loading spinner whose hidden text is for screen readers.

**Try this:** change \`alert-success\` to \`alert-warning\` and \`bg-success\` to \`bg-danger\`.`,
          height: 460, html: `<div class="container py-3">
  <div class="d-flex flex-wrap gap-2 mb-3">
    <button class="btn btn-primary">Primary</button>
    <button class="btn btn-outline-secondary">Outline</button>
    <button class="btn btn-success btn-sm">Small</button>
    <button class="btn btn-danger" disabled>Disabled</button>
  </div>

  <div class="alert alert-success" role="alert">✅ Your profile was saved.</div>

  <div class="row g-3">
    <div class="col-sm-6">
      <div class="card h-100">
        <img src="https://picsum.photos/id/1025/400/200" class="card-img-top" alt="A pug wrapped in a blanket">
        <div class="card-body">
          <h5 class="card-title">Dog walking <span class="badge text-bg-warning">New</span></h5>
          <p class="card-text">Daily walks for happy, tired pups.</p>
          <a href="#" class="btn btn-primary">Book now</a>
        </div>
      </div>
    </div>
    <div class="col-sm-6">
      <ul class="list-group mb-3">
        <li class="list-group-item d-flex justify-content-between">Inbox <span class="badge text-bg-primary rounded-pill">14</span></li>
        <li class="list-group-item active">Starred</li>
        <li class="list-group-item">Archive</li>
      </ul>
      <div class="progress mb-3" role="progressbar" aria-label="Course progress" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-bar bg-success" style="width: 65%">65%</div>
      </div>
      <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading…</span></div>
    </div>
  </div>
</div>` },
        { type: "callout", kind: "tip", md: "Notice the accessibility details Bootstrap expects: `role=\"alert\"`, `alt` text, `aria-*` on progress bars and `visually-hidden` text for spinners. Bootstrap gives you the styles, but the semantics are still your job." },
        { type: "quiz", questions: [
          { q: "Which classes make a small, outlined red button?", options: ["`btn btn-danger-outline small`", "`btn btn-outline-danger btn-sm`", "`button red outline sm`", "`btn-sm btn-red`"], answer: 1, explain: "The pattern is `btn` + `btn-outline-{color}` + an optional size class." },
          { q: "In a card, where does the main content go?", options: ["`.card-content`", "`.card-body`", "`.card-main`", "Directly inside `.card` only"], answer: 1, explain: "`.card-body` adds padding and holds `.card-title` and `.card-text`." },
          { q: "What does `h-100` on cards in a row achieve?", options: ["100px tall", "Cards fill the column height, so all cards in a row are equally tall", "Hides the card", "Sets a heading level"], answer: 1, explain: "`h-100` = height: 100%, which equalizes card heights within a row." },
        ] },
        { type: "challenge", title: "Product card", mode: "web", libs: ["bootstrap"],
          prompt: "Build a product card using Bootstrap components:\n\n1. A `.card` with a `.card-body`\n2. Inside the body: a `.card-title`, a `.card-text`, and a `.badge` showing a price\n3. Two buttons: a `btn-primary` and an outline button (`btn-outline-*`)\n4. Give the card a max width of 300px with `style=\"max-width: 300px\"`",
          html: "<!-- your card here -->\n",
          tests: [
            { name: "`.card` with `.card-body`", code: "return !!document.querySelector('.card > .card-body, .card .card-body');" },
            { name: "Title and text inside the body", code: "const b = document.querySelector('.card-body'); return b && b.querySelector('.card-title') && b.querySelector('.card-text');" },
            { name: "Price badge", code: "const b = document.querySelector('.card .badge'); return b && /\\d/.test(b.textContent);" },
            { name: "Primary + outline buttons", code: "return !!document.querySelector('.card .btn.btn-primary') && [...document.querySelectorAll('.card .btn')].some(b => [...b.classList].some(c => c.startsWith('btn-outline-')));" },
            { name: "Card is at most 300px wide", code: "const w = document.querySelector('.card').getBoundingClientRect().width; return w > 100 && w <= 301;" },
          ],
          hint: "Copy the card from the gallery above, then add `<span class=\"badge text-bg-success\">$19</span>` and `<button class=\"btn btn-outline-secondary\">`.",
          solution: { html: `<div class="card shadow-sm" style="max-width: 300px">
  <img src="https://picsum.photos/id/26/300/160" class="card-img-top" alt="Camera, glasses and a phone on a table">
  <div class="card-body">
    <h5 class="card-title">Travel kit <span class="badge text-bg-success">$49</span></h5>
    <p class="card-text">Everything you need for your next adventure.</p>
    <button class="btn btn-primary">Add to cart</button>
    <button class="btn btn-outline-secondary">Details</button>
  </div>
</div>` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "interactive",
      title: "Navbars, Forms & Interactive Components",
      summary: "Responsive navigation, styled forms, and JavaScript-powered modals, dropdowns and collapses.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Interactivity without writing JavaScript
Bootstrap's JS bundle activates components through **data attributes**:

- \`data-bs-toggle="modal"\` + \`data-bs-target="#id"\` opens a modal
- \`data-bs-toggle="collapse"\` shows or hides content (used by the mobile navbar "hamburger")
- \`data-bs-toggle="dropdown"\` opens a dropdown menu
- \`data-bs-dismiss="alert"\` / \`"modal"\` closes things

## The responsive navbar
\`navbar-expand-lg\` means: show the full menu from \`lg\` up; below that, collapse it behind a toggle button. Shrink the preview to see it collapse, or expand it to see the full menu.` },
        { type: "playground", mode: "web", libs: ["bootstrap"], title: "Navbar, modal & dropdown",
          explain: `- \`data-bs-toggle="collapse"\` on the ☰ button opens and closes the menu with id \`nav\` on narrow screens; \`navbar-expand-lg\` shows the full menu from the \`lg\` size up.
- \`data-bs-toggle="dropdown"\` turns "Categories" into a dropdown menu, with no JavaScript written by you.
- \`data-bs-toggle="modal"\` + \`data-bs-target="#login"\` opens the element with id \`login\` as a popup.
- Inside the modal, \`data-bs-dismiss="modal"\` on Cancel and ✕ closes it.
- The form uses \`form-label\`, \`form-control\` and \`form-check\` so the fields are styled consistently.

**Try this:** make the preview narrow so the ☰ button appears, then click it.`,
          height: 440, html: `<nav class="navbar navbar-expand-lg bg-body-tertiary">
  <div class="container-fluid">
    <a class="navbar-brand" href="#">🛍 Shop</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav"
            aria-controls="nav" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="nav">
      <ul class="navbar-nav me-auto">
        <li class="nav-item"><a class="nav-link active" aria-current="page" href="#">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Deals</a></li>
        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">Categories</a>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" href="#">Books</a></li>
            <li><a class="dropdown-item" href="#">Games</a></li>
          </ul>
        </li>
      </ul>
      <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#login">Log in</button>
    </div>
  </div>
</nav>

<div class="modal fade" id="login" tabindex="-1" aria-labelledby="loginTitle" aria-hidden="true">
  <div class="modal-dialog">
    <form class="modal-content">
      <div class="modal-header">
        <h1 class="modal-title fs-5" id="loginTitle">Welcome back</h1>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        <div class="mb-3">
          <label for="email" class="form-label">Email</label>
          <input type="email" class="form-control" id="email" placeholder="you@example.com">
        </div>
        <div class="mb-3">
          <label for="pw" class="form-label">Password</label>
          <input type="password" class="form-control" id="pw">
        </div>
        <div class="form-check">
          <input class="form-check-input" type="checkbox" id="remember">
          <label class="form-check-label" for="remember">Remember me</label>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
        <button type="submit" class="btn btn-primary">Log in</button>
      </div>
    </form>
  </div>
</div>

<div class="container py-4"><p>Click <b>Log in</b> to open the modal.</p></div>` },
        { type: "text", md: `
## Form classes
- \`form-label\` on labels and \`form-control\` on inputs/textarea
- \`form-select\` on \`<select>\`
- \`form-check\` + \`form-check-input\` + \`form-check-label\` for checkboxes and radios
- \`is-valid\` / \`is-invalid\` + \`invalid-feedback\` for validation messages
- \`input-group\` to attach text or buttons to an input

## Controlling components from JavaScript
Everything you can do with data attributes is also available in code:` },
        { type: "code", lang: "js", run: null, code: `
const modal = new bootstrap.Modal("#login");
modal.show();

document.querySelector("#login").addEventListener("hidden.bs.modal", () => {
  console.log("modal closed");
});` },
        { type: "quiz", questions: [
          { q: "Which attributes make a button open a modal with `id=\"help\"`?", options: ["`onclick=\"open('#help')\"`", "`data-bs-toggle=\"modal\" data-bs-target=\"#help\"`", "`href=\"#help\"` only", "`data-modal=\"help\"`"], answer: 1, explain: "Bootstrap's JS listens for `data-bs-toggle` and finds the target by selector." },
          { q: "What does `navbar-expand-lg` do?", options: ["Makes the navbar large", "Shows the full menu from lg up and collapses it on smaller screens", "Expands all dropdowns", "Adds padding"], answer: 1, explain: "Below the breakpoint, links hide behind the toggler (hamburger) button." },
          { q: "Which class styles a text input?", options: ["`input`", "`form-input`", "`form-control`", "`text-field`"], answer: 2, explain: "`form-control` gives inputs and textareas Bootstrap's look." },
          { q: "How do you show a red error state on an input?", options: ["`text-danger`", "`is-invalid` with an `invalid-feedback` sibling", "`error`", "`border-red`"], answer: 1, explain: "`is-invalid` colors the input; `.invalid-feedback` text appears below it." },
        ] },
        { type: "challenge", title: "Working modal", mode: "web", libs: ["bootstrap"],
          prompt: "Create a newsletter modal **without writing any JavaScript**:\n\n1. A button with `id=\"open\"` that opens the modal\n2. A `.modal` with `id=\"newsletter\"` containing `.modal-dialog` → `.modal-content`\n3. Inside: a `.modal-body` with an email `<input>` styled with `form-control`\n4. A close button with `data-bs-dismiss=\"modal\"`",
          html: "<!-- button + modal here -->\n",
          tests: [
            { name: "Modal markup is correct", code: "return !!document.querySelector('#newsletter.modal .modal-dialog .modal-content .modal-body');" },
            { name: "Email input with form-control", code: "return !!document.querySelector('#newsletter input[type=email].form-control');" },
            { name: "Clicking #open shows the modal", code: "document.querySelector('#open').click(); await sleep(600); return document.querySelector('#newsletter').classList.contains('show');" },
            { name: "The dismiss button closes it", code: "document.querySelector('#newsletter [data-bs-dismiss=modal]').click(); await sleep(600); return !document.querySelector('#newsletter').classList.contains('show');" },
          ],
          hint: "Button: `<button id=\"open\" class=\"btn btn-primary\" data-bs-toggle=\"modal\" data-bs-target=\"#newsletter\">`. Copy the modal structure from the example above.",
          solution: { html: `<button id="open" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#newsletter">Subscribe</button>

<div class="modal fade" id="newsletter" tabindex="-1" aria-labelledby="nlTitle" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h1 class="modal-title fs-5" id="nlTitle">Join the newsletter</h1>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        <label for="nlEmail" class="form-label">Email</label>
        <input type="email" class="form-control" id="nlEmail" placeholder="you@example.com">
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary">Subscribe</button>
      </div>
    </div>
  </div>
</div>` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "customizing",
      title: "Color Modes, Customizing & a Landing Page",
      summary: "Dark mode with data-bs-theme, theming with CSS variables and Sass, and putting it all together.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Built-in dark mode
Bootstrap 5.3 supports **color modes**. Set \`data-bs-theme="dark"\` on \`<html>\` (whole page) or on any element (just that part), and components switch to their dark styles automatically.

## Customizing the look
1. **CSS variables** (quick): Bootstrap exposes \`--bs-*\` variables. Components also have local variables, e.g. \`.btn-primary { --bs-btn-bg: #e83e8c; }\`
2. **Sass** (full control): install with npm, override variables like \`$primary\` and \`$border-radius\` *before* importing Bootstrap, and compile. The whole theme changes, utilities included.` },
        { type: "code", lang: "css", title: "custom.scss (with a build step)", code: `
$primary: #e83e8c;
$border-radius: 1rem;
$font-family-base: "Inter", sans-serif;

@import "bootstrap/scss/bootstrap";` },
        { type: "playground", mode: "web", libs: ["bootstrap"], title: "Landing page with a dark mode toggle",
          explain: `- The JavaScript sets \`data-bs-theme="dark"\` (or \`"light"\`) on \`<html>\`. Bootstrap 5.3 restyles every component from that one attribute.
- Theme-aware classes like \`text-body-secondary\` adapt to the theme automatically, which is why the page looks right in both modes.
- The CSS changes only the primary button by overriding its **component variables** (\`--bs-btn-bg\`, \`--bs-btn-hover-bg\`...), instead of fighting Bootstrap's own rules.
- \`display-5\`, \`lead\`, \`badge\` and \`btn-lg\` give the hero section its landing-page look.

**Try this:** change \`--bs-btn-bg\` to \`#d63384\` (pink), then toggle dark mode.`,
          height: 480, html: `<nav class="navbar border-bottom px-3">
  <span class="navbar-brand fw-bold">🌙 Nightly</span>
  <button id="theme" class="btn btn-outline-secondary btn-sm">Toggle dark mode</button>
</nav>

<header class="container text-center py-5">
  <span class="badge text-bg-primary mb-3">v2.0 is here</span>
  <h1 class="display-5 fw-bold">Plan your nights, sleep better</h1>
  <p class="lead text-body-secondary mx-auto" style="max-width: 520px">Track your sleep, set smart alarms and wake up refreshed.</p>
  <div class="d-flex gap-2 justify-content-center">
    <a class="btn btn-primary btn-lg" href="#">Start free</a>
    <a class="btn btn-outline-secondary btn-lg" href="#">Learn more</a>
  </div>
</header>

<section class="container pb-5">
  <div class="row g-3">
    <div class="col-md-4"><div class="card h-100 p-3"><h5>😴 Sleep score</h5><p class="mb-0 text-body-secondary">One number for last night.</p></div></div>
    <div class="col-md-4"><div class="card h-100 p-3"><h5>⏰ Smart alarm</h5><p class="mb-0 text-body-secondary">Wakes you in light sleep.</p></div></div>
    <div class="col-md-4"><div class="card h-100 p-3"><h5>📈 Trends</h5><p class="mb-0 text-body-secondary">See weekly patterns.</p></div></div>
  </div>
</section>`, css: `/* Re-theme just the primary button with component variables */
.btn-primary {
  --bs-btn-bg: #6f42c1;
  --bs-btn-border-color: #6f42c1;
  --bs-btn-hover-bg: #59339d;
  --bs-btn-hover-border-color: #59339d;
}`, js: `const html = document.documentElement;
document.querySelector("#theme").addEventListener("click", () => {
  const next = html.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-bs-theme", next);
  console.log("theme:", next);
});` },
        { type: "callout", kind: "warn", md: "**Bootstrap sites can all look alike.** If you use it for a product, customize at least the colors, font and border radius so it feels like *your* brand." },
        { type: "quiz", questions: [
          { q: "How do you switch a whole Bootstrap page to dark mode?", options: ["Add class `dark` to body", "Set `data-bs-theme=\"dark\"` on `<html>`", "Load bootstrap-dark.css", "Use `bg-dark` on every element"], answer: 1, explain: "Color modes are driven by the `data-bs-theme` attribute and can also be scoped to any element." },
          { q: "What's the most complete way to change Bootstrap's primary color everywhere, utilities included?", options: ["Edit bootstrap.min.css", "Override the Sass `$primary` variable and compile", "Add `!important` rules", "You can't"], answer: 1, explain: "Sass variables feed every component and utility. Never edit the vendor file directly." },
          { q: "Which text class adapts to light and dark mode automatically?", options: ["`text-black-50`", "`text-body-secondary`", "`text-dark`", "`text-white`"], answer: 1, explain: "`text-body-*` and `bg-body-*` classes follow the current color mode." },
        ] },
        { type: "challenge", title: "Dark mode toggle", mode: "web", libs: ["bootstrap"],
          prompt: "Make `#toggle` switch the page between light and dark mode:\n\n1. Clicking it sets `data-bs-theme=\"dark\"` on the `<html>` element\n2. Clicking again sets it back to `\"light\"`\n3. Update the button's text to say `Light mode` when the page is dark, and `Dark mode` when it's light",
          html: `<div class="container py-4">
  <button id="toggle" class="btn btn-outline-primary">Dark mode</button>
  <div class="card mt-3 p-3">
    <h5>Settings</h5>
    <p class="text-body-secondary mb-0">This card changes with the color mode.</p>
  </div>
</div>`,
          js: "// your code here\n",
          tests: [
            { name: "One click → dark", code: "document.querySelector('#toggle').click(); await sleep(30); return document.documentElement.getAttribute('data-bs-theme') === 'dark';" },
            { name: "Page background actually turns dark", code: "const c = getComputedStyle(document.body).backgroundColor.match(/\\d+/g).map(Number); return c[0] < 80 && c[1] < 80 && c[2] < 80;" },
            { name: "Button says \"Light mode\" while dark", code: "return document.querySelector('#toggle').textContent.trim() === 'Light mode';" },
            { name: "Second click → light, text back to \"Dark mode\"", code: "document.querySelector('#toggle').click(); await sleep(30); return document.documentElement.getAttribute('data-bs-theme') === 'light' && document.querySelector('#toggle').textContent.trim() === 'Dark mode';" },
          ],
          hint: "Read the current value with `document.documentElement.getAttribute(\"data-bs-theme\")` and set the new one with `setAttribute`.",
          solution: { js: `const html = document.documentElement;
const btn = document.querySelector("#toggle");

btn.addEventListener("click", () => {
  const dark = html.getAttribute("data-bs-theme") !== "dark";
  html.setAttribute("data-bs-theme", dark ? "dark" : "light");
  btn.textContent = dark ? "Light mode" : "Dark mode";
});` } },
      ],
    },
  ],
});
