# One of several
% TypeScript narrowing: unions, unknown and never
> A value is often one of several things. Found or not found. Loading, failed or ready. TypeScript follows your ifs, and knows at each line which one is left.

## It reads your if
```ts
function show(id: string | number) {
  if (typeof id === 'number') {
    return id.toFixed(0)      // here it is a number
  }
  return id.trim()            // here only text is left
}
```

At the top, the value can be two things. Inside the if, only one. After it, only the other. You did not tell TypeScript that. It followed your steps. This is called narrowing.

The same happens with something that may be missing. After a check that it exists, it exists.

## A label that tells them apart
Now the pattern you will use the most. Think of a screen that fetches data.

```ts
type Result =
  | { state: 'loading' }
  | { state: 'failed'; message: string }
  | { state: 'ready'; items: string[] }

function text(result: Result) {
  switch (result.state) {
    case 'loading': return 'One moment…'
    case 'failed': return result.message
    case 'ready': return `${result.items.length} found`
  }
}
```

Each form has the same field, state, with another word in it. After you looked at that word, TypeScript knows the rest. A message only exists when it failed. Items only exist when it is ready.

Compare that with three separate fields: is loading, an error, and a list. Then loading and failed could both be true. What would the screen show? With this type, that question cannot arise. Make impossible states impossible.

## Forgot one?
A month later somebody adds a fourth state. Where does the code have to change? Let the checker tell you.

```ts
function never(value: never): never {
  throw new Error(`Forgot: ${JSON.stringify(value)}`)
}
// at the end of the switch:
//   default: return never(result)
```

Never is a type that nothing fits. As long as all states are handled, nothing arrives there, and it is right. Add a state and forget it here, and this line is underlined.

## Any and unknown
There are two types for: I do not know. They are opposites.

With any, you switch the checker off. Everything is allowed, and everything that touches it becomes any too. It spreads like a leak. With unknown, you say: it can be anything, so I have to look before I use it.

```ts
const data: unknown = JSON.parse(text)
if (typeof data === 'object' && data !== null && 'name' in data) {
  console.log(data.name)
}
```

So if you do not know, say unknown. It is honest, and it keeps the checker awake.

## What comes out?
**Q.** You check that a value is a number, and return. What is left below that, if it was text or a number?

Text. The number has already left the function, and TypeScript follows that.

**Q.** What is the difference between any and unknown?

With any you may do everything, without a check. With unknown you may do nothing until you have checked what it is.

```quiz
? What is narrowing?
+ TypeScript knows more about a value after your check
- Making a type name shorter
- Removing fields from an object
! It follows your ifs.
? Why one field with a state, and not three separate fields?
+ Then impossible combinations cannot exist
- It takes less memory
- Three fields are not allowed
! Loading and failed at the same time can no longer be written.
? Data comes from outside and you do not know its shape. Which type?
+ unknown
- any
- string
! You are then obliged to look first.
```
