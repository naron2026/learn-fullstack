addCourse({
  id: "html",
  title: "HTML Fundamentals",
  short: "HTML",
  icon: "&lt;/&gt;",
  color: "#e34c26",
  level: "Beginner",
  description: "The skeleton of every website. Learn tags, structure, links, images, semantic layout and forms.",
  intro: "HTML (HyperText Markup Language) describes the **structure and meaning** of content on a web page. Browsers read HTML and turn it into what you see. By the end of this course you'll be able to build a complete, accessible page from scratch.",
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: "first-page",
      title: "Your First Web Page",
      summary: "What HTML is, how tags work, and the skeleton every page needs.",
      minutes: 10,
      blocks: [
        { type: "text", md: `
## What is HTML?
Every website you've ever visited is built on **HTML**. It's not a programming language, it's a *markup* language: you wrap content in **tags** to tell the browser what each piece *is*.

A tag looks like this: \`<p>\`. Most tags come in pairs, an **opening tag** and a **closing tag** with a slash:

- \`<p>Hello</p>\` is a paragraph
- \`<h1>Welcome</h1>\` is a top-level heading
- \`<strong>Important</strong>\` is strongly emphasised text

The whole thing (opening tag + content + closing tag) is called an **element**.` },
        { type: "code", lang: "html", title: "anatomy of an element", code: `
<p class="intro">Hello, world!</p>
<!-- ↑ tag   ↑ attribute    ↑ content   ↑ closing tag -->` },
        { type: "text", md: `
## The page skeleton
Every HTML document follows the same basic structure:

- \`<!DOCTYPE html>\` tells the browser "this is modern HTML5"
- \`<html>\` is the root that wraps everything
- \`<head>\` holds info *about* the page (title, character set, styles). Not visible on the page itself.
- \`<body>\` holds everything that's *visible*` },
        { type: "code", lang: "html", title: "index.html", code: `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My First Page</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
    <p>This is my very first web page.</p>
  </body>
</html>` },
        { type: "callout", kind: "tip", md: "Some elements have no content and no closing tag, like `<meta>`, `<img>`, `<br>` and `<input>`. These are called **void elements**." },
        { type: "text", md: `
## Try it!
The editor below is live: change the text and watch the preview update. Try adding a second paragraph, or changing \`h1\` to \`h2\`.` },
        { type: "playground", mode: "web", title: "Live HTML",
          explain: `- \`<h1>\` is the page's main heading; the browser shows it big and bold by default.
- Each \`<p>\` is a paragraph. Browsers put space between paragraphs automatically.
- \`<strong>\` marks words as important, so they show in bold.
- \`<!-- ... -->\` is a comment: it's for people reading the code and never appears on the page.

**Try this:** change \`<h1>\` to \`<h3>\` (both the opening and closing tag) and watch the heading shrink.`,
          html: `<h1>Hello, world!</h1>
<p>This is my very first web page.</p>
<p>I'm learning <strong>HTML</strong> today. 🎉</p>
<!-- Comments like this are invisible on the page -->` },
        { type: "widget", name: "domTree", title: "See how the browser reads your HTML" },
        { type: "text", md: `The browser turns your HTML into a tree of objects called the **DOM** (Document Object Model). Elements inside other elements become *children*. You'll use the DOM a lot in JavaScript later.` },
        { type: "quiz", questions: [
          { q: "Which part of an HTML document contains the content visible on the page?", options: ["`<head>`", "`<body>`", "`<html>`", "`<meta>`"], answer: 1, explain: "`<body>` holds everything the user sees. `<head>` holds metadata like the title." },
          { q: "What does `<!DOCTYPE html>` do?", options: ["Creates a heading", "Links a stylesheet", "Tells the browser to use modern HTML5 standards mode", "Makes the page responsive"], answer: 2, explain: "It's a declaration, not a tag, that puts the browser into standards mode." },
          { q: "Which of these is a void (self-closing) element?", options: ["`<p>`", "`<div>`", "`<img>`", "`<h1>`"], answer: 2, explain: "`<img>` has no content and no closing tag." },
          { q: "Type the closing tag for a paragraph:", type: "fill", answers: ["</p>"], explain: "Closing tags have a forward slash before the tag name." },
        ] },
        { type: "challenge", title: "Introduce yourself", mode: "web",
          prompt: "Create a mini profile page:\n\n1. An `<h1>` containing your name\n2. At least **two** `<p>` paragraphs about you\n3. Use `<strong>` somewhere to emphasise a word",
          html: "<!-- Write your HTML here -->\n",
          tests: [
            { name: "Has an `<h1>` with some text", code: "const h = document.querySelector('h1'); return h && h.textContent.trim().length > 0;" },
            { name: "Has at least two `<p>` elements", code: "return document.querySelectorAll('p').length >= 2;" },
            { name: "Uses `<strong>`", code: "const s = document.querySelector('strong'); return s && s.textContent.trim().length > 0;" },
          ],
          hint: "Each element needs an opening and closing tag: `<p>...</p>`. You can put `<strong>` *inside* a paragraph.",
          solution: { html: "<h1>Ada Lovelace</h1>\n<p>I'm learning to <strong>code</strong> websites.</p>\n<p>My favourite food is pizza.</p>" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "text",
      title: "Text, Headings & Lists",
      summary: "Structure content with headings, paragraphs, emphasis and lists.",
      minutes: 12,
      blocks: [
        { type: "text", md: `
## Headings create an outline
HTML has six heading levels, \`<h1>\` to \`<h6>\`. Think of them like a table of contents:

- Use **one** \`<h1>\` per page for the main title
- Use \`<h2>\` for sections, \`<h3>\` for sub-sections, and so on
- **Don't skip levels** just to get a smaller font. Use CSS for size.

Screen readers and search engines use headings to understand your page, so the order matters.` },
        { type: "playground", mode: "web", title: "Headings & text",
          explain: `- The headings form an outline: \`<h1>\` is the page title, \`<h2>\` a section, \`<h3>\` a sub-section inside it.
- \`<em>\` adds emphasis (italic) and \`<strong>\` marks importance (bold). They describe meaning, not just looks.
- \`<br>\` forces a line break **inside** the same paragraph, and \`<hr>\` draws a dividing line between topics.
- \`<mark>\` highlights text, and \`<small>\` is for side notes like dates or fine print.

**Try this:** add a second \`<h3>\` under Breakfast (for example "Fried eggs") with its own paragraph.`,
          html: `<h1>Cooking Basics</h1>
<p>Learn to cook <em>simple</em> meals that are <strong>actually tasty</strong>.</p>

<h2>Breakfast</h2>
<p>Start with eggs. They're cheap and quick.<br>
Scrambled, fried or boiled.</p>

<h3>Perfect scrambled eggs</h3>
<p>Low heat is the <mark>secret</mark>.</p>

<hr>
<p><small>Last updated: today</small></p>` },
        { type: "text", md: `
## Inline text elements
| Element | Meaning |
| --- | --- |
| \`<strong>\` | Strong importance (bold by default) |
| \`<em>\` | Emphasis (italic by default) |
| \`<mark>\` | Highlighted text |
| \`<code>\` | A piece of code |
| \`<br>\` | Line break |
| \`<hr>\` | Thematic break (horizontal line) |

## Lists
There are two main types of list:

- \`<ul>\` is an **unordered** (bulleted) list. Order doesn't matter.
- \`<ol>\` is an **ordered** (numbered) list. Order matters, like steps in a recipe.

Each item goes inside an \`<li>\` (list item). Lists can be **nested** by putting a list inside an \`<li>\`.` },
        { type: "playground", mode: "web", title: "Lists",
          explain: `- \`<ul>\` is an **unordered** list (bullets): the order of items doesn't matter.
- \`<ol>\` is an **ordered** list (numbers): use it for steps that must happen in sequence.
- Every item is an \`<li>\`, and only \`<li>\` can sit directly inside a list.
- The nested list under "Fruit" is a whole \`<ul>\` placed **inside** an \`<li>\`, which indents it one level.

**Try this:** add \`start="5"\` to the \`<ol>\` tag and see where the numbering begins.`,
          html: `<h2>Shopping list</h2>
<ul>
  <li>Eggs</li>
  <li>Bread</li>
  <li>Fruit
    <ul>
      <li>Apples</li>
      <li>Bananas</li>
    </ul>
  </li>
</ul>

<h2>Recipe steps</h2>
<ol>
  <li>Crack the eggs into a bowl</li>
  <li>Whisk with a pinch of salt</li>
  <li>Cook on low heat, stirring gently</li>
</ol>` },
        { type: "callout", kind: "warn", md: "Only `<li>` elements may be direct children of `<ul>` or `<ol>`. Putting a `<p>` directly inside `<ul>` is invalid HTML." },
        { type: "quiz", questions: [
          { q: "How many `<h1>` elements should a typical page have?", options: ["As many as you like", "Exactly one", "None, use `<h2>`", "One per paragraph"], answer: 1, explain: "One `<h1>` describes the page's main topic. Use `<h2>`-`<h6>` for sections." },
          { q: "You're writing step-by-step installation instructions. Which list should you use?", options: ["`<ul>`", "`<ol>`", "`<li>`", "`<dl>`"], answer: 1, explain: "The order of steps matters, so use an ordered list." },
          { q: "What's wrong with this code?", code: "<ul>\n  <p>Milk</p>\n  <p>Eggs</p>\n</ul>", lang: "html", options: ["Nothing", "Items must be wrapped in `<li>`", "`<ul>` needs a `type` attribute", "Should use `<ol>`"], answer: 1, explain: "List items must be `<li>` elements." },
        ] },
        { type: "challenge", title: "Build a recipe card", mode: "web",
          prompt: "Make a recipe with:\n\n1. An `<h1>` recipe name\n2. An `<h2>` \"Ingredients\" followed by a `<ul>` with at least **3** items\n3. An `<h2>` \"Steps\" followed by an `<ol>` with at least **3** steps",
          html: "<h1>My Recipe</h1>\n\n",
          tests: [
            { name: "Has an `<h1>`", code: "return !!document.querySelector('h1');" },
            { name: "Has at least two `<h2>` headings", code: "return document.querySelectorAll('h2').length >= 2;" },
            { name: "A `<ul>` with 3+ `<li>` items", code: "return [...document.querySelectorAll('ul')].some(u => u.querySelectorAll(':scope > li').length >= 3);" },
            { name: "An `<ol>` with 3+ `<li>` steps", code: "return [...document.querySelectorAll('ol')].some(u => u.querySelectorAll(':scope > li').length >= 3);" },
          ],
          hint: "Structure: `<h2>Ingredients</h2>` then `<ul><li>…</li><li>…</li><li>…</li></ul>`. Do the same with `<ol>` for steps.",
          solution: { html: "<h1>Pancakes</h1>\n<h2>Ingredients</h2>\n<ul>\n  <li>1 cup flour</li>\n  <li>1 egg</li>\n  <li>1 cup milk</li>\n</ul>\n<h2>Steps</h2>\n<ol>\n  <li>Mix everything</li>\n  <li>Heat a pan</li>\n  <li>Cook until golden</li>\n</ol>" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "links-images",
      title: "Links & Images",
      summary: "Connect pages with anchors and add images with proper alt text.",
      minutes: 12,
      blocks: [
        { type: "text", md: `
## Links: the "hyper" in hypertext
The anchor element \`<a>\` creates links. Its \`href\` **attribute** says where the link goes.

- **Absolute URL**: \`https://example.com/about\` goes to another site
- **Relative URL**: \`about.html\` or \`/blog/post-1\` points to a page on your own site
- **Fragment**: \`#contact\` jumps to the element with \`id="contact"\` on the same page
- **Email / phone**: \`mailto:hi@example.com\`, \`tel:+15551234\`

Add \`target="_blank"\` to open in a new tab (pair it with \`rel="noopener"\` for security).` },
        { type: "code", lang: "html", code: `
<a href="https://developer.mozilla.org">MDN Web Docs</a>
<a href="/about">About us</a>
<a href="#pricing">Jump to pricing</a>
<a href="mailto:hello@example.com">Email us</a>
<a href="https://github.com" target="_blank" rel="noopener">GitHub (new tab)</a>` },
        { type: "text", md: `
## Images
The \`<img>\` element is a void element with two essential attributes:

- \`src\` is the path or URL of the image file
- \`alt\` is a text description, read aloud by screen readers and shown if the image fails to load

Write alt text that describes the **purpose** of the image. If an image is purely decorative, use an empty \`alt=""\` so screen readers skip it.` },
        { type: "playground", mode: "web", title: "Links & images",
          explain: `- \`<img>\` needs \`src\` (where the image is) and \`alt\` (a description read by screen readers and shown if the image fails).
- \`width="400"\` sets the display width in pixels; the height scales to keep the shape.
- \`target="_blank"\` opens the link in a new tab, and \`rel="noopener"\` keeps that new tab from controlling this page.
- \`<figure>\` groups an image with its \`<figcaption>\`, a visible caption.
- \`href="#top"\` links to a spot on the same page instead of another site.

**Try this:** break the \`src\` URL on purpose: the \`alt\` text appears instead of the image.`,
          html: `<h2>My favourite place</h2>
<img src="https://picsum.photos/id/1018/400/220"
     alt="Mountain valley with a river at sunrise"
     width="400">

<p>Photo from <a href="https://picsum.photos" target="_blank" rel="noopener">Lorem Picsum</a>.</p>

<figure>
  <img src="https://picsum.photos/id/237/300/200" alt="Black puppy looking up at the camera" width="300">
  <figcaption>Figure 1: A very good dog.</figcaption>
</figure>

<p><a href="#top">Back to top ↑</a></p>` },
        { type: "callout", kind: "tip", md: "Wrap an image in `<figure>` with a `<figcaption>` when the image needs a visible caption. You can also make an image clickable by putting it *inside* an `<a>`." },
        { type: "quiz", questions: [
          { q: "Which attribute tells a link where to go?", options: ["`src`", "`link`", "`href`", "`to`"], answer: 2, explain: "`href` stands for *hypertext reference*." },
          { q: "What's the best `alt` text for a company logo that links to the homepage?", options: ["`alt=\"logo.png\"`", "`alt=\"image\"`", "`alt=\"Acme Inc. home\"`", "No alt needed"], answer: 2, explain: "Describe its purpose: it identifies the company and goes home." },
          { q: "How do you link to an element with `id=\"faq\"` on the same page?", options: ["`href=\"faq\"`", "`href=\"#faq\"`", "`href=\".faq\"`", "`href=\"/faq\"`"], answer: 1, explain: "A `#` fragment jumps to the matching id." },
          { q: "Which attribute holds an image's URL?", type: "fill", answers: ["src"], explain: "`src` = source." },
        ] },
        { type: "challenge", title: "Link card", mode: "web",
          prompt: "Build a small \"Resources\" section:\n\n1. An `<img>` with a **non-empty** `alt` attribute (use `https://picsum.photos/200` as the src)\n2. At least **two** links (`<a>`) with an `href`\n3. One of the links must open in a new tab with `target=\"_blank\"`",
          html: "<h2>Resources</h2>\n",
          tests: [
            { name: "Has an image with non-empty alt text", code: "const i = document.querySelector('img'); return i && i.getAttribute('alt') && i.getAttribute('alt').trim().length > 2;" },
            { name: "Has at least two links with href", code: "return [...document.querySelectorAll('a[href]')].filter(a => a.getAttribute('href').trim()).length >= 2;" },
            { name: "A link opens in a new tab", code: "return !!document.querySelector('a[target=\"_blank\"]');" },
          ],
          hint: "`<a href=\"https://...\" target=\"_blank\" rel=\"noopener\">Text</a>`",
          solution: { html: "<h2>Resources</h2>\n<img src=\"https://picsum.photos/200\" alt=\"Random landscape photo\">\n<p><a href=\"https://developer.mozilla.org\" target=\"_blank\" rel=\"noopener\">MDN Docs</a></p>\n<p><a href=\"#top\">Back to top</a></p>" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "semantic",
      title: "Semantic HTML & Accessibility",
      summary: "Use meaningful layout elements so browsers, search engines and screen readers understand your page.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Divs vs. semantic elements
You *could* build a whole page out of \`<div>\`s, but \`<div>\` means nothing. **Semantic** elements describe their role:

| Element | Use for |
| --- | --- |
| \`<header>\` | Intro content: logo, site title, nav |
| \`<nav>\` | A block of navigation links |
| \`<main>\` | The main content (one per page) |
| \`<article>\` | Self-contained content (blog post, card) |
| \`<section>\` | A themed group of content, usually with a heading |
| \`<aside>\` | Related side content (sidebar, callout) |
| \`<footer>\` | Footer: copyright, contact, links |

Semantic HTML gives you **better accessibility**, **better SEO**, and **more readable code**, all for free.` },
        { type: "code", lang: "html", title: "❌ div soup vs ✅ semantic", code: `
<!-- ❌ Hard to understand -->
<div class="top"><div class="links">...</div></div>
<div class="content">...</div>

<!-- ✅ Self-describing -->
<header><nav>...</nav></header>
<main>...</main>
<footer>...</footer>` },
        { type: "playground", mode: "web", title: "A semantic page layout",
          explain: `- \`<header>\` holds the site title and the \`<nav>\` menu that appear at the top.
- \`<main>\` wraps the page's unique content; there's only one per page.
- \`<article>\` is a self-contained piece (a blog post), and \`<aside>\` is related side content (popular posts).
- \`<footer>\` holds closing info like the copyright line.
- The CSS gives each element a colored dashed border, so you can **see** the structure. \`&copy;\` is how you write ©.

**Try this:** swap \`<aside>\` for a plain \`<div>\`: the page looks the same, but screen readers and search engines lose the meaning.`,
          html: `<header>
  <h1>🌿 Green Thumb Blog</h1>
  <nav>
    <a href="#">Home</a> |
    <a href="#">Articles</a> |
    <a href="#">About</a>
  </nav>
</header>

<main>
  <article>
    <h2>How to keep a cactus alive</h2>
    <p>Water less than you think. Seriously.</p>
  </article>
  <aside>
    <h3>Popular posts</h3>
    <ul><li>Succulents 101</li><li>Repotting tips</li></ul>
  </aside>
</main>

<footer>
  <p>&copy; 2026 Green Thumb</p>
</footer>`, css: `header, main, footer, article, aside { border: 2px dashed #ccc; padding: 8px; margin: 6px 0; border-radius: 6px; }
header { border-color: #7c5cff; } main { border-color: #22c55e; display: flex; gap: 8px; }
article { flex: 2; border-color: #f59e0b; } aside { flex: 1; border-color: #22d3ee; } footer { border-color: #f43f5e; }` },
        { type: "text", md: `
## Accessibility essentials
Around 1 in 6 people live with a disability. Accessible HTML means everyone can use your site, including people on keyboards or screen readers.

1. **Use real buttons and links.** \`<button>\` for actions, \`<a>\` for navigation. Never a clickable \`<div>\`.
2. **Give images alt text.**
3. **Label every form input** (next lesson).
4. **Keep heading order logical.**
5. **Set the page language**: \`<html lang="en">\`.` },
        { type: "callout", kind: "info", md: "A good test: unplug your mouse and try to use your page with just **Tab**, **Enter** and **Space**. If you can't reach something, neither can keyboard users." },
        { type: "quiz", questions: [
          { q: "Which element should wrap a blog post that makes sense on its own?", options: ["`<section>`", "`<div>`", "`<article>`", "`<aside>`"], answer: 2, explain: "`<article>` is for self-contained, independently distributable content." },
          { q: "How many `<main>` elements should be visible on a page?", options: ["One", "One per section", "As many as needed", "Zero, it's optional and deprecated"], answer: 0, explain: "There should be only one visible `<main>`: the primary content." },
          { q: "What's the problem with `<div onclick=\"save()\">Save</div>`?", options: ["Divs can't have onclick", "It's not keyboard-accessible and not announced as a button", "It's too slow", "Nothing"], answer: 1, explain: "Use `<button>`: it's focusable, works with Enter/Space and is announced correctly." },
        ] },
        { type: "challenge", title: "Semantic makeover", mode: "web",
          prompt: "This page is pure \"div soup\". Rewrite it using semantic elements so it has a `<header>` containing a `<nav>`, a `<main>` with an `<article>`, and a `<footer>`. Keep all the text.",
          html: `<div class="header">
  <h1>Daily News</h1>
  <div class="nav"><a href="#">Home</a> <a href="#">World</a></div>
</div>
<div class="main">
  <div class="post">
    <h2>Big story today</h2>
    <p>Something important happened.</p>
  </div>
</div>
<div class="footer">© Daily News</div>`,
          tests: [
            { name: "Has `<header>` containing `<nav>`", code: "return !!document.querySelector('header nav');" },
            { name: "Has `<main>` containing `<article>`", code: "return !!document.querySelector('main article');" },
            { name: "Has a `<footer>`", code: "return !!document.querySelector('footer');" },
            { name: "Headline text kept", code: "return document.body.textContent.includes('Big story today');" },
          ],
          hint: "Replace `<div class=\"header\">` with `<header>` (and its closing `</div>` with `</header>`), and so on.",
          solution: { html: `<header>
  <h1>Daily News</h1>
  <nav><a href="#">Home</a> <a href="#">World</a></nav>
</header>
<main>
  <article>
    <h2>Big story today</h2>
    <p>Something important happened.</p>
  </article>
</main>
<footer>© Daily News</footer>` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "forms",
      title: "Forms & Inputs",
      summary: "Collect user input with forms, labels, input types and built-in validation.",
      minutes: 15,
      blocks: [
        { type: "text", md: `
## The \`<form>\` element
Forms collect data from users: login, search, checkout, sign-up. The key pieces:

- \`<form>\` wraps the controls. \`action\` = where to send data, \`method\` = \`GET\` or \`POST\`
- \`<label>\` describes an input. **Always connect it** with \`for\` matching the input's \`id\`
- \`<input>\` is the swiss-army knife. Its \`type\` changes everything
- \`name\` is the key the data is sent under
- \`<button type="submit">\` submits the form` },
        { type: "playground", mode: "web", title: "A sign-up form",
          explain: `- Each \`<label for="...">\` matches an input's \`id\`, so clicking the label focuses the field and screen readers announce it.
- \`type="email"\` and \`type="number"\` (with \`min\`/\`max\`) make the browser check the value for you.
- \`required\` stops the form from submitting while the field is empty.
- \`name\` is the key each value is sent under (\`name\`, \`email\`, \`age\`, \`plan\`).
- The JavaScript catches the submit, stops the page reload with \`preventDefault()\`, and logs the data to the console.

**Try this:** submit with an empty name, then with an age of 5, and read the browser's messages.`,
          html: `<form id="signup">
  <p>
    <label for="name">Name</label><br>
    <input id="name" name="name" type="text" placeholder="Ada Lovelace" required>
  </p>
  <p>
    <label for="email">Email</label><br>
    <input id="email" name="email" type="email" required>
  </p>
  <p>
    <label for="age">Age</label><br>
    <input id="age" name="age" type="number" min="13" max="120">
  </p>
  <p>
    <label for="plan">Plan</label><br>
    <select id="plan" name="plan">
      <option>Free</option>
      <option>Pro</option>
    </select>
  </p>
  <p>
    <input id="terms" type="checkbox" required>
    <label for="terms">I agree to the terms</label>
  </p>
  <button type="submit">Sign up</button>
</form>`, js: `document.getElementById('signup').addEventListener('submit', (e) => {
  e.preventDefault(); // stop the page from reloading
  const data = Object.fromEntries(new FormData(e.target));
  console.log('Form data:', data);
});` },
        { type: "text", md: `Try submitting with an empty name or a bad email: the browser **validates for you** thanks to \`required\` and \`type="email"\`. Fill it in properly and check the console.

## Useful input types
| type | What it gives you |
| --- | --- |
| \`text\` | Plain single-line text |
| \`email\` | Email validation + email keyboard on mobile |
| \`password\` | Hidden characters |
| \`number\` | Numeric input with \`min\`/\`max\`/\`step\` |
| \`checkbox\` / \`radio\` | On/off and one-of-many choices |
| \`date\` | A date picker |
| \`range\` | A slider |
| \`file\` | File upload |

For multi-line text use \`<textarea>\`, and for dropdowns use \`<select>\` with \`<option>\`s.` },
        { type: "callout", kind: "warn", md: "Browser validation is a convenience for users, **not security**. Always validate data again on the server (you'll do this in the Node.js course)." },
        { type: "quiz", questions: [
          { q: "How do you connect a `<label>` to an `<input id=\"email\">`?", options: ["`<label name=\"email\">`", "`<label for=\"email\">`", "`<label id=\"email\">`", "`<label input=\"email\">`"], answer: 1, explain: "`for` must match the input's `id`. Clicking the label then focuses the input." },
          { q: "Which attribute makes a field mandatory?", options: ["`mandatory`", "`validate`", "`required`", "`needed`"], answer: 2, explain: "`required` blocks submission until the field is filled." },
          { q: "Which input type is best for choosing exactly one option out of several?", options: ["checkbox", "radio", "range", "text"], answer: 1, explain: "Radio buttons sharing the same `name` let the user pick exactly one." },
          { q: "What key is a field's value sent under when the form submits?", options: ["Its `id`", "Its `name`", "Its `label`", "Its `type`"], answer: 1, explain: "The `name` attribute becomes the key in the submitted data." },
        ] },
        { type: "challenge", title: "Contact form", mode: "web",
          prompt: "Build a contact form with:\n\n1. An **email** input (`type=\"email\"`) that is `required`\n2. A `<textarea>` for the message, with `name=\"message\"`\n3. Every input/textarea has a `<label>` connected via `for`/`id`\n4. A submit `<button>`",
          html: "<form>\n  \n</form>",
          tests: [
            { name: "Required email input", code: "const e = document.querySelector('form input[type=email]'); return e && e.required;" },
            { name: "Textarea named \"message\"", code: "return !!document.querySelector('form textarea[name=message]');" },
            { name: "Every field has a connected label", code: "const f = [...document.querySelectorAll('form input:not([type=submit]):not([type=hidden]), form textarea')]; return f.length >= 2 && f.every(x => x.id && document.querySelector('label[for=\"' + x.id + '\"]'));" },
            { name: "Has a submit button", code: "const b = document.querySelector('form button, form input[type=submit]'); return b && (b.type === 'submit');" },
          ],
          hint: "`<label for=\"msg\">Message</label> <textarea id=\"msg\" name=\"message\"></textarea>`. Buttons inside forms default to `type=\"submit\"`.",
          solution: { html: "<form>\n  <label for=\"email\">Email</label>\n  <input id=\"email\" name=\"email\" type=\"email\" required>\n\n  <label for=\"msg\">Message</label>\n  <textarea id=\"msg\" name=\"message\"></textarea>\n\n  <button type=\"submit\">Send</button>\n</form>" } },
      ],
    },
  ],
});
