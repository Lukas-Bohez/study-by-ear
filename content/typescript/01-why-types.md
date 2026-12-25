# A reader for your code
% Learn TypeScript by listening: why types exist
> You know a little JavaScript. TypeScript adds one thing: a reader who goes through your code before anybody runs it, and says where it cannot be right.

## A small mistake
```js
function greet(user) {
  return 'Hello, ' + user.name.toUpperCase()
}
greet({ naam: 'Ada' })
```

One letter wrong in a name, and the program stops. Cannot read properties of undefined. You only find out when this line runs, and that may be on a Sunday, at a customer.

## Say what you expect
```ts
function greet(user: { name: string }): string {
  return 'Hello, ' + user.name.toUpperCase()
}
greet({ naam: 'Ada' })
```

Behind the colon stands a type. The function wants an object with a name, and that name is text. The last part says what comes back: text again. Now your editor underlines the mistake at once: this object has no name, and nobody asked for the field with the spelling mistake.

Nothing has run yet. That is the whole idea. The reader is called the type checker.

## You write less than you think
TypeScript works out a lot by itself. This is called inference.

```ts
const price = 35              // a number, it can see that
const names = ['Ada', 'Lin']  // a list of texts
const long = names.filter((name) => name.length > 2)
```

There is no label in sight, and still it knows that long is a list of texts. So a good habit is: write types at the edges. The things that go into a function, and the things that you share with others. In between, let it work things out.

## It goes away again
Before the code runs, all types are removed. The browser gets plain JavaScript. So types cost nothing in speed, and they also check nothing while the program runs. Remember that second half. A whole lesson later in this course is about it.

## Trying it
You can start in the playground on the website of TypeScript, without installing anything. In a project, one command checks everything:

```bash
npx tsc --noEmit
```

It says: check, but do not write any files. No news is good news.

## Is this true?
**Q.** You have to put a type on every variable. True?

No. Most types are worked out from the value. You write them where the reader cannot know, such as what goes into a function.

**Q.** A program without type mistakes is a correct program. True?

No. It means that the pieces fit together. If you add where you should subtract, both are numbers, and the checker is happy.

```quiz
? When does the type checker do its work?
+ Before the code runs
- While the customer clicks
- Only after a crash
! That is why mistakes show up in the editor.
? What does TypeScript know about a constant that you set to 35?
+ That it is a number, without a label
- Nothing until you write a type
- That it is a price
! It works that out from the value.
? Where do you write types yourself?
+ At what goes into a function
- At every line
- In the CSS
! At the edges, where the reader cannot guess.
```
