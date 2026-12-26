# JS, TS, JSX, and TSX
% JS vs TS and JSX vs TSX: types, syntax, and build steps
> Four tiny file extensions cause endless confusion for newcomers. Each letter only adds one clear thing: types, or markup inside code.

## Plain JavaScript and TypeScript
JavaScript is the language every browser runs natively. You do not declare whether a variable holds a number, a word, or a user object. That makes sketching an idea quick, because nobody stops you to ask for paperwork.

The trouble appears six months later. You rename a property from `user.name` to `user.fullName`, forget one file, and only find out when a real user clicks a button and sees `undefined` on screen.

TypeScript is JavaScript with a type checker layered on top. You describe the shape of your data, and the compiler checks every call site before the code ever reaches a browser. When it builds, all the type annotations are stripped away, leaving ordinary JavaScript behind.

Think of JavaScript as writing on a whiteboard, and TypeScript as having a co-pilot who checks every street sign before you turn.

## What the X adds: JSX and TSX
Normally, HTML lives in one file and JavaScript lives in another. React popularised a different idea: writing HTML-like tags straight inside your JavaScript function. That syntax is JSX, short for JavaScript XML.

A browser cannot read JSX directly. A build tool like Vite or esbuild translates every tag into ordinary function calls before the browser sees it.

TSX is simply TypeScript plus JSX. You get the same inline component tags, except now the compiler also checks every prop you pass to a component.

```tsx
type BadgeProps = { label: string; count: number }

export function Badge({ label, count }: BadgeProps) {
  return <span className="badge">{label}: {count}</span>
}
```

If someone writes `<Badge label="Alerts" count="three" />` in TSX, the editor underlines `count` in red immediately. In plain JSX, that typo silently ships to production.

## Why files have different endings
You might wonder why TypeScript uses `.ts` for logic files and `.tsx` for component files instead of one ending for everything.

In older TypeScript, angle brackets like `<User>value` meant a type cast. Inside a JSX file, angle brackets mean a tag like `<User />`. Splitting `.ts` and `.tsx` tells the parser unambiguously which meaning to expect.

## The honest trade-offs
TypeScript and TSX are not free. You need a build step, you spend time writing types for tricky third-party data, and bad types can give you false confidence if you sprinkle `any` everywhere.

Yet on any project larger than a few hundred lines, or any codebase shared by two or more people, TypeScript pays for itself every single week through safe refactoring and accurate autocomplete.

## If the teacher asks
**Q.** What is the difference between JSX and TSX?

JSX lets you write HTML-like component tags inside JavaScript files, with no compile-time type checking on props or state. TSX adds TypeScript on top of JSX so the compiler verifies every component prop and return value before the code runs.

**Q.** Does the browser run TypeScript or TSX directly?

No. Browsers execute plain JavaScript. A compiler or bundler strips the TypeScript types and transforms JSX tags into standard JavaScript function calls during the build step.

**Q.** When is plain JavaScript still a reasonable choice over TypeScript?

For tiny standalone scripts, quick prototypes, or small browser enhancements where adding a compiler and build configuration would take more effort than the entire script itself.

```quiz
? What does the letter X stand for in JSX and TSX?
+ XML-like markup syntax written inside code
- Experimental browser features
- Extra speed from WebAssembly
! JSX and TSX embed tag syntax directly inside JavaScript or TypeScript.
? What happens to TypeScript types when you build a web app for the browser?
+ They are checked at build time and removed, leaving plain JavaScript
- They are shipped as a separate binary runtime in the browser
- They slow down every loop at runtime
! TypeScript is a compile-time safety net with zero runtime overhead for types.
? Why does TypeScript separate dot ts files from dot tsx files?
+ So the parser knows whether angle brackets are tags or type syntax
- Because dot ts files cannot export functions
- Because browsers can run dot tsx natively
! Angle brackets would otherwise be ambiguous between markup and older type assertions.
```
