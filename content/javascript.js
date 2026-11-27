addCourse({
  id: "js",
  title: "JavaScript Essentials",
  short: "JavaScript",
  icon: "JS",
  color: "#f7df1e",
  textColor: "#1a1a1a",
  level: "Beginner → Intermediate",
  description: "The language of the web. Variables, logic, functions, arrays, objects, the DOM and async code.",
  intro: "JavaScript makes web pages **interactive**, and with Node.js it runs on servers too. It's the one language you need for the entire full-stack path. Every example here runs live: open the console output on the right and experiment freely.",
  lessons: [
    /* ------------------------------------------------------------ */
    {
      id: "variables",
      title: "Variables, Types & Operators",
      summary: "Store values with let and const, and learn JavaScript's data types.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Declaring variables
A variable is a named box that holds a value.

- \`const\` for values that won't be **reassigned** (use this by default)
- \`let\` for values that will change
- \`var\` is the old way. It has confusing scoping rules, so avoid it in modern code.` },
        { type: "playground", mode: "js", title: "Variables",
          explain: `- \`const\` creates a variable that can't be reassigned; \`let\` creates one that can (\`age = age + 1\`).
- \`console.log\` prints values to the console below the code, separated by spaces.
- The template literal (in backticks) inserts values with \`\${...}\`, and you can put any expression inside, like \`age + 1\`.
- The commented-out line shows what happens when you reassign a \`const\`.

**Try this:** remove the \`//\` before \`name = "Grace";\` and press Run to read the error.`,
          js: `const name = "Ada";
let age = 36;
age = age + 1;          // let can be reassigned

console.log(name, "is", age);

// name = "Grace";      // ❌ TypeError: Assignment to constant variable.
// Uncomment the line above and press Run to see the error!

// Template literals use backticks and \${} to insert values
console.log(\`\${name} will be \${age + 1} next year\`);` },
        { type: "text", md: `
## Data types
| Type | Example | Notes |
| --- | --- | --- |
| \`string\` | \`"hello"\`, \`'hi'\` | Text (backticks make template literals) |
| \`number\` | \`42\`, \`3.14\`, \`-7\` | Integers and decimals are the same type |
| \`boolean\` | \`true\`, \`false\` | Yes/no |
| \`undefined\` | \`let x;\` | Declared but no value yet |
| \`null\` | \`let x = null;\` | Intentionally "nothing" |
| \`object\` | \`{ a: 1 }\`, \`[1, 2]\` | Collections (arrays are objects too) |

Use \`typeof\` to check a value's type.

## Operators
- Arithmetic: \`+ - * / % **\`
- Comparison: \`=== !== > < >= <=\`
- Logical: \`&&\` (and), \`||\` (or), \`!\` (not)
- Nullish: \`a ?? b\` gives \`b\` only if \`a\` is \`null\` or \`undefined\`` },
        { type: "callout", kind: "warn", md: "Always use `===` (strict equality), not `==`. The loose `==` converts types first, so `0 == \"\"` is `true` and `\"1\" == 1` is `true`. `===` compares type **and** value." },
        { type: "playground", mode: "js", title: "Types & operators",
          explain: `- \`typeof\` tells you a value's type: \`"string"\`, \`"number"\`, \`"boolean"\`, \`"undefined"\`.
- \`%\` gives the remainder after division and \`**\` raises to a power.
- \`"5" + 3\` is \`"53"\` because \`+\` joins text when one side is a string, but \`*\` always converts to numbers.
- \`===\` compares value **and** type, so \`1 === "1"\` is false; \`==\` converts first, which causes surprises.
- \`??\` uses the fallback only for \`null\`/\`undefined\`; \`&&\` and \`||\` return one of their two values.

**Try this:** change \`input\` to \`0\` and compare \`input ?? "default"\` with \`input || "default"\`.`,
          js: `console.log(typeof "hi", typeof 42, typeof true, typeof undefined);

console.log(10 % 3);        // remainder: 1
console.log(2 ** 10);       // power: 1024
console.log("5" + 3);       // "53": + with a string concatenates!
console.log("5" * 3);       // 15: * converts to number
console.log(1 === "1");     // false
console.log(1 == "1");      // true 😬

const input = null;
console.log(input ?? "default value");
console.log(true && "yes", false || "fallback");` },
        { type: "quiz", questions: [
          { q: "Which keyword should you use by default for a variable that won't be reassigned?", options: ["`var`", "`let`", "`const`", "`static`"], answer: 2, explain: "Use `const` by default, and `let` only when you need to reassign." },
          { q: "What does this log?", code: "console.log(\"2\" + 2);", options: ["4", "\"22\"", "NaN", "Error"], answer: 1, explain: "When either side of `+` is a string, JavaScript concatenates." },
          { q: "What is `typeof null`?", options: ["\"null\"", "\"undefined\"", "\"object\"", "\"number\""], answer: 2, explain: "A famous historical bug in JavaScript: `typeof null` is `\"object\"`." },
          { q: "What does `0 ?? 5` evaluate to?", options: ["0", "5", "null", "false"], answer: 0, explain: "`??` only falls back for `null`/`undefined`. `0` is a real value. (Compare: `0 || 5` gives 5.)" },
        ] },
        { type: "challenge", title: "Shopping total", mode: "js",
          prompt: "1. Create a `const` named `price` with value `25`\n2. Create a `let` named `quantity` with value `3`\n3. Create a `const` named `total` equal to `price * quantity`\n4. Log the message `Total: $75` using a **template literal**",
          js: "// your code here\n",
          tests: [
            { name: "`price` is 25", code: "return typeof price !== 'undefined' && price === 25;" },
            { name: "`quantity` is 3", code: "return typeof quantity !== 'undefined' && quantity === 3;" },
            { name: "`total` is 75", code: "return typeof total !== 'undefined' && total === 75;" },
            { name: "Logs `Total: $75`", code: "return logs.some(l => l.trim() === 'Total: $75');" },
          ],
          hint: "Template literals use backticks. Inside one, `${total}` inserts the value. A `$` placed right before it is just normal text.",
          solution: { js: "const price = 25;\nlet quantity = 3;\nconst total = price * quantity;\nconsole.log(`Total: $${total}`);" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "control-flow",
      title: "Conditionals & Loops",
      summary: "Make decisions with if/else and repeat work with loops.",
      minutes: 13,
      blocks: [
        { type: "text", md: `
## if / else
Run code only when a condition is **truthy**.

**Falsy** values are \`false\`, \`0\`, \`""\`, \`null\`, \`undefined\` and \`NaN\`. Everything else is truthy, including \`"0"\`, \`[]\` and \`{}\`!` },
        { type: "playground", mode: "js", title: "Conditionals",
          explain: `- \`new Date().getHours()\` gets the current hour (0 to 23) from your computer's clock.
- \`if / else if / else\` checks the conditions top to bottom and runs only the **first** one that's true.
- The ternary \`age >= 18 ? "adult" : "minor"\` is a one-line if/else that **produces a value**.
- \`switch\` compares one value against several cases. Listing \`"sat"\` and \`"sun"\` together makes both run the same code.
- \`break\` stops the switch; \`default\` runs when no case matches.

**Try this:** set \`day\` to \`"mon"\`, then remove the \`break\` and see what changes.`,
          js: `const hour = new Date().getHours();

if (hour < 12) {
  console.log("Good morning ☀️");
} else if (hour < 18) {
  console.log("Good afternoon 🌤");
} else {
  console.log("Good evening 🌙");
}

// Ternary: condition ? ifTrue : ifFalse
const age = 20;
const status = age >= 18 ? "adult" : "minor";
console.log(status);

// switch for many fixed cases
const day = "sat";
switch (day) {
  case "sat":
  case "sun":
    console.log("Weekend!");
    break;
  default:
    console.log("Weekday");
}` },
        { type: "text", md: `
## Loops
- \`for\` is the classic counter loop
- \`for...of\` loops over the **values** of an array or string (use this most)
- \`while\` repeats while a condition is true
- \`break\` exits a loop; \`continue\` skips to the next iteration` },
        { type: "playground", mode: "js", title: "Loops",
          explain: `- The \`for\` loop has three parts: start (\`let i = 1\`), keep going while (\`i <= 3\`), and after each lap (\`i++\`).
- \`for...of\` walks through each **value** of the array, so you don't need an index.
- \`while\` repeats as long as its condition is true. \`countdown--\` lowers the number each time, so the loop eventually stops.
- The last line runs only after the loop has finished.

**Try this:** add a fourth fruit to the array; the \`for...of\` loop picks it up automatically.`,
          js: `for (let i = 1; i <= 3; i++) {
  console.log("Lap", i);
}

const fruits = ["🍎", "🍌", "🍇"];
for (const fruit of fruits) {
  console.log("I like", fruit);
}

let countdown = 3;
while (countdown > 0) {
  console.log(countdown + "...");
  countdown--;
}
console.log("Liftoff 🚀");` },
        { type: "callout", kind: "warn", md: "Careful with infinite loops: `while (true) {}` with no `break` will freeze the page. If that happens, reload the tab." },
        { type: "quiz", questions: [
          { q: "Which of these is **truthy**?", options: ["`0`", "`\"\"`", "`[]`", "`null`"], answer: 2, explain: "An empty array is an object, and all objects are truthy." },
          { q: "What does this log?", code: "for (let i = 0; i < 5; i++) {\n  if (i === 3) break;\n  console.log(i);\n}", options: ["0 1 2", "0 1 2 3", "0 1 2 4", "1 2 3"], answer: 0, explain: "`break` exits the loop when i is 3, before logging it." },
          { q: "Best loop for going through every item in an array?", options: ["`for...of`", "`for...in`", "`while`", "`do...while`"], answer: 0, explain: "`for...of` gives you each value directly. (`for...in` gives keys, and is meant for objects.)" },
        ] },
        { type: "challenge", title: "FizzBuzz", mode: "js",
          prompt: "The classic interview warm-up! Write a function `fizzBuzz(n)` that **returns** (not logs):\n\n- `\"FizzBuzz\"` if n is divisible by both 3 and 5\n- `\"Fizz\"` if divisible by 3\n- `\"Buzz\"` if divisible by 5\n- otherwise the number itself",
          js: "function fizzBuzz(n) {\n  // your code here\n}\n\nfor (let i = 1; i <= 15; i++) console.log(fizzBuzz(i));",
          tests: [
            { name: "fizzBuzz(3) is \"Fizz\"", code: "return fizzBuzz(3) === 'Fizz';" },
            { name: "fizzBuzz(10) is \"Buzz\"", code: "return fizzBuzz(10) === 'Buzz';" },
            { name: "fizzBuzz(15) is \"FizzBuzz\"", code: "return fizzBuzz(15) === 'FizzBuzz' && fizzBuzz(30) === 'FizzBuzz';" },
            { name: "fizzBuzz(7) is 7", code: "return fizzBuzz(7) === 7 || fizzBuzz(7) === '7';" },
          ],
          hint: "Use `%`: `n % 3 === 0` means divisible by 3. Check the FizzBuzz case **first**.",
          solution: { js: "function fizzBuzz(n) {\n  if (n % 15 === 0) return \"FizzBuzz\";\n  if (n % 3 === 0) return \"Fizz\";\n  if (n % 5 === 0) return \"Buzz\";\n  return n;\n}\n\nfor (let i = 1; i <= 15; i++) console.log(fizzBuzz(i));" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "functions",
      title: "Functions & Scope",
      summary: "Package reusable logic with function declarations and arrow functions.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Three ways to write a function
A function takes **parameters**, does some work and can **return** a value.` },
        { type: "playground", mode: "js", title: "Functions",
          explain: `- A **function declaration** (\`function greet\`) can be called anywhere in its scope; \`return\` sends a value back.
- A **function expression** stores a function in a variable (\`const square = function...\`).
- **Arrow functions** are shorter: with no braces, the value after \`=>\` is returned automatically (\`(a, b) => a + b\`).
- With one parameter the parentheses are optional (\`n => n * 2\`).
- \`msg = "hey"\` is a **default parameter**, used when no argument is passed, so \`shout()\` gives \`"HEY!"\`.

**Try this:** write your own arrow function \`triple\` and log \`triple(7)\`.`,
          js: `// 1. Function declaration
function greet(name) {
  return "Hello, " + name + "!";
}

// 2. Function expression
const square = function (x) {
  return x * x;
};

// 3. Arrow function (modern, concise)
const add = (a, b) => a + b;          // implicit return
const double = n => n * 2;            // one param: parens optional
const shout = (msg = "hey") => {      // default parameter
  const loud = msg.toUpperCase();
  return loud + "!";
};

console.log(greet("Ada"));
console.log(square(4), add(2, 3), double(21));
console.log(shout(), shout("hello"));` },
        { type: "text", md: `
## Scope
Variables declared with \`let\`/\`const\` live inside the **block** \`{ }\` they're declared in. Inner code can see outer variables, but not the other way round.

## Closures
A function **remembers** the variables from where it was created, even after the outer function has finished. This is called a *closure*, and it's how private state works in JavaScript (and how React hooks work under the hood).` },
        { type: "playground", mode: "js", title: "Closures",
          explain: `- \`makeCounter\` creates a private \`count\` and returns an inner function that still **remembers** it. That memory is a closure.
- Each call to \`makeCounter()\` makes a brand-new \`count\`, so \`counterA\` and \`counterB\` count separately.
- Nothing outside can change \`count\` directly; only the returned function can.
- \`applyTwice\` takes a function as an argument and calls it twice: functions are values you can pass around.

**Try this:** call \`counterB()\` two more times and log it: it continues from its own number, not from counterA's.`,
          js: `function makeCounter() {
  let count = 0;               // private to this counter
  return () => {
    count++;
    return count;
  };
}

const counterA = makeCounter();
const counterB = makeCounter();
console.log(counterA(), counterA(), counterA()); // 1 2 3
console.log(counterB());                          // 1: separate state!

// Functions are values: pass them to other functions
const applyTwice = (fn, x) => fn(fn(x));
console.log(applyTwice(n => n + 10, 1));          // 21` },
        { type: "callout", kind: "tip", md: "A function that takes or returns another function is a **higher-order function**. Array methods like `map` and `filter` (next lesson) are higher-order functions." },
        { type: "quiz", questions: [
          { q: "What does this return?", code: "const f = (a, b = 2) => a * b;\nf(5);", options: ["5", "10", "undefined", "NaN"], answer: 1, explain: "`b` defaults to 2, so 5 × 2 = 10." },
          { q: "What's logged?", code: "const f = () => { 42 };\nconsole.log(f());", options: ["42", "undefined", "null", "Error"], answer: 1, explain: "With curly braces you need an explicit `return`. Without braces (`() => 42`) the return is implicit." },
          { q: "What's a closure?", options: ["A function that closes the browser", "A function that remembers variables from the scope it was created in", "A way to end a loop", "A private class"], answer: 1, explain: "Closures let inner functions keep access to outer variables." },
        ] },
        { type: "challenge", title: "Function toolkit", mode: "js",
          prompt: "Write three functions:\n\n1. `isEven(n)` returns `true` if n is even\n2. `max(a, b)` returns the larger number\n3. `makeGreeter(greeting)` returns a **function** that takes a `name`. For example `makeGreeter(\"Hi\")(\"Ada\")` returns `\"Hi, Ada!\"`",
          js: "// 1.\n\n// 2.\n\n// 3.\n\n",
          tests: [
            { name: "isEven works", code: "return isEven(4) === true && isEven(7) === false && isEven(0) === true;" },
            { name: "max works", code: "return max(3, 9) === 9 && max(10, 2) === 10 && max(-1, -5) === -1;" },
            { name: "makeGreeter returns a function", code: "return typeof makeGreeter('Hi') === 'function';" },
            { name: "makeGreeter('Hello')('Ada') is \"Hello, Ada!\"", code: "return makeGreeter('Hello')('Ada') === 'Hello, Ada!';" },
          ],
          hint: "`const makeGreeter = (greeting) => (name) => ...` is an arrow function returning an arrow function.",
          solution: { js: "const isEven = n => n % 2 === 0;\n\nconst max = (a, b) => (a > b ? a : b);\n\nconst makeGreeter = greeting => name => `${greeting}, ${name}!`;\n\nconsole.log(makeGreeter('Hello')('Ada'));" } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "arrays",
      title: "Arrays & Array Methods",
      summary: "Store lists and transform them with map, filter, reduce and friends.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## Arrays
An array is an ordered list. Indexes start at **0**.` },
        { type: "playground", mode: "js", title: "Array basics",
          explain: `- Arrays start counting at **0**, so \`colors[0]\` is the first item, and \`.length\` is how many there are.
- \`push\` adds to the end and \`unshift\` to the start; \`pop\` removes the last item and returns it.
- \`includes\` answers yes/no, and \`indexOf\` gives a position (or \`-1\` if it's missing).
- \`slice(1, 3)\` copies items 1 and 2 (the end index isn't included) without changing the original.
- \`join(" | ")\` glues all items into one string with that separator.

**Try this:** log \`colors.at(-1)\` to get the last item without knowing the length.`,
          js: `const colors = ["red", "green", "blue"];

console.log(colors[0], colors.length);  // "red", 3
colors.push("purple");                  // add to end
colors.unshift("black");                // add to start
console.log(colors);

const last = colors.pop();              // remove from end
console.log("removed:", last);

console.log(colors.includes("green"));  // true
console.log(colors.indexOf("blue"));    // 3
console.log(colors.slice(1, 3));        // copy of a portion
console.log(colors.join(" | "));` },
        { type: "text", md: `
## The big three: map, filter, reduce
These methods **don't modify** the original array. They return something new. You'll use them constantly, especially in React.

| Method | Returns | Use it to |
| --- | --- | --- |
| \`map(fn)\` | New array, same length | Transform each item |
| \`filter(fn)\` | New array, same or shorter | Keep items that pass a test |
| \`reduce(fn, start)\` | A single value | Combine items (sum, group, count) |
| \`find(fn)\` | First matching item | Look something up |
| \`some(fn)\` / \`every(fn)\` | Boolean | Check a condition |
| \`sort(fn)\` | The sorted array (**mutates!**) | Order items |` },
        { type: "playground", mode: "js", title: "map, filter, reduce",
          explain: `- \`map\` turns every item into something new (product → its name). The result has the same length.
- \`filter\` keeps only the items where the function returns true (in stock).
- \`reduce\` combines everything into one value: it starts at \`0\` and adds each price to the running \`sum\`.
- \`find\` returns the **first** matching item, not an array.
- Chaining runs the steps in order: filter → map → join. \`[...products]\` makes a copy so \`sort\` doesn't reorder the original.

**Try this:** change the chain to list only products over $50.`,
          js: `const products = [
  { name: "Laptop", price: 1200, inStock: true },
  { name: "Mouse", price: 25, inStock: true },
  { name: "Monitor", price: 300, inStock: false },
  { name: "Keyboard", price: 80, inStock: true },
];

const names = products.map(p => p.name);
console.log("names:", names);

const available = products.filter(p => p.inStock);
console.log("in stock:", available.length);

const total = products.reduce((sum, p) => sum + p.price, 0);
console.log("total value:", total);

const cheap = products.find(p => p.price < 50);
console.log("first cheap:", cheap.name);

// Chain them together!
const label = products
  .filter(p => p.inStock)
  .map(p => \`\${p.name} ($\${p.price})\`)
  .join(", ");
console.log(label);

// Sort a copy by price (spread [...] avoids mutating the original)
console.log([...products].sort((a, b) => a.price - b.price).map(p => p.name));` },
        { type: "quiz", questions: [
          { q: "What does this return?", code: "[1, 2, 3].map(n => n * 10)", options: ["`[10, 20, 30]`", "`60`", "`[1, 2, 3]`", "`undefined`"], answer: 0, explain: "`map` transforms every item and returns a new array of the same length." },
          { q: "What does this return?", code: "[5, 12, 8, 20].filter(n => n > 10)", options: ["`[12, 20]`", "`true`", "`12`", "`[5, 8]`"], answer: 0, explain: "`filter` keeps the items where the function returns true." },
          { q: "What's the result?", code: "[1, 2, 3, 4].reduce((acc, n) => acc + n, 0)", options: ["`[1,2,3,4]`", "`10`", "`24`", "`0`"], answer: 1, explain: "reduce accumulates: 0+1+2+3+4 = 10." },
          { q: "Which method **mutates** (changes) the original array?", options: ["`map`", "`filter`", "`sort`", "`slice`"], answer: 2, explain: "`sort` sorts in place. Copy first with `[...arr].sort()` or use `toSorted()`." },
        ] },
        { type: "challenge", title: "Grade book", mode: "js",
          prompt: "Given the `students` array, create:\n\n1. `names`: an array of just the student names\n2. `passing`: an array of the students with `score >= 60`\n3. `average`: the average score (a number)",
          js: `const students = [
  { name: "Ana", score: 92 },
  { name: "Ben", score: 45 },
  { name: "Cy", score: 78 },
  { name: "Di", score: 59 },
  { name: "Ed", score: 66 },
];

// your code here
`,
          tests: [
            { name: "`names` is [\"Ana\", \"Ben\", \"Cy\", \"Di\", \"Ed\"]", code: "return Array.isArray(names) && names.join() === 'Ana,Ben,Cy,Di,Ed';" },
            { name: "`passing` has 3 students", code: "return Array.isArray(passing) && passing.length === 3 && passing.every(s => s.score >= 60);" },
            { name: "`average` is 68", code: "return Math.abs(average - 68) < 0.001;" },
            { name: "Original array not modified", code: "return students.length === 5 && students[1].name === 'Ben';" },
          ],
          hint: "average = `students.reduce((sum, s) => sum + s.score, 0) / students.length`",
          solution: { js: `const students = [
  { name: "Ana", score: 92 },
  { name: "Ben", score: 45 },
  { name: "Cy", score: 78 },
  { name: "Di", score: 59 },
  { name: "Ed", score: 66 },
];

const names = students.map(s => s.name);
const passing = students.filter(s => s.score >= 60);
const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;

console.log(names, passing.length, average);` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "objects",
      title: "Objects, Destructuring & Spread",
      summary: "Model real-world data with objects, plus the modern syntax that makes them pleasant.",
      minutes: 14,
      blocks: [
        { type: "text", md: `
## Objects
Objects group related data as **key: value** pairs (called *properties*). Values can be anything, including functions (called *methods*).` },
        { type: "playground", mode: "js", title: "Objects",
          explain: `- An object groups related values as \`key: value\` pairs; values can be arrays, other objects or functions (methods).
- Dot notation (\`user.name\`) is the usual way; bracket notation (\`user["age"]\`) works when the key is in a variable.
- \`this.name\` inside \`greet()\` refers to the object the method was called on.
- You can add a property just by assigning it, and remove one with \`delete\`.
- \`Object.entries\` gives \`[key, value]\` pairs to loop over, and \`?.\` returns \`undefined\` instead of crashing when something is missing.

**Try this:** remove the \`?\` from \`user.company?.name\` and press Run to see the crash it prevents.`,
          js: `const user = {
  name: "Ada",
  age: 36,
  skills: ["math", "programming"],
  address: { city: "London" },
  greet() {
    return "Hi, I'm " + this.name;
  },
};

console.log(user.name);            // dot notation
console.log(user["age"]);          // bracket notation (for dynamic keys)
console.log(user.address.city);
console.log(user.greet());

user.email = "ada@example.com";    // add a property
delete user.age;                   // remove one

console.log(Object.keys(user));
for (const [key, value] of Object.entries(user)) {
  console.log(key, "→", value);
}

// Optional chaining: safely access possibly-missing data
console.log(user.company?.name);   // undefined, not a crash` },
        { type: "text", md: `
## Destructuring
Pull values out of objects and arrays into variables in one line. You'll see this **everywhere** in React (\`const [count, setCount] = useState(0)\`).

## Spread \`...\`
Copy and merge objects/arrays. This is how you update data **without mutating** it, which is essential for React state.` },
        { type: "playground", mode: "js", title: "Destructuring & spread",
          explain: `- \`const { title, author: writer, rating = "n/a" } = book\` pulls properties into variables, renames \`author\` to \`writer\`, and gives \`rating\` a default.
- Array destructuring picks items by position; \`...rest\` collects everything left over into a new array.
- \`describe({ title, year })\` destructures right in the parameter list, so the function only takes what it needs.
- \`{ ...book, year: 2021 }\` copies every property, then overrides \`year\`. The original \`book\` is untouched.
- \`[...a, ...b, 5]\` merges arrays into a new one.

**Try this:** add \`pages\` to the destructuring in \`describe\` and include it in the returned text.`,
          js: `const book = { title: "Dune", author: "Herbert", year: 1965, pages: 412 };

// Object destructuring (with rename + default)
const { title, author: writer, rating = "n/a" } = book;
console.log(title, writer, rating);

// Array destructuring
const [first, second, ...rest] = [10, 20, 30, 40];
console.log(first, second, rest);

// Destructure function parameters
function describe({ title, year }) {
  return \`\${title} (\${year})\`;
}
console.log(describe(book));

// Spread: copy & override
const updated = { ...book, year: 2021, edition: "deluxe" };
console.log(updated);
console.log(book.year); // unchanged: 1965

// Spread arrays
const a = [1, 2], b = [3, 4];
console.log([...a, ...b, 5]);` },
        { type: "callout", kind: "info", md: "**JSON** (JavaScript Object Notation) is the text format APIs use to send data. Convert with `JSON.stringify(obj)` (object → string) and `JSON.parse(str)` (string → object)." },
        { type: "quiz", questions: [
          { q: "What's logged?", code: "const { a, b = 5 } = { a: 1 };\nconsole.log(a + b);", options: ["1", "6", "NaN", "Error"], answer: 1, explain: "`b` is missing, so its default 5 is used: 1 + 5 = 6." },
          { q: "What does `{ ...obj, x: 2 }` do?", options: ["Mutates obj", "Creates a new object copying obj with x set to 2", "Deletes x", "Throws an error"], answer: 1, explain: "Spread copies properties into a new object; later keys override earlier ones." },
          { q: "How do you safely read `user.profile.avatar` if `profile` may be missing?", options: ["`user.profile.avatar!`", "`user?.profile?.avatar`", "`user.profile[avatar]`", "`try user.profile.avatar`"], answer: 1, explain: "Optional chaining returns `undefined` instead of throwing." },
        ] },
        { type: "challenge", title: "Immutable update", mode: "js",
          prompt: "1. Write `getFullName(person)` that uses **destructuring** to return `\"first last\"`\n2. Write `birthday(person)` that returns a **new** object with `age` increased by 1. Do **not** modify the original!",
          js: `const person = { first: "Grace", last: "Hopper", age: 85 };

function getFullName(person) {

}

function birthday(person) {

}

console.log(getFullName(person));
console.log(birthday(person), person);`,
          tests: [
            { name: "getFullName returns \"Grace Hopper\"", code: "return getFullName({ first: 'Grace', last: 'Hopper', age: 1 }) === 'Grace Hopper';" },
            { name: "birthday increases age", code: "return birthday({ first: 'a', last: 'b', age: 85 }).age === 86;" },
            { name: "birthday keeps other properties", code: "return birthday({ first: 'a', last: 'b', age: 1 }).first === 'a';" },
            { name: "Original is not mutated", code: "const p = { first: 'a', last: 'b', age: 10 }; const r = birthday(p); return p.age === 10 && r !== p;" },
          ],
          hint: "`return { ...person, age: person.age + 1 };`",
          solution: { js: `const person = { first: "Grace", last: "Hopper", age: 85 };

function getFullName({ first, last }) {
  return \`\${first} \${last}\`;
}

function birthday(person) {
  return { ...person, age: person.age + 1 };
}

console.log(getFullName(person));
console.log(birthday(person), person);` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "dom",
      title: "The DOM & Events",
      summary: "Select elements, change the page and respond to user actions.",
      minutes: 16,
      blocks: [
        { type: "text", md: `
## JavaScript ❤️ HTML
The **DOM** is the browser's live object model of your HTML. JavaScript can read and change it, which is how pages become interactive.

### Selecting elements
- \`document.querySelector(".card")\` returns the **first** match for any CSS selector
- \`document.querySelectorAll("li")\` returns **all** matches (a NodeList you can loop over)
- \`document.getElementById("app")\` finds an element by id

### Changing elements
- \`el.textContent = "Hi"\` sets the text
- \`el.classList.add("active")\` / \`remove\` / \`toggle\`
- \`el.style.color = "red"\` sets an inline style
- \`el.setAttribute("href", "/x")\` sets an attribute
- \`document.createElement("li")\` + \`parent.append(el)\` adds new elements

### Events
\`el.addEventListener("click", handler)\` runs \`handler\` when the event happens. Common events: \`click\`, \`input\`, \`submit\`, \`keydown\`, \`mouseover\`.` },
        { type: "playground", mode: "web", title: "Interactive todo list",
          explain: `- \`document.querySelector("#form")\` finds an element by CSS selector, so JavaScript can work with it.
- \`addEventListener("submit", ...)\` runs code when the form is submitted, and \`preventDefault()\` stops the page from reloading.
- \`createElement("li")\` makes a new element, \`textContent\` sets its text safely, and \`append\` adds it to the list.
- Each new \`<li>\` gets its own click listener that toggles the \`done\` class, and the CSS crosses it out.
- \`updateCount\` counts the items without \`done\` using the selector \`li:not(.done)\`.

**Try this:** add a todo, click it, and watch the count go down.`,
          height: 380, html: `<h2>My todos</h2>
<form id="form">
  <input id="input" placeholder="What needs doing?" autocomplete="off">
  <button>Add</button>
</form>
<ul id="list"></ul>
<p id="count"></p>`, css: `body { font-family: system-ui; }
li { cursor: pointer; padding: 4px 0; }
li.done { text-decoration: line-through; color: #999; }
input { padding: 6px; }`, js: `const form = document.querySelector("#form");
const input = document.querySelector("#input");
const list = document.querySelector("#list");
const count = document.querySelector("#count");

function updateCount() {
  const left = list.querySelectorAll("li:not(.done)").length;
  count.textContent = left + " item(s) left";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();                  // don't reload the page
  const text = input.value.trim();
  if (!text) return;

  const li = document.createElement("li");
  li.textContent = text;
  li.addEventListener("click", () => {
    li.classList.toggle("done");
    updateCount();
  });
  list.append(li);

  input.value = "";
  updateCount();
  console.log("Added:", text);
});

updateCount();` },
        { type: "callout", kind: "tip", md: "Use `textContent` (not `innerHTML`) to insert user-provided text. `innerHTML` parses HTML, so a malicious user could inject scripts (an **XSS** attack)." },
        { type: "quiz", questions: [
          { q: "Which method returns **all** elements matching `.item`?", options: ["`querySelector('.item')`", "`querySelectorAll('.item')`", "`getElementById('item')`", "`getAll('.item')`"], answer: 1, explain: "`querySelectorAll` returns a NodeList of every match." },
          { q: "Why call `event.preventDefault()` in a submit handler?", options: ["To delete the form", "To stop the browser reloading the page", "To validate inputs", "To prevent other listeners"], answer: 1, explain: "Forms navigate/reload by default. preventDefault lets JS handle it." },
          { q: "Which is safest for displaying text typed by a user?", options: ["`el.innerHTML = text`", "`el.textContent = text`", "`document.write(text)`", "`el.outerHTML = text`"], answer: 1, explain: "`textContent` never interprets HTML, so it's safe from injection." },
          { q: "Complete the code to listen for clicks:", type: "fill", code: "button.addEventListener(____, () => {...})", answers: ["\"click\"", "'click'", "click"], explain: "Event names are strings: `\"click\"`." },
        ] },
        { type: "challenge", title: "Click counter", mode: "web",
          prompt: "Make the button work: each click should increase the number shown in `#count` by 1. When the count reaches **5 or more**, add the class `hot` to `#count`.",
          html: `<p>Count: <span id="count">0</span></p>
<button id="btn">Click me</button>`,
          css: ".hot { color: red; font-weight: bold; }",
          js: `const btn = document.querySelector("#btn");
const countEl = document.querySelector("#count");
let count = 0;

// your code here
`,
          tests: [
            { name: "One click shows 1", code: "document.querySelector('#btn').click(); return document.querySelector('#count').textContent.trim() === '1';" },
            { name: "Three more clicks show 4", code: "for (let i = 0; i < 3; i++) document.querySelector('#btn').click(); return document.querySelector('#count').textContent.trim() === '4';" },
            { name: "Not hot yet at 4", code: "return !document.querySelector('#count').classList.contains('hot');" },
            { name: "Hot at 5", code: "document.querySelector('#btn').click(); return document.querySelector('#count').classList.contains('hot');" },
          ],
          hint: "Inside a click listener: `count++; countEl.textContent = count; if (count >= 5) countEl.classList.add('hot');`",
          solution: { js: `const btn = document.querySelector("#btn");
const countEl = document.querySelector("#count");
let count = 0;

btn.addEventListener("click", () => {
  count++;
  countEl.textContent = count;
  if (count >= 5) countEl.classList.add("hot");
});` } },
      ],
    },
    /* ------------------------------------------------------------ */
    {
      id: "async",
      title: "Async JavaScript: Promises & await",
      summary: "Handle things that take time (timers, network requests) without freezing the page.",
      minutes: 18,
      blocks: [
        { type: "text", md: `
## Why async?
JavaScript runs on a **single thread**. If it waited for a slow network request, the whole page would freeze. Instead, slow work happens in the background and JavaScript gets notified when it's done.

Watch the order of these logs carefully:` },
        { type: "playground", mode: "js", title: "The event loop",
          explain: `- Code runs top to bottom first, so "1. start" and "2. end of script" print right away.
- \`setTimeout\` schedules its function for **later** (500ms), even though it appears earlier in the code.
- A promise's \`.then\` callback is a **microtask**: it runs as soon as the current code finishes, before any timer.
- So the order is: synchronous code → promise callbacks → timers.

**Try this:** change the delay to \`0\`: the timeout still prints last.`,
          js: `console.log("1. start");

setTimeout(() => {
  console.log("3. timeout finished (after 500ms)");
}, 500);

Promise.resolve().then(() => console.log("2b. promise callback (microtask)"));

console.log("2. end of script");
// Synchronous code runs first, then microtasks (promises), then timers.` },
        { type: "text", md: `
## Promises
A **Promise** represents a value that will arrive later. It's *pending*, then either **fulfilled** (success) or **rejected** (error).

- \`.then(fn)\` runs when it succeeds
- \`.catch(fn)\` runs when it fails
- \`.finally(fn)\` always runs

## async / await
\`async\`/\`await\` is cleaner syntax for promises. \`await\` pauses the **function** (not the page) until the promise settles. Use \`try/catch\` for errors.` },
        { type: "playground", mode: "js", title: "async / await with a fake API",
          explain: `- \`fetchUser\` returns a **Promise** that calls \`resolve\` with a user after 300ms, or \`reject\` with an error for a bad id.
- \`.then(user => ...)\` runs once the promise succeeds.
- Inside an \`async\` function, \`await\` pauses until the promise settles, so asynchronous code reads like normal code.
- \`Promise.all\` starts three requests at the same time and waits for all of them, which is faster than awaiting one by one.
- \`try / catch\` handles the rejected promise, and \`finally\` runs either way.

**Try this:** change \`fetchUser(-1)\` to \`fetchUser(6)\` and see \`catch\` get skipped.`,
          js: `// A fake API: returns a promise that resolves after a delay
function fetchUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id > 0) resolve({ id, name: "User " + id });
      else reject(new Error("Invalid id"));
    }, 300);
  });
}

// With .then()
fetchUser(1).then(user => console.log("then:", user.name));

// With async/await (preferred)
async function main() {
  try {
    const user = await fetchUser(2);
    console.log("await:", user.name);

    // Run requests in parallel with Promise.all
    const users = await Promise.all([fetchUser(3), fetchUser(4), fetchUser(5)]);
    console.log("parallel:", users.map(u => u.name));

    await fetchUser(-1);              // this one fails...
  } catch (err) {
    console.error("caught:", err.message);
  } finally {
    console.log("done!");
  }
}
main();` },
        { type: "text", md: `
## fetch: talking to real APIs
\`fetch(url)\` makes HTTP requests and returns a promise. It's the bridge between your frontend and a backend (which you'll build in the Node.js course!).` },
        { type: "code", lang: "js", run: "js", title: "fetching real data", code: `
async function loadTodo() {
  const res = await fetch("https://jsonplaceholder.typicode.com/todos/1");
  if (!res.ok) throw new Error("HTTP " + res.status);
  const todo = await res.json();      // parse the JSON body
  console.log(todo);
}
loadTodo().catch(err => console.error(err.message));` },
        { type: "callout", kind: "warn", md: "`fetch` only rejects on **network** failure. A 404 or 500 still resolves! Always check `res.ok` or `res.status`." },
        { type: "quiz", questions: [
          { q: "What's the order of the logs?", code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nconsole.log('C');", options: ["A B C", "A C B", "B A C", "C A B"], answer: 1, explain: "Even a 0ms timeout waits until the current synchronous code finishes." },
          { q: "Where can you use `await`?", options: ["Anywhere", "Inside `async` functions (and top-level modules)", "Only inside loops", "Only with setTimeout"], answer: 1, explain: "`await` must be inside an `async` function (or at the top level of an ES module)." },
          { q: "How do you run 3 independent requests at the same time and wait for all?", options: ["Three awaits in a row", "`Promise.all([...])`", "`Promise.race([...])`", "A for loop with setTimeout"], answer: 1, explain: "Sequential awaits wait for each in turn; `Promise.all` runs them in parallel." },
          { q: "Does `fetch` reject when the server returns 404?", options: ["Yes", "No, you must check `res.ok`", "Only in Chrome", "Only for POST"], answer: 1, explain: "HTTP errors still resolve successfully; only network errors reject." },
        ] },
        { type: "challenge", title: "Wait for it", mode: "js",
          prompt: "1. Write `wait(ms)` that returns a **Promise** resolving after `ms` milliseconds\n2. Write an `async` function `getTotal(fetchers)` that receives an array of functions (each returns a promise of a number), runs them **in parallel**, and returns the **sum**",
          js: `function wait(ms) {

}

async function getTotal(fetchers) {

}

// Try it:
const slow = (n) => () => wait(100).then(() => n);
getTotal([slow(1), slow(2), slow(3)]).then(t => console.log("total:", t));`,
          tests: [
            { name: "wait returns a Promise", code: "return wait(1) instanceof Promise;" },
            { name: "wait(50) takes ~50ms", code: "const t = performance.now(); await wait(50); return performance.now() - t >= 45;" },
            { name: "getTotal sums results", code: "const f = (n) => () => Promise.resolve(n); return (await getTotal([f(1), f(2), f(10)])) === 13;" },
            { name: "getTotal runs in parallel", code: "const f = (n) => () => new Promise(r => setTimeout(() => r(n), 120)); const t = performance.now(); await getTotal([f(1), f(1), f(1)]); return performance.now() - t < 300;" },
          ],
          hint: "`wait = ms => new Promise(resolve => setTimeout(resolve, ms))`. For parallel: `await Promise.all(fetchers.map(f => f()))`.",
          solution: { js: `function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getTotal(fetchers) {
  const values = await Promise.all(fetchers.map(f => f()));
  return values.reduce((a, b) => a + b, 0);
}

const slow = (n) => () => wait(100).then(() => n);
getTotal([slow(1), slow(2), slow(3)]).then(t => console.log("total:", t));` } },
      ],
    },
  ],
});
