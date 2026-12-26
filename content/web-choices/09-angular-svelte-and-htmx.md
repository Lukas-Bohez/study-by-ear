# Angular, Svelte and htmx
% Angular, Svelte, Solid or htmx: the other front ends
> React and Vue get the attention, but others made a different choice on purpose. Knowing why they exist makes you better at the one you use.

## Angular: everything in the box
Angular decides for you. Pages, forms, requests to a server, tests: it has an answer for each, made by the same team. It is written in TypeScript and expects you to use it. Services are handed to the parts that need them, which is called dependency injection. If you know that from a back end, Angular feels familiar.

The start is steep, because you learn many names before your first real screen. But open two Angular projects of two different companies, and they look alike. For a large team where people come and go, that is worth a lot. You meet it often at banks, insurers and governments.

## Svelte: the work happens before
Most frameworks bring a piece of themselves to the browser, to work out what must change. Svelte does much of that while you build. The compiler reads your component, and writes small pieces of code that update exactly the right spot.

```html
<script>
  let count = $state(0)
</script>

<button onclick={() => count++}>Clicked {count} times</button>
```

There is little to write, and little to load. The world around it is smaller than that of React, so sometimes you make something yourself that others find as a package.

## Solid: looks like React, works differently
Solid uses JSX, so the code looks like React. But a component runs only once. After that, only the exact spots that use a value are updated. It teaches a useful lesson: the way code looks and the way it works are two different things.

## htmx: send HTML, not data
And then there is a completely different idea. Why send data to the browser, and then build HTML from it there? The server can send the HTML itself.

```html
<button hx-post="/basket/helmet" hx-target="#basket">Add to basket</button>
<div id="basket">Your basket is empty.</div>
```

A click sends a request. The server answers with a piece of HTML, and that piece takes its place in the page. You hardly write any JavaScript, and you can use whatever back end you like. For forms, lists and admin pages that is often enough.

It fits less well when a lot happens in the browser itself: a drawing program, a map you drag, or an app that must work without a network.

## What they agree on
Look at the last years and you see them grow towards each other. They all have components. Most of them now follow exactly which value is used where, and often call that a signal. So do not learn a framework by heart. Learn what a component, a property, a state and an effect are, and look up the spelling.

## If the teacher asks
**Q.** Why would a large company choose Angular?

Because it decides a lot in advance. Routing, forms, requests and tests come from one team and work the same in every project. New colleagues find their way quickly. The price is a steeper start and more ceremony for small things.

**Q.** What makes Svelte different from React?

Svelte is mainly a compiler. While building, it turns components into code that updates exactly the right spot. React brings a library to the browser that compares the new result with the old one. So Svelte usually sends less code, but has a smaller ecosystem.

**Q.** What is the idea behind htmx?

The server sends pieces of HTML instead of data, and the browser puts them in place. You need little JavaScript, and the logic stays on the server. That suits forms and lists. It suits apps with much interaction in the browser, or offline use, less well.

```quiz
? What do you get with Angular that React leaves to you?
+ Official answers for routing, forms and requests
- A database
- Free hosting
! One team made them, so they fit together.
? When does Svelte do much of its work?
+ While you build the project
- While the visitor scrolls
- At night on the server
! The compiler writes the update code in advance.
? What does a server send to a page with htmx?
+ A piece of HTML
- A list of types
- A new browser
! The page puts it in the place that you named.
```
