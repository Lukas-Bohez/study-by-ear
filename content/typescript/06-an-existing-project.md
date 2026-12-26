# Into an existing project
% Move a JavaScript project to TypeScript, step by step
> You have a project in JavaScript, and it works. You do not stop for a month to rewrite it. You let types in, one file at a time.

## Side by side
JavaScript and TypeScript may live in one project. That is what makes this possible. You start with a file of settings.

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": false,
    "strict": true,
    "noEmit": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "target": "es2023",
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
```

Allow the JavaScript, do not check it yet, and be strict about everything that is TypeScript. No emit means: only check, because another tool already builds the files.

## Strict from the first day
Strict is a group of checks, and the most important one is about missing values. Without it, TypeScript stays silent when something can be null or undefined. And that is the most common mistake there is.

It is tempting to switch strict off, because then there are fewer warnings. But those warnings are what you came for. Better one file that is strict than a hundred that say nothing.

## Which file first?
Begin at the bottom. A file that leans on nothing else: small helper functions, the shapes of your data. Rename it, repair what is underlined, and put it live. Then the files that use it. Each step helps the next, because the types flow upwards.

Do not start with the largest screen. It uses everything, and nothing has types yet.

## When it does not fit
You will meet a package without types. Often somebody else wrote them, in a separate package whose name starts with `@types`{at types}. If not, describe only the piece that you use.

And sometimes you know better than the checker. Then there is a comment that silences one line.

```ts
// @ts-expect-error the types of this package forget the second argument
chart.draw(data, { animate: false })
```

Expect error is better than ignore. As soon as the mistake is gone, because the package was repaired, this comment itself becomes an error. So it cannot stay behind forever.

## Make it count
A check that nobody runs is decoration. Let the server that tests your work run it too, for every change. And look at the number of files that still have to be done, not as a debt, but as a list. Files that nobody ever touches may stay as they are.

## If somebody asks
**Q.** Why not convert everything in one week?

Because you change everything at once and can release nothing in between. File by file, the project keeps working, and every step is small enough to check.

**Q.** Why is strict worth the trouble?

It finds values that can be missing, and that is where most crashes come from. Without strict you have the work of types, and miss the best part.

**Q.** What have you learned in this course?

To describe shapes, to separate cases, to connect types with a gap, and to put a guard at the door. With those four, you can read most of the TypeScript you will meet.

```quiz
? Which file do you convert first?
+ A small one that leans on nothing else
- The largest screen
- The settings of the editor
! The files above it profit right away.
? What does strict find that you miss without it?
+ Values that can be null or undefined
- Spelling mistakes in comments
- Slow functions
! Those cause most crashes.
? Why expect an error instead of ignoring it?
+ The comment warns you when it is no longer needed
- It is shorter
- It repairs the package
! So old exceptions do not stay behind.
```
