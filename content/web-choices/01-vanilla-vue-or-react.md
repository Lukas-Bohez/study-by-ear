# Vanilla, Vue, or React
% Vanilla JS vs Vue vs React: library, framework, or neither?
> Every new web project starts with the same argument. Plain JavaScript, Vue, or React? Once you see the real difference between a library and a framework, the choice gets calm.

## Library versus framework
People throw these two words together, yet they describe opposite relationships with your code.

With a library, you are the driver. Your code decides when to run, and it calls the library when it needs help, like reaching into a toolbox for a screwdriver.

With a framework, the framework is the driver. It owns the layout of the house, the routing, and the lifecycle, and it calls your code in the slots it prepared for you.

React is a user interface library. It draws components from state and updates the screen efficiently, and stops there. Routing, data loading, and server rendering are left to you, or to a meta-framework built on top of React such as Next.js.

Vue sits in the middle as a progressive framework. Out of the box it gives you templates, scoped CSS, reactivity, and official companions for routing and state that are designed to fit together.

## When plain JavaScript wins
Vanilla HTML, CSS, and JavaScript ship zero framework kilobytes. There is no build step to break next year, no dependency tree to upgrade, and the browser already knows every line you write.

Think of a portfolio site, a calculator, a landing page, or a content site with a few interactive widgets. Adding a whole component framework there is like renting a moving truck to carry a backpack.

Plain JavaScript starts to creak when the same piece of data has to stay in sync across ten places on screen: a cart badge, a price total, a filter bar, and a live list. Keeping all of those DOM updates straight by hand turns brittle fast.

## How Vue and React think
Both solve that sync problem with the same core idea: the screen is a function of your state. Change the state, and the tool figures out what to update on screen.

```html
<!-- Vue: template, logic, and style live in one file -->
<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>
<template>
  <button @click="count++">Clicks: {{ count }}</button>
</template>
```

Vue keeps HTML feeling like HTML. You write a template, reactive refs update automatically when you change them, and a single file holds your script, markup, and scoped CSS cleanly separated.

```jsx
// React: everything is JavaScript, including the markup
import { useState } from 'react'
export function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(c => c + 1)}>Clicks: {count}</button>
}
```

React puts everything inside JavaScript functions. That gives you full language power for composing components, and it has the largest ecosystem and job market in the web world. The trade-off is that you have to think carefully about re-renders, hooks, and picking your own surrounding stack.

## How to choose
Start with the simplest tool that fits the screen you are building.

- Mostly reading, forms, or small widgets: plain HTML, CSS, and vanilla JavaScript.
- An interactive app where you want sensible defaults, clean templates, and fast onboarding: Vue.
- A large team, a complex app, or a project that leans on the huge React ecosystem and meta-frameworks: React.

## If the teacher asks
**Q.** Why do people say React is a library and not a framework?

React only handles drawing components from state and updating the screen. It does not ship a router, a global store, or a server renderer of its own. You either pick those libraries yourself or wrap React inside a framework like Next.js.

**Q.** When is vanilla JavaScript a better choice than Vue or React?

When a page is mostly static content with small islands of interaction, like a theme switch, a search dialog, or a calculator. Vanilla code loads instantly, needs no build pipeline, and stays easy to maintain years later without framework upgrades.

**Q.** What is the main difference in how Vue and React structure a component?

Vue splits a component into a template, a script, and a style block so markup stays close to standard HTML with automatic reactivity. React expresses markup directly inside JavaScript functions and re-runs the function whenever state changes.

```quiz
? Why is React described as a library rather than a full framework?
+ It only handles rendering components from state, leaving routing and data fetching to other tools
- It cannot build large applications
- It runs only in the browser without any build tools
! That is why teams pair React with a router or a meta-framework like Next.js.
? Which project is the strongest fit for vanilla JavaScript?
+ A fast documentation site with a search dialog and a dark mode button
- A collaborative spreadsheet with fifty live panels sharing the same state
- A multi-user design canvas with undo history and live cursors
! When state is small and local, shipping zero framework code is faster and simpler.
? What is Vue best known for as a progressive framework?
+ Clean single-file components with official, well-matched routing and state tools
- Removing CSS from the browser completely
- Replacing HTTP requests with binary sockets
! Vue lets you start small and adopt official pieces as the app grows.
```
