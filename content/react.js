addCourse({
  id: "react",
  title: "React",
  short: "React",
  icon: "⚛",
  color: "#0ea5c6",
  level: "Intermediate",
  description: "Build interactive UIs from components. JSX, props, state, lists, forms and the full hooks toolkit: effects, refs, context, reducers, memoization and React 19.",
  intro: "React is a JavaScript library for building user interfaces out of reusable **components**. Instead of manually updating the DOM, you describe *what the UI should look like* for the current data, and React updates the page for you.\n\nIn these playgrounds, define a component called `App` and it renders automatically. Hooks like `useState` are available without imports.",
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: "components",
      title: "Components & JSX",
      summary: "Write UI as functions that return JSX, React's HTML-like syntax.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Components are functions
A React **component** is a JavaScript function that returns UI. Its name must start with a **capital letter**.

The HTML-looking syntax inside is **JSX**. It's not HTML: it gets compiled into plain JavaScript function calls. A few differences from HTML:

- \`class\` becomes \`className\` (\`class\` is a reserved word in JS)
- \`for\` becomes \`htmlFor\`
- Every tag must be closed: \`<img />\`, \`<br />\`
- \`style\` takes an **object**: \`style={{ color: "red", fontSize: 20 }}\`
- Event handlers are camelCase: \`onClick\`, \`onChange\`
- A component returns **one** root element (wrap siblings in \`<>...</>\`, a *Fragment*)

## Curly braces = JavaScript
Inside JSX, \`{ }\` lets you drop in any JavaScript **expression**: variables, math, function calls.` },
        { type: "playground", mode: "react", title: "Your first components",
          explain: `- A component is a function whose name starts with a **capital letter** and returns JSX (HTML-like markup).
- \`<Avatar />\` uses the \`Avatar\` component inside \`App\`, just like an HTML tag.
- Curly braces \`{}\` insert JavaScript: a variable (\`{name}\`), math (\`{skills * 2}\`) or a function call.
- JSX uses \`className\` instead of \`class\`, and inline styles are an object: \`style={{ borderRadius: "50%" }}\`.
- A component returns **one** parent element, here the \`<div>\` around everything.

**Try this:** use \`<Avatar />\` twice, or change \`name\` to your own name.`,
          js: `function Avatar() {
  return (
    <img
      src="https://i.pravatar.cc/80?img=5"
      alt="Profile photo"
      style={{ borderRadius: "50%" }}
    />
  );
}

function App() {
  const name = "Ada Lovelace";
  const skills = 3;
  return (
    <div className="card">
      <Avatar />
      <h1>Hello, {name}!</h1>
      <p>I know {skills * 2} programming concepts.</p>
      <p>Today is {new Date().toLocaleDateString()}</p>
    </div>
  );
}` },
        { type: "widget", name: "jsx", title: "See what JSX compiles to" },
        { type: "text", md: `Notice \`<Button>\` (capitalised) becomes a reference to your \`Button\` component, while \`<div>\` becomes the string \`"div"\`. **That's why components must be capitalised.**` },
        { type: "quiz", questions: [
          { q: "How do you add a CSS class in JSX?", options: ["`class=\"box\"`", "`className=\"box\"`", "`css=\"box\"`", "`styleClass=\"box\"`"], answer: 1, explain: "`class` is a reserved JavaScript keyword, so JSX uses `className`." },
          { q: "Why must component names start with a capital letter?", options: ["It's just a style convention", "So JSX treats them as components instead of HTML tags", "For performance", "To make them global"], answer: 1, explain: "Lowercase tags compile to strings (`\"div\"`); capitalised ones compile to variable references." },
          { q: "Which is valid JSX for an inline style?", options: ["`style=\"color: red\"`", "`style={color: red}`", "`style={{ color: \"red\" }}`", "`style={[color, red]}`"], answer: 2, explain: "Outer braces enter JavaScript; inner braces are the object literal." },
          { q: "What wraps multiple sibling elements without adding an extra DOM node?", options: ["`<div>`", "`<>` … `</>` (Fragment)", "`<span>`", "`<root>`"], answer: 1, explain: "Fragments group children without rendering a wrapper element." },
        ] },
        { type: "challenge", title: "Profile card component", mode: "react",
          prompt: "Create a `ProfileCard` component that renders:\n\n- an `<h2>` with a name\n- a `<p>` with a short bio\n- the wrapper must have `className=\"profile\"`\n\nThen render **two** `<ProfileCard />`s inside `App`.",
          js: `function ProfileCard() {
  // return some JSX here
}

function App() {
  return (
    <div>
      {/* render two ProfileCards */}
    </div>
  );
}`,
          tests: [
            { name: "A `.profile` element is rendered", code: "return !!document.querySelector('#root .profile');" },
            { name: "It contains an `<h2>` and a `<p>`", code: "const p = document.querySelector('#root .profile'); return p && p.querySelector('h2') && p.querySelector('p');" },
            { name: "Two cards rendered", code: "return document.querySelectorAll('#root .profile').length === 2;" },
          ],
          hint: "Inside `ProfileCard`: `return (<div className=\"profile\"><h2>…</h2><p>…</p></div>);` and in `App`: `<ProfileCard /><ProfileCard />`",
          solution: { js: `function ProfileCard() {
  return (
    <div className="profile">
      <h2>Ada Lovelace</h2>
      <p>First computer programmer.</p>
    </div>
  );
}

function App() {
  return (
    <div>
      <ProfileCard />
      <ProfileCard />
    </div>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "props",
      title: "Props & Composition",
      summary: "Pass data into components to make them reusable.",
      minutes: 13,
      blocks: [
        { type: "text", md: `
## Props are a component's inputs
**Props** (properties) are how a parent passes data to a child, just like HTML attributes. The child receives them as one object, usually destructured right in the parameter list.

Props are **read-only**: a component must never change its own props.` },
        { type: "playground", mode: "react", title: "Props",
          explain: `- Props are a component's inputs, written like HTML attributes: \`<Product name="Keyboard" price={80} />\`.
- \`function Product({ name, price, onSale = false })\` destructures the props and gives \`onSale\` a default.
- Text props use quotes; numbers and other JavaScript values use braces: \`price={80}\`.
- Writing just \`onSale\` is short for \`onSale={true}\`.
- \`{onSale && <span>SALE!</span>}\` shows the label only when \`onSale\` is true.

**Try this:** add a fourth product with a \`price\` and \`onSale\`.`,
          js: `function Product({ name, price, onSale = false }) {
  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 10, marginBottom: 8 }}>
      <strong>{name}</strong> — \${price}
      {onSale && <span style={{ color: "crimson", marginLeft: 8 }}>SALE!</span>}
    </div>
  );
}

function App() {
  return (
    <div>
      <h2>Shop</h2>
      <Product name="Keyboard" price={80} />
      <Product name="Mouse" price={25} onSale />
      <Product name="Monitor" price={300} onSale={true} />
    </div>
  );
}` },
        { type: "text", md: `
## The \`children\` prop
Whatever you put *between* a component's tags arrives as \`props.children\`. This lets you build wrapper components (cards, modals, layouts) that work with any content. This is called **composition**.` },
        { type: "playground", mode: "react", title: "Composition with children",
          explain: `- Whatever you put **between** \`<Card>\` and \`</Card>\` arrives in the component as the \`children\` prop.
- \`Card\` renders \`{children}\` inside its styled \`<section>\`, so it works as a reusable frame for any content.
- \`title\` is a normal prop next to \`children\`.
- The second Card receives a list **and** a button: children can be any JSX at all.

**Try this:** put a \`<Card>\` inside another \`<Card>\`.`,
          js: `function Card({ title, children }) {
  return (
    <section style={{ border: "2px solid #7c5cff", borderRadius: 12, padding: 16, marginBottom: 12 }}>
      <h3 style={{ marginTop: 0, color: "#7c5cff" }}>{title}</h3>
      {children}
    </section>
  );
}

function App() {
  return (
    <div>
      <Card title="Welcome">
        <p>Any content can go inside a Card.</p>
      </Card>
      <Card title="A list">
        <ul><li>Even</li><li>lists!</li></ul>
        <button>And buttons</button>
      </Card>
    </div>
  );
}` },
        { type: "callout", kind: "tip", md: "Data flows **down** in React: parent → child via props. To send information **up**, the parent passes a function as a prop and the child calls it (you'll see this with state next)." },
        { type: "quiz", questions: [
          { q: "How does a child component receive props?", options: ["As global variables", "As the first argument (an object)", "Through `this.state`", "Via `import`"], answer: 1, explain: "Props arrive as a single object parameter, often destructured: `function X({ a, b })`." },
          { q: "Can a component modify its own props?", options: ["Yes, freely", "No, props are read-only", "Only strings", "Only in development"], answer: 1, explain: "Props must be treated as immutable. Use state for changing data." },
          { q: "What is `children` in `<Box><p>Hi</p></Box>`?", options: ["`undefined`", "The `<p>Hi</p>` element", "The string \"Box\"", "An array of Box components"], answer: 1, explain: "Content between the tags is passed as the `children` prop." },
          { q: "How do you pass the number 5 as a prop?", options: ["`count=\"5\"`", "`count={5}`", "`count=5`", "`{count: 5}`"], answer: 1, explain: "Quotes make a string. Use braces for numbers, booleans, objects and variables." },
        ] },
        { type: "challenge", title: "Reusable button", mode: "react",
          prompt: "Create a `Button` component that takes:\n\n- `label` (the button text)\n- `variant`, which becomes the button's `className` (default `\"primary\"`)\n\nRender three buttons in `App`: `Save` (primary), `Cancel` with variant `\"secondary\"`, and `Delete` with variant `\"danger\"`.",
          js: `function Button(/* props */) {
  return <button>?</button>;
}

function App() {
  return (
    <div>

    </div>
  );
}`,
          tests: [
            { name: "Renders three buttons", code: "return document.querySelectorAll('#root button').length === 3;" },
            { name: "Labels are Save, Cancel, Delete", code: "return [...document.querySelectorAll('#root button')].map(b => b.textContent.trim()).join() === 'Save,Cancel,Delete';" },
            { name: "Save defaults to class \"primary\"", code: "return document.querySelectorAll('#root button')[0].className === 'primary';" },
            { name: "Other variants applied", code: "const b = document.querySelectorAll('#root button'); return b[1].className === 'secondary' && b[2].className === 'danger';" },
          ],
          hint: "`function Button({ label, variant = \"primary\" }) { return <button className={variant}>{label}</button>; }`",
          solution: { js: `function Button({ label, variant = "primary" }) {
  return <button className={variant}>{label}</button>;
}

function App() {
  return (
    <div>
      <Button label="Save" />
      <Button label="Cancel" variant="secondary" />
      <Button label="Delete" variant="danger" />
    </div>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "state",
      title: "State with useState",
      summary: "Give components memory so the UI updates when data changes.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## State = data that changes over time
Regular variables reset every time a component re-renders, and changing them doesn't update the screen. **State** fixes both.

\`const [value, setValue] = useState(initialValue);\`

- \`value\` is the current state
- \`setValue(newValue)\` updates it **and** tells React to re-render
- This is **array destructuring** from the JavaScript course!` },
        { type: "playground", mode: "react", title: "Counter",
          explain: `- \`useState(0)\` creates a piece of state that starts at \`0\` and returns \`[value, setter]\`.
- Calling \`setCount(...)\` updates the value **and** re-renders the component, so the screen shows the new number.
- \`onClick={() => setCount(count + 1)}\` passes a function that runs on click (not immediately).
- \`{count >= 10 && <p>...</p>}\` shows the message only from 10 up.
- \`App\` renders two \`<Counter />\`s, and each keeps its **own** state.

**Try this:** make the minus button stop at 0 with \`Math.max(0, count - 1)\`.`,
          js: `function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h1>{count}</h1>
      <button onClick={() => setCount(count - 1)}>−</button>{" "}
      <button onClick={() => setCount(count + 1)}>+</button>{" "}
      <button onClick={() => setCount(0)}>Reset</button>
      {count >= 10 && <p>🔥 Double digits!</p>}
    </div>
  );
}

function App() {
  // Each Counter has its own independent state
  return (
    <div style={{ display: "flex", gap: 40 }}>
      <Counter />
      <Counter />
    </div>
  );
}` },
        { type: "text", md: `
## Rules for updating state
1. **Never mutate state directly.** \`count++\` or \`todos.push(x)\` won't re-render. Always call the setter with a **new** value.
2. For arrays and objects, create copies with spread: \`setTodos([...todos, newTodo])\`.
3. When the new value depends on the old one, use the **updater function** form: \`setCount(c => c + 1)\`.
4. Only call hooks at the **top level** of your component, never inside \`if\`s or loops.

## Lifting state up
When two components need the same data, move the state to their closest common parent and pass it down as props, along with functions to change it.` },
        { type: "playground", mode: "react", title: "Objects in state + lifting state up",
          explain: `- One state object holds related values: \`{ color, size }\`.
- To change one field, copy the rest with spread: \`setSettings({ ...settings, color })\`. Never change the object directly.
- \`setSettings(s => ({ ...s, size: s.size + 4 }))\` uses the **previous** state, which is safest when the new value depends on the old.
- "Lifting state up": \`ColorPicker\` doesn't own the color. \`App\` passes it down as \`color\`, and \`ColorPicker\` reports clicks back through \`onChange\`.
- \`JSON.stringify(settings)\` shows the current state, which is handy for debugging.

**Try this:** add \`"goldenrod"\` to the \`options\` array.`,
          js: `function ColorPicker({ color, onChange }) {
  const options = ["tomato", "seagreen", "royalblue", "orchid"];
  return (
    <div>
      {options.map(c => (
        <button key={c} onClick={() => onChange(c)}
          style={{ background: c, color: "white", marginRight: 4, outline: c === color ? "3px solid black" : "" }}>
          {c}
        </button>
      ))}
    </div>
  );
}

function App() {
  const [settings, setSettings] = useState({ color: "tomato", size: 24 });

  return (
    <div>
      <ColorPicker
        color={settings.color}
        onChange={color => setSettings({ ...settings, color })}
      />
      <p>
        <button onClick={() => setSettings(s => ({ ...s, size: s.size + 4 }))}>Bigger</button>{" "}
        <button onClick={() => setSettings(s => ({ ...s, size: Math.max(8, s.size - 4) }))}>Smaller</button>
      </p>
      <p style={{ color: settings.color, fontSize: settings.size }}>Preview text</p>
      <pre>{JSON.stringify(settings)}</pre>
    </div>
  );
}` },
        { type: "callout", kind: "warn", md: "State updates are **asynchronous**. After `setCount(count + 1)`, the `count` variable still holds the *old* value until the next render. That's why `setCount(count + 1)` called twice only adds 1, while `setCount(c => c + 1)` twice adds 2." },
        { type: "quiz", questions: [
          { q: "What does `useState(0)` return?", options: ["The number 0", "An array: `[value, setterFunction]`", "An object with `get` and `set`", "A promise"], answer: 1, explain: "It returns a pair which you destructure: `const [count, setCount] = useState(0)`." },
          { q: "Why doesn't this re-render?", code: "const [items, setItems] = useState([]);\nfunction add() {\n  items.push('new');\n  setItems(items);\n}", lang: "jsx", options: ["push is slow", "The same array reference was passed, so React sees no change", "setItems needs a callback", "useState can't hold arrays"], answer: 1, explain: "React compares references. Create a new array: `setItems([...items, 'new'])`." },
          { q: "`count` is 0. After clicking, what's the count?", code: "onClick={() => {\n  setCount(count + 1);\n  setCount(count + 1);\n}}", lang: "jsx", options: ["0", "1", "2", "Error"], answer: 1, explain: "Both calls use the same stale `count` (0). Use `setCount(c => c + 1)` to get 2." },
        ] },
        { type: "challenge", title: "Toggle & like", mode: "react",
          prompt: "Build a `LikeButton`:\n\n- It shows `🤍 Like` when not liked and `❤️ Liked` when liked\n- Clicking toggles between them\n- Below it, a `<p className=\"likes\">` shows the number of likes: **0** at the start, **1** when liked\n\nRender it in `App`.",
          js: `function LikeButton() {
  // const [liked, setLiked] = useState(...)
  return (
    <div>
      <button>🤍 Like</button>
      <p className="likes">0</p>
    </div>
  );
}

function App() {
  return <LikeButton />;
}`,
          tests: [
            { name: "Starts as \"🤍 Like\" with 0", code: "return document.querySelector('#root button').textContent.includes('Like') && !document.querySelector('#root button').textContent.includes('Liked') && document.querySelector('#root .likes').textContent.trim() === '0';" },
            { name: "Click → \"❤️ Liked\" and 1", code: "document.querySelector('#root button').click(); await sleep(50); return document.querySelector('#root button').textContent.includes('Liked') && document.querySelector('#root .likes').textContent.trim() === '1';" },
            { name: "Click again → back to 0", code: "document.querySelector('#root button').click(); await sleep(50); return !document.querySelector('#root button').textContent.includes('Liked') && document.querySelector('#root .likes').textContent.trim() === '0';" },
          ],
          hint: "`const [liked, setLiked] = useState(false);` then `onClick={() => setLiked(!liked)}`, `{liked ? \"❤️ Liked\" : \"🤍 Like\"}`, and `{liked ? 1 : 0}`.",
          solution: { js: `function LikeButton() {
  const [liked, setLiked] = useState(false);
  return (
    <div>
      <button onClick={() => setLiked(!liked)}>
        {liked ? "❤️ Liked" : "🤍 Like"}
      </button>
      <p className="likes">{liked ? 1 : 0}</p>
    </div>
  );
}

function App() {
  return <LikeButton />;
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "lists",
      title: "Lists, Keys & Conditional Rendering",
      summary: "Render arrays of data with map() and show or hide UI based on conditions.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Rendering lists
Use the array \`map()\` method to turn data into JSX. Each item needs a unique, stable **\`key\`** prop so React can track which item is which when the list changes.

- ✅ Good keys: database IDs, unique slugs
- ⚠️ Avoid array indexes as keys if the list can be reordered, filtered or added to

## Conditional rendering
- \`{isLoggedIn && <Dashboard />}\` shows only if true
- \`{isLoggedIn ? <Dashboard /> : <Login />}\` is either/or
- Early return: \`if (!data) return <p>Loading…</p>;\`` },
        { type: "playground", mode: "react", title: "Filterable list",
          explain: `- \`MOVIES.map(movie => <li key={movie.id}>...)\` turns data into a list of elements.
- Each item needs a unique \`key\` so React can tell items apart when the list changes.
- \`new Set(...)\` removes duplicate genres, and \`["all", ...]\` puts "all" first.
- \`shown\` is **computed** from state on each render, so there's no second state to keep in sync.
- \`{shown.length === 0 ? ... : ...}\` picks between an empty message and the list.

**Try this:** add a movie with a new genre: a new filter button appears automatically.`,
          height: 360, js: `const MOVIES = [
  { id: 1, title: "Inception", year: 2010, genre: "sci-fi" },
  { id: 2, title: "Up", year: 2009, genre: "animation" },
  { id: 3, title: "Interstellar", year: 2014, genre: "sci-fi" },
  { id: 4, title: "Coco", year: 2017, genre: "animation" },
  { id: 5, title: "Parasite", year: 2019, genre: "thriller" },
];

function App() {
  const [genre, setGenre] = useState("all");
  const genres = ["all", ...new Set(MOVIES.map(m => m.genre))];
  const shown = genre === "all" ? MOVIES : MOVIES.filter(m => m.genre === genre);

  return (
    <div>
      {genres.map(g => (
        <button key={g} onClick={() => setGenre(g)}
          style={{ fontWeight: g === genre ? "bold" : "normal", marginRight: 4 }}>
          {g}
        </button>
      ))}

      {shown.length === 0 ? (
        <p>No movies found.</p>
      ) : (
        <ul>
          {shown.map(movie => (
            <li key={movie.id}>
              {movie.title} <small>({movie.year})</small>
              {movie.year >= 2015 && " 🆕"}
            </li>
          ))}
        </ul>
      )}
      <p>Showing {shown.length} of {MOVIES.length}</p>
    </div>
  );
}` },
        { type: "callout", kind: "warn", md: "Watch out for `{count && <p>…</p>}` when `count` is `0`: React renders the `0`! Use `{count > 0 && …}` instead." },
        { type: "quiz", questions: [
          { q: "Why does React need a `key` on list items?", options: ["For CSS styling", "To identify items between renders so it can update efficiently and correctly", "To sort the list", "It's optional and does nothing"], answer: 1, explain: "Keys let React match old and new items, preserving state and avoiding bugs." },
          { q: "What renders when `items` is an empty array?", code: "{items.length && <List />}", lang: "jsx", options: ["Nothing", "`0`", "`false`", "An error"], answer: 1, explain: "`0 && …` evaluates to `0`, and React renders numbers. Use `items.length > 0 &&`." },
          { q: "Which is the best key for a list of users from a database?", options: ["`key={index}`", "`key={Math.random()}`", "`key={user.id}`", "`key=\"user\"`"], answer: 2, explain: "Stable unique IDs are ideal. Random keys break everything on every render." },
        ] },
        { type: "challenge", title: "Todo list", mode: "react",
          prompt: "Complete the todo app:\n\n1. Render each todo as an `<li>` (with a proper `key`)\n2. Clicking an `<li>` toggles its `done` flag. Done items get `className=\"done\"`\n3. Show `<p className=\"empty\">All done! 🎉</p>` **only** when every todo is done",
          js: `function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Learn JSX", done: false },
    { id: 2, text: "Learn state", done: false },
  ]);

  function toggle(id) {
    // update the todo with this id (immutably!)
  }

  return (
    <div>
      <ul>
        {/* render todos here */}
      </ul>
    </div>
  );
}`,
          tests: [
            { name: "Renders 2 list items", code: "return document.querySelectorAll('#root li').length === 2;" },
            { name: "No \"All done\" message at first", code: "return !document.querySelector('#root .empty');" },
            { name: "Clicking an item marks it done", code: "document.querySelectorAll('#root li')[0].click(); await sleep(50); return document.querySelectorAll('#root li')[0].classList.contains('done') && !document.querySelectorAll('#root li')[1].classList.contains('done');" },
            { name: "All done → message shows", code: "document.querySelectorAll('#root li')[1].click(); await sleep(50); return !!document.querySelector('#root .empty');" },
          ],
          hint: "`setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t))`, and use `todos.every(t => t.done)` for the message.",
          solution: { js: `function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Learn JSX", done: false },
    { id: 2, text: "Learn state", done: false },
  ]);

  function toggle(id) {
    setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  return (
    <div>
      <ul>
        {todos.map(t => (
          <li key={t.id} className={t.done ? "done" : ""} onClick={() => toggle(t.id)}
              style={{ textDecoration: t.done ? "line-through" : "none", cursor: "pointer" }}>
            {t.text}
          </li>
        ))}
      </ul>
      {todos.every(t => t.done) && <p className="empty">All done! 🎉</p>}
    </div>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "forms",
      title: "Forms & Controlled Inputs",
      summary: "Connect inputs to state, handle submission and validate data.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Controlled inputs
In React, the usual pattern is a **controlled input**: state holds the value, and every keystroke updates the state.

- \`value={name}\` means the input displays the state
- \`onChange={e => setName(e.target.value)}\` makes typing update the state

Now the state is the **single source of truth**. It makes validation, resetting and live previews easy.` },
        { type: "playground", mode: "react", title: "Sign-up form with validation",
          explain: `- Each input is **controlled**: \`value={form.email}\` shows the state, and \`onChange\` updates it on every keystroke.
- One \`handleChange\` serves every field: \`[name]: value\` uses the input's \`name\` as the key to update.
- Checkboxes report \`checked\` instead of \`value\`, which is why the handler checks \`type === "checkbox"\`.
- \`errors\` is calculated on each render, so messages appear and disappear as you type.
- \`disabled={!valid}\` keeps the button off until everything is valid, and \`onSubmit\` shows the submitted data.

**Try this:** add a rule that the password must contain a number.`,
          height: 400, js: `function App() {
  const [form, setForm] = useState({ email: "", password: "", plan: "free", agree: false });
  const [submitted, setSubmitted] = useState(null);

  // One handler for every field, using the input's name
  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  const errors = {};
  if (form.email && !form.email.includes("@")) errors.email = "Enter a valid email";
  if (form.password && form.password.length < 8) errors.password = "At least 8 characters";
  const valid = form.email && form.password && form.agree && !Object.keys(errors).length;

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(form);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8, maxWidth: 280 }}>
      <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
      {errors.email && <small style={{ color: "crimson" }}>{errors.email}</small>}

      <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} />
      {errors.password && <small style={{ color: "crimson" }}>{errors.password}</small>}

      <select name="plan" value={form.plan} onChange={handleChange}>
        <option value="free">Free</option>
        <option value="pro">Pro</option>
      </select>

      <label><input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} /> I agree</label>

      <button disabled={!valid}>Create account</button>
      {submitted && <pre>{JSON.stringify(submitted, null, 2)}</pre>}
    </form>
  );
}` },
        { type: "callout", kind: "tip", md: "`[name]: value` is a **computed property name**. It uses the value of the variable `name` as the key, so a single handler can update any field." },
        { type: "quiz", questions: [
          { q: "What makes an input \"controlled\"?", options: ["It has an `id`", "Its `value` comes from state and `onChange` updates that state", "It's inside a `<form>`", "It uses `ref`"], answer: 1, explain: "React state controls what the input shows." },
          { q: "What's wrong here?", code: "<input value={name} />", lang: "jsx", options: ["Nothing", "No `onChange`, so the input becomes read-only", "`value` should be a string literal", "Inputs must be self-closing differently"], answer: 1, explain: "Without `onChange` the value can never change. React will warn you." },
          { q: "How do you read the typed text inside `onChange`?", options: ["`e.value`", "`e.target.value`", "`this.value`", "`e.input`"], answer: 1, explain: "`e.target` is the input element; `.value` is its current text." },
        ] },
        { type: "challenge", title: "Live character counter", mode: "react",
          prompt: "Build a tweet box:\n\n1. A controlled `<textarea>`\n2. A `<p className=\"count\">` showing **characters remaining** out of 50 (e.g. `45` after typing 5 chars)\n3. A `<button>` that is `disabled` when the text is empty **or** longer than 50",
          js: `function App() {
  const LIMIT = 50;

  return (
    <div>
      <textarea />
      <p className="count">{LIMIT}</p>
      <button>Post</button>
    </div>
  );
}`,
          tests: [
            { name: "Starts with 50 remaining and button disabled", code: "return document.querySelector('#root .count').textContent.trim() === '50' && document.querySelector('#root button').disabled;" },
            { name: "Typing \"hello\" shows 45", code: "const t = document.querySelector('#root textarea'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, 'hello'); t.dispatchEvent(new Event('input', { bubbles: true })); await sleep(50); return document.querySelector('#root .count').textContent.trim() === '45';" },
            { name: "Button enabled with valid text", code: "return !document.querySelector('#root button').disabled;" },
            { name: "Over the limit disables the button", code: "const t = document.querySelector('#root textarea'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, 'x'.repeat(51)); t.dispatchEvent(new Event('input', { bubbles: true })); await sleep(50); return document.querySelector('#root button').disabled && document.querySelector('#root .count').textContent.trim() === '-1';" },
          ],
          hint: "`const [text, setText] = useState(\"\")`, `<textarea value={text} onChange={e => setText(e.target.value)} />`, remaining = `LIMIT - text.length`.",
          solution: { js: `function App() {
  const LIMIT = 50;
  const [text, setText] = useState("");
  const remaining = LIMIT - text.length;

  return (
    <div>
      <textarea value={text} onChange={e => setText(e.target.value)} />
      <p className="count" style={{ color: remaining < 0 ? "crimson" : "inherit" }}>{remaining}</p>
      <button disabled={text.length === 0 || remaining < 0}>Post</button>
    </div>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "effects",
      title: "useEffect & Custom Hooks",
      summary: "Sync with the outside world (data fetching, timers, storage) and extract reusable logic.",
      minutes: 18,
      blocks: [
        { type: "text", md: `
## Side effects
Rendering should be *pure*: just compute JSX from props and state. Anything that reaches **outside** the component is a *side effect*: fetching data, timers, subscriptions, \`localStorage\`, changing \`document.title\`.

\`useEffect(fn, deps)\` runs \`fn\` **after** React renders:

| Dependency array | Effect runs… |
| --- | --- |
| \`useEffect(fn)\` | After every render |
| \`useEffect(fn, [])\` | Once, after the first render (mount) |
| \`useEffect(fn, [a, b])\` | After first render and whenever \`a\` or \`b\` change |

If \`fn\` **returns a function**, React calls it to **clean up** before the effect runs again and when the component is removed.` },
        { type: "playground", mode: "react", title: "Timer with cleanup + data fetching",
          explain: `- \`useEffect\` runs code **after** React updates the screen, for things outside React like timers, the page title or network requests.
- The \`[running]\` dependency array re-runs the effect only when \`running\` changes.
- The returned function (\`clearInterval\`) is the **cleanup**: it stops the old timer before a new one starts or when the component disappears.
- \`setSeconds(s => s + 1)\` uses the previous value, so the timer always counts correctly.
- In \`UserList\`, \`[]\` means "run once when it first appears": fetch the users, then show loading, error or the list.

**Try this:** start the stopwatch and look at the browser tab's title.`,
          height: 380, js: `function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);        // cleanup!
  }, [running]);

  useEffect(() => {
    document.title = seconds + "s";        // sync with the outside world
  }, [seconds]);

  return (
    <div>
      <h2>⏱ {seconds}s</h2>
      <button onClick={() => setRunning(!running)}>{running ? "Pause" : "Start"}</button>{" "}
      <button onClick={() => setSeconds(0)}>Reset</button>
    </div>
  );
}

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users?_limit=3")
      .then(r => r.json())
      .then(setUsers)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);                                  // [] = only on mount

  if (loading) return <p>Loading users…</p>;
  if (error) return <p>Error: {error}</p>;
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}

function App() {
  return <div><Stopwatch /><UserList /></div>;
}` },
        { type: "text", md: `
## Custom hooks
When you find yourself copying the same state + effect logic between components, extract it into a **custom hook**: a function whose name starts with \`use\` and that calls other hooks.` },
        { type: "playground", mode: "react", title: "useLocalStorage custom hook",
          explain: `- A **custom hook** is a function starting with \`use\` that bundles state and effects so components can share the logic.
- \`useState(() => ...)\` with a function reads \`localStorage\` only once, on the first render.
- The effect saves the value whenever \`key\` or \`value\` changes, so the name survives a page reload.
- \`try / catch\` keeps it working when storage is blocked (in private browsing, for example).
- \`useToggle\` is a smaller hook: on/off state plus a ready-made \`toggle\` function.

**Try this:** type your name, then press Run again: it's still there.`,
          js: `// Like useState, but survives page reloads
function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initial;
    } catch { return initial; }
  });

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key, value]);

  return [value, setValue];
}

function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn(o => !o);
  return [on, toggle];
}

function App() {
  const [name, setName] = useLocalStorage("name", "");
  const [dark, toggleDark] = useToggle();
  return (
    <div style={{ background: dark ? "#111" : "#fff", color: dark ? "#fff" : "#111", padding: 16 }}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
      <button onClick={toggleDark}>{dark ? "☀️" : "🌙"}</button>
      <p>Hello, {name || "stranger"}!</p>
    </div>
  );
}` },
        { type: "callout", kind: "info", md: "In a real React project you'd use a data-fetching library like **TanStack Query** or a framework like **Next.js** (next course!) instead of hand-written fetch effects. They handle caching, loading states and race conditions for you." },
        { type: "quiz", questions: [
          { q: "When does `useEffect(fn, [])` run?", options: ["Every render", "Once after the first render", "Never", "Before rendering"], answer: 1, explain: "An empty dependency array means no dependencies change, so it only runs on mount." },
          { q: "What is the returned function in an effect for?", options: ["Returning JSX", "Cleanup: clear timers, unsubscribe, etc.", "Error handling", "Nothing"], answer: 1, explain: "React runs it before re-running the effect and on unmount." },
          { q: "What's wrong with this?", code: "useEffect(() => {\n  setCount(count + 1);\n});", lang: "jsx", options: ["Nothing", "Infinite loop: the effect updates state, which re-renders, which runs the effect again", "setCount is undefined", "Effects can't set state"], answer: 1, explain: "No dependency array means it runs after every render, and it causes a render. Loop!" },
          { q: "Custom hook names must start with…", type: "fill", answers: ["use"], explain: "The `use` prefix tells React (and linters) to apply the rules of hooks." },
        ] },
        { type: "challenge", title: "Countdown hook", mode: "react",
          prompt: "Write a custom hook `useCountdown(start)` that returns the current number, decreasing by 1 every **100ms** until it reaches **0** (then stops).\n\nUse it in `App` to render `<h1>{n}</h1>` with `start = 5`, and render `<p className=\"done\">Liftoff!</p>` when it reaches 0.",
          js: `function useCountdown(start) {
  // useState + useEffect with setInterval (don't forget cleanup!)
}

function App() {
  const n = useCountdown(5);
  return (
    <div>
      <h1>{n}</h1>
    </div>
  );
}`,
          tests: [
            { name: "useCountdown is a function", code: "return typeof useCountdown === 'function';" },
            { name: "Starts near 5 and counts down", code: "const a = +document.querySelector('#root h1').textContent; await sleep(250); const b = +document.querySelector('#root h1').textContent; return a >= 1 && b < a;" },
            { name: "Stops at 0 and shows Liftoff!", code: "await sleep(700); return document.querySelector('#root h1').textContent.trim() === '0' && !!document.querySelector('#root .done');" },
            { name: "Never goes below 0", code: "await sleep(300); return document.querySelector('#root h1').textContent.trim() === '0';" },
          ],
          hint: "In the effect: `if (n <= 0) return; const id = setTimeout(() => setN(n - 1), 100); return () => clearTimeout(id);` with `[n]` as dependencies.",
          solution: { js: `function useCountdown(start) {
  const [n, setN] = useState(start);
  useEffect(() => {
    if (n <= 0) return;
    const id = setTimeout(() => setN(n - 1), 100);
    return () => clearTimeout(id);
  }, [n]);
  return n;
}

function App() {
  const n = useCountdown(5);
  return (
    <div>
      <h1>{n}</h1>
      {n === 0 && <p className="done">Liftoff!</p>}
    </div>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "use-ref",
      title: "useRef: DOM Access & Mutable Values",
      summary: "Reach real DOM elements and keep values between renders without re-rendering.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Two jobs, one hook
\`const ref = useRef(initialValue)\` gives you a box \`{ current: initialValue }\` that **stays the same object for the component's whole life**.

1. **Point at a DOM element.** Pass it as \`ref={myRef}\` and React fills in \`myRef.current\` with the real element. You need this to focus inputs, scroll, measure sizes, or play a video.
2. **Remember a value without re-rendering.** Timer IDs, previous values, "has this run yet?" flags.

| | \`useState\` | \`useRef\` |
| --- | --- | --- |
| Changing it re-renders? | ✅ Yes | ❌ No |
| How to update | \`setValue(x)\` | \`ref.current = x\` |
| Use for | Anything shown on screen | Behind-the-scenes values, DOM nodes |` },
        { type: "playground", mode: "react", title: "Refs to DOM elements",
          explain: `- \`useRef(null)\` creates a box whose \`.current\` React fills with the real DOM element once you set \`ref={...}\`.
- \`inputRef.current.focus()\` and \`.select()\` call browser methods on the input directly.
- \`boxRef.current.getBoundingClientRect()\` measures the element's real size on screen.
- Changing a ref doesn't re-render. The measurement shows up because it's saved with \`setSize\`.
- \`resize: "both"\` makes the box resizable by its corner.

**Try this:** resize the box by its corner, then click "Measure the box".`,
          js: `function App() {
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const [size, setSize] = useState("");

  function measure() {
    const r = boxRef.current.getBoundingClientRect();
    setSize(Math.round(r.width) + " × " + Math.round(r.height) + "px");
  }

  return (
    <div>
      <input ref={inputRef} placeholder="Type something…" />{" "}
      <button onClick={() => inputRef.current.focus()}>Focus</button>{" "}
      <button onClick={() => inputRef.current.select()}>Select all</button>

      <div ref={boxRef} style={{ marginTop: 16, padding: 20, background: "#eef", resize: "both", overflow: "auto", width: 200 }}>
        Drag my corner to resize me
      </div>
      <button onClick={measure}>Measure the box</button> {size}
    </div>
  );
}` },
        { type: "text", md: `
## Refs for values that shouldn't trigger a render
A classic case is storing an interval ID so a *different* function can clear it later. In a plain variable it would be reset on every render; in state it would cause pointless re-renders.` },
        { type: "playground", mode: "react", title: "Stopwatch: interval ID in a ref",
          explain: `- \`intervalRef\` stores the interval ID between renders **without** causing a re-render, since nothing on screen depends on it.
- \`start()\` saves the new ID in \`intervalRef.current\`, so \`stop()\`, a different function, can clear that same interval later.
- \`clearInterval\` at the start of \`start()\` prevents two timers running if you click Start twice.
- The \`useEffect\` cleanup stops the timer if the component is removed while running.
- Time is calculated as \`now - startTime\`, so it stays accurate even if a tick runs late.

**Try this:** change the ref to a plain \`let\` variable: Stop stops working.`,
          js: `function Stopwatch() {
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(null);
  const intervalRef = useRef(null);      // survives re-renders, never shown on screen

  function start() {
    setStartTime(Date.now());
    setNow(Date.now());
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => setNow(Date.now()), 10);
  }

  function stop() {
    clearInterval(intervalRef.current);
  }

  // Clean up if the component disappears while running
  useEffect(() => () => clearInterval(intervalRef.current), []);

  const seconds = startTime && now ? (now - startTime) / 1000 : 0;
  return (
    <div>
      <h1>{seconds.toFixed(2)}s</h1>
      <button onClick={start}>Start</button>{" "}
      <button onClick={stop}>Stop</button>
    </div>
  );
}

function App() {
  return <Stopwatch />;
}` },
        { type: "callout", kind: "warn", md: "**Don't read or write `ref.current` during rendering** (in the component body). React can't track it, so the screen won't update. Use refs inside event handlers and effects. If something must appear on screen, it belongs in state." },
        { type: "text", md: `
## Passing refs to your own components
In React 18, a component must be wrapped in \`forwardRef\` to accept a \`ref\` prop and pass it to an inner element. (React 19 lets function components accept \`ref\` as a normal prop, so \`forwardRef\` is no longer needed there.)` },
        { type: "code", lang: "jsx", run: "react", title: "forwardRef (React 18)", code: `
const FancyInput = forwardRef(function FancyInput(props, ref) {
  return <input ref={ref} {...props} style={{ border: "2px solid #7c5cff", padding: 6 }} />;
});

function App() {
  const ref = useRef(null);
  return (
    <div>
      <FancyInput ref={ref} placeholder="I'm a custom input" />
      <button onClick={() => ref.current.focus()}>Focus it</button>
    </div>
  );
}` },
        { type: "quiz", questions: [
          { q: "What happens when you change `ref.current`?", options: ["The component re-renders", "Nothing visible: React doesn't re-render", "React throws an error", "The ref resets to its initial value"], answer: 1, explain: "Refs are a mutable box React doesn't watch. Use state when the UI should update." },
          { q: "How do you connect a ref to a DOM element?", options: ["`<input ref={myRef} />`", "`<input id={myRef} />`", "`myRef = document.querySelector('input')`", "`<input useRef />`"], answer: 0, explain: "Pass the ref object to the `ref` attribute; React sets `myRef.current` to the element." },
          { q: "Where should you store an interval ID that a Stop button needs to clear?", options: ["A `let` variable in the component body", "State, with useState", "A ref, with useRef", "A CSS variable"], answer: 2, explain: "A plain variable resets on each render, and state would re-render for no reason. A ref is perfect." },
          { q: "Why is `inputRef.current` `null` during the very first render?", options: ["It's a bug", "React only attaches the element after it's been created and put on the page", "Refs only work in class components", "You must call `inputRef.init()`"], answer: 1, explain: "The DOM node doesn't exist yet during the first render. Read refs in effects or event handlers." },
        ] },
        { type: "challenge", title: "Focus button & timer", mode: "react",
          prompt: "1. Clicking the **Focus** button should focus the `<input>` (use a ref)\n2. **Start** begins counting: `count` goes up by 1 every **100ms**. Store the interval ID in a ref.\n3. **Stop** stops the counting (the number stays where it is)",
          js: `function App() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <input placeholder="Name" />
      <button className="focus">Focus</button>

      <h2 className="count">{count}</h2>
      <button className="start">Start</button>
      <button className="stop">Stop</button>
    </div>
  );
}`,
          tests: [
            { name: "Focus button focuses the input", code: "document.querySelector('#root .focus').click(); await sleep(30); return document.activeElement === document.querySelector('#root input');" },
            { name: "Start makes the count go up", code: "document.querySelector('#root .start').click(); await sleep(450); return +document.querySelector('#root .count').textContent >= 2;" },
            { name: "Stop freezes the count", code: "document.querySelector('#root .stop').click(); await sleep(30); const a = document.querySelector('#root .count').textContent; await sleep(350); return a === document.querySelector('#root .count').textContent;" },
          ],
          hint: "`const inputRef = useRef(null)` with `<input ref={inputRef} />` and `inputRef.current.focus()`. For the timer: `intervalRef.current = setInterval(() => setCount(c => c + 1), 100)`, and `clearInterval(intervalRef.current)` to stop.",
          solution: { js: `function App() {
  const [count, setCount] = useState(0);
  const inputRef = useRef(null);
  const intervalRef = useRef(null);

  function start() {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => setCount(c => c + 1), 100);
  }

  function stop() {
    clearInterval(intervalRef.current);
  }

  useEffect(() => () => clearInterval(intervalRef.current), []);

  return (
    <div>
      <input ref={inputRef} placeholder="Name" />
      <button className="focus" onClick={() => inputRef.current.focus()}>Focus</button>

      <h2 className="count">{count}</h2>
      <button className="start" onClick={start}>Start</button>
      <button className="stop" onClick={stop}>Stop</button>
    </div>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "use-context",
      title: "useContext: Sharing Data Without Prop Drilling",
      summary: "Make data like the theme or the logged-in user available to any component in the tree.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## The prop drilling problem
Imagine the logged-in user is needed by an avatar deep inside \`App → Layout → Header → Menu → Avatar\`. Passing it through every level as props, even through components that don't use it, is called **prop drilling**. It's tedious and fragile.

## Context in three steps
1. **Create** it: \`const ThemeContext = createContext("light")\` (the argument is the default)
2. **Provide** it high in the tree: \`<ThemeContext.Provider value={theme}>…</ThemeContext.Provider>\`
3. **Use** it anywhere below: \`const theme = useContext(ThemeContext)\`

When the provided \`value\` changes, every component that uses the context re-renders with the new value.` },
        { type: "playground", mode: "react", title: "Theme + auth with context",
          explain: `- \`createContext\` makes a channel for data that any component inside its Provider can read, with no props passed through each level.
- \`<ThemeContext.Provider value={theme}>\` shares the theme, and \`useContext(ThemeContext)\` reads it deep inside \`Avatar\`.
- \`AuthProvider\` holds the user state and shares \`user\`, \`login\` and \`logout\` with everything inside it.
- The custom hook \`useAuth()\` reads that context and throws a clear error if it's used outside the provider.
- \`Header\` passes **no** props, yet \`Avatar\` and \`LoginButton\` still get what they need.

**Try this:** log in, then toggle the theme: both updates reach the nested components.`,
          height: 380, js: `const ThemeContext = createContext("light");
const AuthContext = createContext(null);

// A custom hook gives a nicer API and a helpful error
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = (name) => setUser({ name });
  const logout = () => setUser(null);
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

// --- Deeply nested components: no props passed down! ---
function Avatar() {
  const { user } = useAuth();
  const theme = useContext(ThemeContext);
  return <span style={{ padding: "4px 10px", borderRadius: 99, background: theme === "dark" ? "#444" : "#ddd" }}>
    {user ? "👤 " + user.name : "Guest"}
  </span>;
}

function LoginButton() {
  const { user, login, logout } = useAuth();
  return user
    ? <button onClick={logout}>Log out</button>
    : <button onClick={() => login("Ada")}>Log in as Ada</button>;
}

function Header() {
  return <header style={{ display: "flex", gap: 8, alignItems: "center" }}><Avatar /><LoginButton /></header>;
}

function App() {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={theme}>
      <AuthProvider>
        <div style={{ background: theme === "dark" ? "#111" : "#fff", color: theme === "dark" ? "#eee" : "#111", padding: 16 }}>
          <Header />
          <p>Current theme: {theme}</p>
          <button onClick={() => setTheme(t => (t === "light" ? "dark" : "light"))}>Toggle theme</button>
        </div>
      </AuthProvider>
    </ThemeContext.Provider>
  );
}` },
        { type: "callout", kind: "tip", md: "The **provider + custom hook** pattern (`AuthProvider` + `useAuth()`) is how most real apps and libraries expose context. Components never touch the context object directly." },
        { type: "callout", kind: "warn", md: "Context isn't a replacement for all props. Use it for **truly global** data: theme, current user, language, a shopping cart. Every consumer re-renders when the value changes, so split unrelated data into separate contexts." },
        { type: "callout", kind: "info", md: "**React 19 note:** you can render `<ThemeContext value={theme}>` directly instead of `<ThemeContext.Provider>`, and read context with the new `use(ThemeContext)` API, which (unlike hooks) may be called inside `if` statements. The sandbox runs React 18, so these lessons use `.Provider`." },
        { type: "quiz", questions: [
          { q: "What problem does context mainly solve?", options: ["Slow rendering", "Prop drilling: passing data through many components that don't need it", "Fetching data from APIs", "Styling components"], answer: 1, explain: "Context lets deeply nested components read shared data directly." },
          { q: "What does `useContext(MyContext)` return if there's **no** Provider above the component?", options: ["`undefined` always", "An error is thrown", "The default value passed to `createContext()`", "`null`"], answer: 2, explain: "The `createContext(defaultValue)` argument is used when no provider is found." },
          { q: "When the Provider's `value` changes, what re-renders?", options: ["Nothing", "Only the Provider", "All components that read that context with useContext", "The whole page reloads"], answer: 2, explain: "Every consumer of that context re-renders with the new value." },
          { q: "Which is a **poor** use of context?", options: ["Current theme", "Logged-in user", "The text of one form input used only by its parent", "Selected language"], answer: 2, explain: "Local state used by one or two nearby components should stay local." },
        ] },
        { type: "challenge", title: "Theme switcher with context", mode: "react",
          prompt: "Right now the theme is hard-coded and the toggle does nothing. Using context, **without passing props through** `Header` and `Main`:\n\n1. Create a `ThemeContext` and provide `theme` (`\"light\"` or `\"dark\"`) plus a way to toggle it from `App`\n2. `ThemedBox` reads the theme and renders `className={\"box \" + theme}`\n3. Clicking `ToggleButton` switches between light and dark",
          js: `function ThemedBox() {
  const theme = "light"; // ← read this from context instead
  return <div className={"box " + theme}>I'm a {theme} box</div>;
}

function ToggleButton() {
  return <button className="toggle">Toggle theme</button>;
}

function Header() { return <header><ToggleButton /></header>; }
function Card() { return <section><ThemedBox /></section>; }
function Main() { return <main><Card /></main>; }

function App() {
  return (
    <div>
      <Header />
      <Main />
    </div>
  );
}`,
          tests: [
            { name: "A `ThemeContext` is created with createContext", code: "return typeof ThemeContext !== 'undefined' && !!ThemeContext.Provider;" },
            { name: "Box starts with class \"light\"", code: "return document.querySelector('#root .box').classList.contains('light');" },
            { name: "Clicking the toggle makes it \"dark\"", code: "document.querySelector('#root .toggle').click(); await sleep(50); const b = document.querySelector('#root .box'); return b.classList.contains('dark') && !b.classList.contains('light');" },
            { name: "Clicking again goes back to \"light\"", code: "document.querySelector('#root .toggle').click(); await sleep(50); return document.querySelector('#root .box').classList.contains('light');" },
          ],
          hint: "Provide an object: `<ThemeContext.Provider value={{ theme, toggle }}>`. Then in `ToggleButton`: `const { toggle } = useContext(ThemeContext)`.",
          solution: { js: `const ThemeContext = createContext({ theme: "light", toggle: () => {} });

function ThemedBox() {
  const { theme } = useContext(ThemeContext);
  return <div className={"box " + theme}>I'm a {theme} box</div>;
}

function ToggleButton() {
  const { toggle } = useContext(ThemeContext);
  return <button className="toggle" onClick={toggle}>Toggle theme</button>;
}

function Header() { return <header><ToggleButton /></header>; }
function Card() { return <section><ThemedBox /></section>; }
function Main() { return <main><Card /></main>; }

function App() {
  const [theme, setTheme] = useState("light");
  const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));
  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      <div>
        <Header />
        <Main />
      </div>
    </ThemeContext.Provider>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "use-reducer",
      title: "useReducer: Managing Complex State",
      summary: "Move state update logic into one pure function driven by actions.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## When useState gets messy
When a component has many related pieces of state and many ways to change them, the update logic gets scattered across event handlers. **useReducer** collects it all in one place:

\`const [state, dispatch] = useReducer(reducer, initialState);\`

- A **reducer** is a pure function: \`(state, action) => newState\`
- An **action** is a plain object describing *what happened*, usually \`{ type: "added", ...data }\`
- Calling \`dispatch(action)\` runs the reducer and re-renders with the result

Event handlers just say *what happened*; the reducer decides *how state changes*.` },
        { type: "playground", mode: "react", title: "Todo list with a reducer",
          explain: `- \`useReducer(reducer, initialState)\` keeps all the todo state in one place and gives you \`dispatch\`.
- Components describe **what happened** with \`dispatch({ type: "added", text })\`; the reducer decides how the state changes.
- Each \`case\` returns a **new** state object using spread, never changing the old one.
- \`default\` throws on unknown actions, which catches typos early.
- \`visible\` is computed from the state and the filter on each render, and the JSON at the bottom shows the whole state live.

**Try this:** add a todo, tick it, and watch the state JSON change.`,
          height: 400, js: `const initialState = { todos: [], filter: "all", nextId: 1 };

function reducer(state, action) {
  switch (action.type) {
    case "added":
      return {
        ...state,
        nextId: state.nextId + 1,
        todos: [...state.todos, { id: state.nextId, text: action.text, done: false }],
      };
    case "toggled":
      return { ...state, todos: state.todos.map(t => (t.id === action.id ? { ...t, done: !t.done } : t)) };
    case "deleted":
      return { ...state, todos: state.todos.filter(t => t.id !== action.id) };
    case "filterChanged":
      return { ...state, filter: action.filter };
    case "clearedDone":
      return { ...state, todos: state.todos.filter(t => !t.done) };
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [text, setText] = useState("");

  const visible = state.todos.filter(t =>
    state.filter === "all" ? true : state.filter === "done" ? t.done : !t.done
  );

  return (
    <div>
      <form onSubmit={e => { e.preventDefault(); if (text.trim()) dispatch({ type: "added", text }); setText(""); }}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="New todo" />
        <button>Add</button>
      </form>
      <p>
        {["all", "active", "done"].map(f => (
          <button key={f} onClick={() => dispatch({ type: "filterChanged", filter: f })}
            style={{ fontWeight: state.filter === f ? "bold" : "normal", marginRight: 4 }}>{f}</button>
        ))}
        <button onClick={() => dispatch({ type: "clearedDone" })}>Clear done</button>
      </p>
      <ul>
        {visible.map(t => (
          <li key={t.id}>
            <label style={{ textDecoration: t.done ? "line-through" : "none" }}>
              <input type="checkbox" checked={t.done} onChange={() => dispatch({ type: "toggled", id: t.id })} /> {t.text}
            </label>{" "}
            <button onClick={() => dispatch({ type: "deleted", id: t.id })}>✕</button>
          </li>
        ))}
      </ul>
      <pre style={{ fontSize: 11, background: "#f4f4f8", padding: 8 }}>{JSON.stringify(state, null, 1)}</pre>
    </div>
  );
}` },
        { type: "text", md: `
## Why reducers are great
- **Testable:** a reducer is a plain function. Call it with a state and an action and check the result, with no React needed.
- **Predictable:** every change goes through one function, so bugs are easy to trace.
- **Scales well:** combine \`useReducer\` with \`useContext\` and you have a mini Redux, sharing \`state\` and \`dispatch\` with the whole app.

| Use \`useState\` when… | Use \`useReducer\` when… |
| --- | --- |
| State is a few independent values | State is an object with related fields |
| Updates are simple | Many different actions update it |
| Logic lives in one or two handlers | You want the logic in one testable place |` },
        { type: "callout", kind: "warn", md: "Reducers must be **pure**: no mutations, API calls, random values or timers inside. Always return a **new** object (with spread) instead of changing `state`." },
        { type: "quiz", questions: [
          { q: "What does `useReducer` return?", options: ["`[state, setState]`", "`[state, dispatch]`", "`{ state, reducer }`", "Just the state"], answer: 1, explain: "You get the current state and a `dispatch` function to send actions." },
          { q: "Which reducer is correct?", code: "// A\ncase \"inc\": state.count++; return state;\n// B\ncase \"inc\": return { ...state, count: state.count + 1 };", lang: "js", options: ["A", "B", "Both", "Neither"], answer: 1, explain: "A mutates and returns the same object, so React sees no change. B returns a new object." },
          { q: "What is an action, typically?", options: ["A function", "A plain object like `{ type: \"added\", text }`", "A React component", "A promise"], answer: 1, explain: "Actions describe what happened. The `type` field is the convention." },
          { q: "Which is allowed inside a reducer?", options: ["`fetch()` calls", "`Math.random()`", "Computing new state from the old state and the action", "`setTimeout`"], answer: 2, explain: "Reducers must be pure: same inputs, same output, no side effects." },
        ] },
        { type: "challenge", title: "Shopping cart reducer", mode: "react",
          prompt: "The UI is already wired up. Write the **pure** `cartReducer(state, action)` where state is `{ items: [{ id, name, price, qty }] }`:\n\n- `{ type: \"add\", item }`: if the item is already in the cart, increase its `qty` by 1; otherwise add it with `qty: 1`\n- `{ type: \"remove\", id }`: remove that item completely\n- `{ type: \"clear\" }`: empty the cart\n- any other action: return `state` unchanged\n\n**Never mutate** `state`. The tests check!",
          js: `function cartReducer(state, action) {
  switch (action.type) {
    // your cases here
    default:
      return state;
  }
}

const PRODUCTS = [
  { id: 1, name: "Pen", price: 2 },
  { id: 2, name: "Notebook", price: 5 },
];

function App() {
  const [cart, dispatch] = useReducer(cartReducer, { items: [] });
  const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return (
    <div>
      {PRODUCTS.map(p => (
        <button key={p.id} onClick={() => dispatch({ type: "add", item: p })}>Add {p.name}</button>
      ))}
      <ul>
        {cart.items.map(i => (
          <li key={i.id}>
            {i.name} × {i.qty}{" "}
            <button onClick={() => dispatch({ type: "remove", id: i.id })}>remove</button>
          </li>
        ))}
      </ul>
      <p className="total">Total: \${total.toFixed(2)}</p>
      <button onClick={() => dispatch({ type: "clear" })}>Clear cart</button>
    </div>
  );
}`,
          tests: [
            { name: "Adding a new item gives qty 1", code: "const s = cartReducer({ items: [] }, { type: 'add', item: { id: 1, name: 'Pen', price: 2 } }); return s.items.length === 1 && s.items[0].qty === 1 && s.items[0].name === 'Pen';" },
            { name: "Adding an existing item increases qty (without mutating)", code: "const item = Object.freeze({ id: 1, name: 'Pen', price: 2, qty: 1 }); const s0 = Object.freeze({ items: Object.freeze([item]) }); const s = cartReducer(s0, { type: 'add', item: { id: 1, name: 'Pen', price: 2 } }); return s !== s0 && s.items.length === 1 && s.items[0].qty === 2 && item.qty === 1;" },
            { name: "remove deletes the item", code: "const s0 = Object.freeze({ items: Object.freeze([{ id: 1, name: 'Pen', price: 2, qty: 3 }, { id: 2, name: 'Book', price: 5, qty: 1 }]) }); const s = cartReducer(s0, { type: 'remove', id: 1 }); return s.items.length === 1 && s.items[0].id === 2 && s0.items.length === 2;" },
            { name: "clear empties the cart", code: "const s = cartReducer({ items: [{ id: 1, name: 'Pen', price: 2, qty: 1 }] }, { type: 'clear' }); return Array.isArray(s.items) && s.items.length === 0;" },
            { name: "UI: two clicks on \"Add Pen\" show Total: $4.00", code: "const b = [...document.querySelectorAll('#root button')].find(x => x.textContent === 'Add Pen'); b.click(); await sleep(30); b.click(); await sleep(50); return document.querySelector('#root .total').textContent.includes('4.00');" },
          ],
          hint: "For add: `const exists = state.items.some(i => i.id === action.item.id)`. If it exists: `items: state.items.map(i => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i)`. Otherwise: `items: [...state.items, { ...action.item, qty: 1 }]`.",
          solution: { js: `function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const exists = state.items.some(i => i.id === action.item.id);
      return {
        ...state,
        items: exists
          ? state.items.map(i => (i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i))
          : [...state.items, { ...action.item, qty: 1 }],
      };
    }
    case "remove":
      return { ...state, items: state.items.filter(i => i.id !== action.id) };
    case "clear":
      return { ...state, items: [] };
    default:
      return state;
  }
}

const PRODUCTS = [
  { id: 1, name: "Pen", price: 2 },
  { id: 2, name: "Notebook", price: 5 },
];

function App() {
  const [cart, dispatch] = useReducer(cartReducer, { items: [] });
  const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return (
    <div>
      {PRODUCTS.map(p => (
        <button key={p.id} onClick={() => dispatch({ type: "add", item: p })}>Add {p.name}</button>
      ))}
      <ul>
        {cart.items.map(i => (
          <li key={i.id}>
            {i.name} × {i.qty}{" "}
            <button onClick={() => dispatch({ type: "remove", id: i.id })}>remove</button>
          </li>
        ))}
      </ul>
      <p className="total">Total: \${total.toFixed(2)}</p>
      <button onClick={() => dispatch({ type: "clear" })}>Clear cart</button>
    </div>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "performance-hooks",
      title: "useMemo, useCallback & memo",
      summary: "Skip unnecessary work: cache expensive calculations, functions and component renders.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Why does React re-render?
When a component's state changes, React re-renders **it and all of its children**. Usually this is fast and totally fine. But if a child is expensive, or a calculation is slow, you can tell React to skip work:

| Tool | Caches | Use when |
| --- | --- | --- |
| \`memo(Component)\` | A component's rendered output | Its props usually stay the same while the parent re-renders |
| \`useMemo(() => value, deps)\` | A **calculated value** | The calculation is slow, or the result is passed to a \`memo\` child |
| \`useCallback(fn, deps)\` | A **function** | You pass the function to a \`memo\` child or use it in an effect's deps |

\`memo\` compares props with \`Object.is\`. Objects, arrays and functions are **new on every render** unless you keep them with \`useMemo\`/\`useCallback\`. That's why the three work as a team.` },
        { type: "playground", mode: "react", title: "Watch the console: who re-renders?",
          explain: `- \`memo(Child)\` skips re-rendering \`Child\` when its props haven't changed.
- A function created during render is **new every time**, so \`handleNoCallback\` looks like a changed prop and that child always re-renders.
- \`useCallback(fn, [])\` returns the **same** function each render, so the memoized child can skip.
- \`useMemo\` computes the 1000 primes once and reuses the result instead of recalculating on every render.
- The console logs show who re-rendered.

**Try this:** open the console, toggle the theme, and see which child logs.`,
          height: 360, js: `const Child = memo(function Child({ onClick, label }) {
  console.log("render:", label);
  return <button onClick={onClick} style={{ display: "block", margin: "6px 0" }}>{label}</button>;
});

function App() {
  const [count, setCount] = useState(0);
  const [dark, setDark] = useState(false);

  // A new function on every render → breaks memo
  const handleNoCallback = () => setCount(c => c + 1);
  // The same function every render → memo works
  const handleCallback = useCallback(() => setCount(c => c + 1), []);

  // Expensive calculation, computed once
  const primes = useMemo(() => {
    console.log("computing primes…");
    const out = [];
    for (let n = 2; out.length < 1000; n++) if (out.every(p => n % p)) out.push(n);
    return out;
  }, []);

  return (
    <div style={{ background: dark ? "#222" : "#fff", color: dark ? "#fff" : "#000", padding: 12 }}>
      <p>Count: {count} · the 1000th prime is {primes[999]}</p>
      <Child onClick={handleNoCallback} label="Without useCallback" />
      <Child onClick={handleCallback} label="With useCallback" />
      <button onClick={() => setDark(d => !d)}>Toggle theme</button>
      <p><small>Toggle the theme: only the child <b>without</b> useCallback logs a re-render, and primes are never recomputed.</small></p>
    </div>
  );
}` },
        { type: "callout", kind: "warn", md: "**Don't memoize everything.** Each `useMemo`/`useCallback` adds code and memory. Measure first (the React DevTools Profiler shows slow renders) and optimize what's actually slow. The new **React Compiler** can add this memoization automatically at build time." },
        { type: "quiz", questions: [
          { q: "What does `useMemo(() => compute(a), [a])` do?", options: ["Runs `compute` on every render", "Caches the result and only recomputes when `a` changes", "Caches the function itself", "Makes the component render less often"], answer: 1, explain: "useMemo caches a value between renders until a dependency changes." },
          { q: "What does `useCallback(fn, deps)` cache?", options: ["The function's return value", "The function itself (same identity between renders)", "The component", "The props"], answer: 1, explain: "`useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`." },
          { q: "A `memo` child still re-renders every time. Its props are `items={list.filter(...)}`. Why?", options: ["memo is broken", "`filter` creates a new array each render, so the props are never equal", "Arrays can't be props", "memo only works with strings"], answer: 1, explain: "Wrap the filtered array in `useMemo` so its identity stays stable." },
          { q: "When should you reach for these tools?", options: ["Always, on every component", "Never", "When you've noticed or measured a real performance problem", "Only in class components"], answer: 2, explain: "They're optimizations: use them where they make a measurable difference." },
        ] },
        { type: "challenge", title: "Stop the wasted work", mode: "react",
          prompt: "Clicking 👍 currently re-runs the expensive `filterProducts` **and** re-renders `ProductList`, even though the search didn't change. (The counters `window.filterRuns` and `window.listRenders` track this.)\n\n1. Use `useMemo` so `filterProducts` only runs when `query` changes\n2. Wrap `ProductList` in `memo` so it skips re-rendering when its props are unchanged\n\nSearching must still work!",
          js: `window.filterRuns = 0;
window.listRenders = 0;
const PRODUCTS = Array.from({ length: 200 }, (_, i) => ({ id: i, name: "Product " + i }));

function filterProducts(items, query) {
  window.filterRuns++;
  return items.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
}

function ProductList({ items }) {
  window.listRenders++;
  return <ul>{items.slice(0, 5).map(p => <li key={p.id}>{p.name}</li>)}</ul>;
}

function App() {
  const [query, setQuery] = useState("");
  const [likes, setLikes] = useState(0);
  const visible = filterProducts(PRODUCTS, query);

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search" />
      <button onClick={() => setLikes(likes + 1)}>👍 {likes}</button>
      <p className="count">{visible.length} results</p>
      <ProductList items={visible} />
    </div>
  );
}`,
          tests: [
            { name: "Clicking 👍 doesn't re-run filterProducts", code: "const before = window.filterRuns; const b = document.querySelector('#root button'); b.click(); await sleep(40); b.click(); await sleep(40); return b.textContent.includes('2') && window.filterRuns === before;" },
            { name: "Clicking 👍 doesn't re-render ProductList", code: "const before = window.listRenders; document.querySelector('#root button').click(); await sleep(40); return window.listRenders === before;" },
            { name: "Searching still filters (\"Product 1\" → 111 results)", code: "const runs = window.filterRuns; const i = document.querySelector('#root input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'Product 1'); i.dispatchEvent(new Event('input', { bubbles: true })); await sleep(60); return document.querySelector('#root .count').textContent.startsWith('111') && window.filterRuns > runs;" },
          ],
          hint: "`const visible = useMemo(() => filterProducts(PRODUCTS, query), [query]);` and `const ProductList = memo(function ProductList({ items }) { ... });`",
          solution: { js: `window.filterRuns = 0;
window.listRenders = 0;
const PRODUCTS = Array.from({ length: 200 }, (_, i) => ({ id: i, name: "Product " + i }));

function filterProducts(items, query) {
  window.filterRuns++;
  return items.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
}

const ProductList = memo(function ProductList({ items }) {
  window.listRenders++;
  return <ul>{items.slice(0, 5).map(p => <li key={p.id}>{p.name}</li>)}</ul>;
});

function App() {
  const [query, setQuery] = useState("");
  const [likes, setLikes] = useState(0);
  const visible = useMemo(() => filterProducts(PRODUCTS, query), [query]);

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search" />
      <button onClick={() => setLikes(likes + 1)}>👍 {likes}</button>
      <p className="count">{visible.length} results</p>
      <ProductList items={visible} />
    </div>
  );
}` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "modern-hooks",
      title: "useTransition, useDeferredValue, useId & React 19",
      summary: "Keep the UI responsive during heavy updates, generate accessible IDs, and preview React 19's new hooks.",
      minutes: 18,
      blocks: [
        { type: "text", md: `
## Urgent vs. non-urgent updates
Typing into an input is **urgent**: it must feel instant. Re-rendering a huge filtered list is **not urgent**: it can lag a little. React 18's concurrent features let you mark updates as non-urgent so React can interrupt them and keep the page responsive.

- \`useDeferredValue(value)\` gives you a "lagging" copy of a value. Render the slow part with the deferred copy.
- \`useTransition()\` returns \`[isPending, startTransition]\`. Wrap a state update in \`startTransition\` to mark it non-urgent, and use \`isPending\` to show a hint.

Try typing fast in the box below with the checkbox off, then on:` },
        { type: "playground", mode: "react", title: "useDeferredValue: responsive typing",
          explain: `- \`SlowItem\` deliberately wastes time, and 200 of them make the list slow to render.
- \`useDeferredValue(text)\` gives a copy of \`text\` that's allowed to **lag behind**, so typing in the input stays instant.
- \`memo(SlowList)\` lets React skip the slow list while the deferred value hasn't changed yet; without it, the deferred value can't help.
- \`isStale\` is true while the list shows old text, and the list fades to show it's catching up.

**Try this:** untick the checkbox and type fast: the input itself starts to stutter.`,
          height: 380, js: `function SlowItem({ text }) {
  const start = performance.now();
  while (performance.now() - start < 0.5) {} // pretend this item is expensive
  return <li>Result for "{text}"</li>;
}

// memo is essential: it lets React skip this list while the deferred value is unchanged
const SlowList = memo(function SlowList({ text }) {
  const items = [];
  for (let i = 0; i < 200; i++) items.push(<SlowItem key={i} text={text} />);
  return <ul style={{ maxHeight: 160, overflow: "auto" }}>{items}</ul>;
});

function App() {
  const [text, setText] = useState("");
  const [useDeferred, setUseDeferred] = useState(true);
  const deferredText = useDeferredValue(text);
  const listText = useDeferred ? deferredText : text;
  const isStale = text !== listText;

  return (
    <div>
      <label><input type="checkbox" checked={useDeferred} onChange={e => setUseDeferred(e.target.checked)} /> use useDeferredValue</label>
      <p><input value={text} onChange={e => setText(e.target.value)} placeholder="Type fast here…" /></p>
      <div style={{ opacity: isStale ? 0.5 : 1, transition: "opacity .2s" }}>
        <SlowList text={listText} />
      </div>
    </div>
  );
}` },
        { type: "playground", mode: "react", title: "useTransition: tabs that don't freeze",
          explain: `- The "posts" tab is slow on purpose (about 300ms of work).
- \`startTransition(() => setTab(next))\` marks the tab change as **non-urgent**, so React keeps the buttons clickable while it renders.
- \`isPending\` is true during the transition; the code shows "loading…" and dims the content.
- If you click another tab mid-render, React drops the slow render and shows your latest choice.

**Try this:** replace \`startTransition(() => setTab(next))\` with just \`setTab(next)\` and click posts → contact quickly.`,
          height: 340, js: `function SlowTab() {
  const items = [];
  for (let i = 0; i < 300; i++) {
    const start = performance.now();
    while (performance.now() - start < 1) {} // ~300ms of "work"
    items.push(<li key={i}>Post #{i + 1}</li>);
  }
  return <ul style={{ maxHeight: 150, overflow: "auto" }}>{items}</ul>;
}

function App() {
  const [tab, setTab] = useState("about");
  const [isPending, startTransition] = useTransition();

  function selectTab(next) {
    startTransition(() => setTab(next));   // non-urgent: UI stays clickable
  }

  return (
    <div>
      {["about", "posts", "contact"].map(t => (
        <button key={t} onClick={() => selectTab(t)}
          style={{ fontWeight: tab === t ? "bold" : "normal", marginRight: 6 }}>{t}</button>
      ))}
      {isPending && <span> ⏳ loading…</span>}
      <div style={{ opacity: isPending ? 0.6 : 1, marginTop: 10 }}>
        {tab === "about" && <p>Click "posts" (slow), then quickly click "contact". It responds immediately.</p>}
        {tab === "posts" && <SlowTab />}
        {tab === "contact" && <p>📧 hello@example.com</p>}
      </div>
    </div>
  );
}` },
        { type: "text", md: `
## useId: unique, stable IDs
Labels and ARIA attributes need matching IDs. Hard-coding \`id="email"\` breaks when a component is rendered twice. \`useId()\` generates a unique ID per component instance, and it matches between server and client rendering too (important for Next.js).` },
        { type: "code", lang: "jsx", run: "react", code: `
function PasswordField() {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>Password</label>{" "}
      <input id={id} type="password" aria-describedby={id + "-hint"} />
      <p id={id + "-hint"}><small>At least 8 characters</small></p>
    </div>
  );
}

function App() {
  return <><PasswordField /><PasswordField /></>;   // each gets its own ID
}` },
        { type: "text", md: `
## A preview of React 19's new hooks
React 19 adds hooks built around **forms and async actions**. They're used heavily with Next.js Server Actions. (This sandbox runs React 18.3, so these are shown as reference code.)

| Hook / API | What it does |
| --- | --- |
| \`use(promiseOrContext)\` | Reads a promise (suspends until it resolves) or a context. Unlike hooks, it can be called conditionally |
| \`useActionState(action, initial)\` | Runs a form action and tracks its result + pending state: \`[state, formAction, isPending]\` |
| \`useFormStatus()\` | From \`react-dom\`: lets a button inside a \`<form>\` know whether that form is submitting |
| \`useOptimistic(state, updateFn)\` | Shows an optimistic result immediately while the real request is still in flight |` },
        { type: "code", lang: "jsx", run: null, title: "React 19: form with useActionState + useFormStatus + useOptimistic", code: `
import { useActionState, useOptimistic } from "react";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();          // knows about the parent <form>
  return <button disabled={pending}>{pending ? "Sending…" : "Send"}</button>;
}

export default function Guestbook({ messages, sendMessage }) {
  const [optimistic, addOptimistic] = useOptimistic(
    messages,
    (current, text) => [...current, { text, sending: true }]
  );

  const [error, formAction] = useActionState(async (prevError, formData) => {
    const text = formData.get("text");
    addOptimistic(text);                         // show it right away
    try {
      await sendMessage(text);                   // e.g. a Next.js Server Action
      return null;
    } catch (e) {
      return "Failed to send";                   // becomes the new state
    }
  }, null);

  return (
    <form action={formAction}>
      <ul>{optimistic.map((m, i) => <li key={i}>{m.text} {m.sending && "(sending…)"}</li>)}</ul>
      <input name="text" />
      <SubmitButton />
      {error && <p role="alert">{error}</p>}
    </form>
  );
}` },
        { type: "text", md: `
## 🧰 Hooks cheat sheet
| Hook | Use it to… |
| --- | --- |
| \`useState\` | Store values that change and update the UI |
| \`useReducer\` | Manage complex state with actions and a pure reducer |
| \`useEffect\` | Sync with outside systems after render (fetch, timers, subscriptions) |
| \`useLayoutEffect\` | Like useEffect, but runs before the browser paints (measure DOM, avoid flicker) |
| \`useRef\` | Access DOM nodes; keep values without re-rendering |
| \`useContext\` | Read shared data without prop drilling |
| \`useMemo\` / \`useCallback\` | Cache values / functions between renders |
| \`useTransition\` / \`useDeferredValue\` | Keep the UI responsive during heavy updates |
| \`useId\` | Generate unique IDs for accessibility attributes |
| \`useImperativeHandle\` | Customize what a parent sees through a ref |
| \`useSyncExternalStore\` | Subscribe to an external store (browser APIs, state libraries) |
| \`use\` · \`useActionState\` · \`useFormStatus\` · \`useOptimistic\` | React 19: async data and form actions |

**The two rules of hooks:** only call hooks at the **top level** (not in loops, conditions or nested functions), and only call them from **React components or custom hooks**.` },
        { type: "quiz", questions: [
          { q: "You have a search box that filters a huge, slow list. Which hook keeps typing smooth?", options: ["`useMemo`", "`useDeferredValue`", "`useRef`", "`useId`"], answer: 1, explain: "Render the slow list with the deferred value; the input updates urgently with the real value." },
          { q: "What does `isPending` from `useTransition()` tell you?", options: ["A fetch request is loading", "A non-urgent update started with startTransition hasn't finished rendering yet", "The component is unmounting", "A promise was rejected"], answer: 1, explain: "Use it to dim stale UI or show a spinner while the transition renders." },
          { q: "Why use `useId()` instead of `id=\"email\"`?", options: ["It's shorter", "Hard-coded IDs clash when a component renders more than once", "IDs aren't allowed in JSX", "It improves CSS performance"], answer: 1, explain: "useId gives each instance its own unique, stable ID, which also matches between server and client." },
          { q: "Which React 19 hook lets a submit button know its form is submitting?", options: ["`useActionState`", "`useOptimistic`", "`useFormStatus`", "`use`"], answer: 2, explain: "`useFormStatus()` (from react-dom) reads the status of the parent `<form>`." },
          { q: "Which breaks the rules of hooks?", code: "function Profile({ user }) {\n  if (!user) return null;\n  const [tab, setTab] = useState(\"info\");\n  ...\n}", lang: "jsx", options: ["Nothing, it's fine", "The hook is called after an early return, so it's conditional", "useState needs no argument", "Props can't be destructured"], answer: 1, explain: "On renders where `user` is missing the hook is skipped, which changes the hook order. Call all hooks before any early return." },
        ] },
        { type: "challenge", title: "Accessible fields with useId", mode: "react",
          prompt: "The `Field` component is rendered twice, but its `<label>` isn't connected to its `<input>`. Use `useId()` so that:\n\n1. Each label's `htmlFor` matches its own input's `id`\n2. The two fields get **different** IDs\n3. Clicking a label focuses its input",
          js: `function Field({ label, type = "text" }) {
  // use useId() to connect the label and the input
  return (
    <div>
      <label>{label}</label>{" "}
      <input type={type} />
    </div>
  );
}

function App() {
  return (
    <form>
      <Field label="Email" type="email" />
      <Field label="Password" type="password" />
    </form>
  );
}`,
          tests: [
            { name: "Each label points at an input", code: "const ls = [...document.querySelectorAll('#root label')]; return ls.length === 2 && ls.every(l => l.htmlFor && document.getElementById(l.htmlFor) && document.getElementById(l.htmlFor).tagName === 'INPUT');" },
            { name: "The two inputs have different IDs", code: "const ids = [...document.querySelectorAll('#root input')].map(i => i.id); return ids.length === 2 && ids[0] && ids[0] !== ids[1];" },
            { name: "IDs come from useId (not hard-coded)", code: "return [...document.querySelectorAll('#root input')].every(i => /^:r/.test(i.id));" },
            { name: "Clicking the second label focuses the password input", code: "document.querySelectorAll('#root label')[1].click(); await sleep(30); return document.activeElement === document.querySelectorAll('#root input')[1];" },
          ],
          hint: "Inside `Field`: `const id = useId();` then `<label htmlFor={id}>` and `<input id={id} />`.",
          solution: { js: `function Field({ label, type = "text" }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{label}</label>{" "}
      <input id={id} type={type} />
    </div>
  );
}

function App() {
  return (
    <form>
      <Field label="Email" type="email" />
      <Field label="Password" type="password" />
    </form>
  );
}` } },
      ],
    },
  ],
});
