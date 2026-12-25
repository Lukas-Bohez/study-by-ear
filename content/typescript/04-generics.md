# Types with a gap
% TypeScript generics explained simply, with examples
> Generics have a frightening name and a simple idea: a type with an empty place, that you fill in when you use it.

## The problem
```ts
function first(list: any[]) { return list[0] }
const name = first(['Ada', 'Lin'])   // any
```

You put in a list of texts, and what comes out is any. The knowledge got lost on the way. You could write one function for texts and one for numbers, but the code would be the same.

## Leave a place open
```ts
function first<T>(list: T[]): T | undefined { return list[0] }

const name = first(['Ada', 'Lin'])   // string or undefined
const size = first([38, 40])         // number or undefined
```

Read it out loud. For some type T, give me a list of T, and you get back a T, or nothing. T is a gap. When you call the function with texts, the gap is filled with text. You do not have to say so. It is worked out.

You use this every day without noticing. A list of numbers is really: Array, with number in the gap. A promise that will bring a user is: Promise, with User in the gap.

## A gap with a condition
Sometimes not everything may fit.

```ts
function newest<T extends { createdAt: Date }>(items: T[]): T | undefined {
  return items.toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0]
}
```

The word extends says here: anything, as long as it has a date of creation. Give it orders, and you get back an order, with all its other fields. Give it colours, and it complains.

## Types made from types
TypeScript brings ready-made types with a gap. They make a new shape from an old one.

```ts
type Product = { id: string; name: string; price: number }

type Changes = Partial<Product>              // every field may be missing
type Draft = Omit<Product, 'id'>             // everything except the id
type Label = Pick<Product, 'id' | 'name'>    // only these two
type Stock = Record<string, number>          // names with a number
```

This is worth more than it seems. You write a product once. If a field is added, the draft and the changes follow. Four types written by hand would slowly drift apart.

## Do not overdo it
If a gap is used only once, you probably do not need it. A function that takes a T and gives back nothing with T in it, could just as well say what it wants. Generics are there to connect two places: what goes in, and what comes out.

And types can do much more: conditions, loops, games of chess even. It is fun, and it is hard to read on a Monday. Libraries need that. Your project rarely does.

## Think along
**Q.** You call first with a list of dates. What comes back?

A date, or undefined when the list is empty. The gap is filled with date, because that is what you put in.

**Q.** Why not simply use any here?

Because any forgets. With a gap, the type that goes in is the same that comes out, so the rest of your code is still checked.

```quiz
? What is T in a generic function?
+ A place that is filled with a type when you call it
- The first letter of text
- A variable that you can print
! You leave open which type it is, and connect input with output.
? Which type gives you a product in which every field may be missing?
+ Partial
- Record
- Promise
! That is handy for a form that changes only some fields.
? When do you not need a generic?
+ When the gap is used in only one place
- When there is a list
- When the function is short
! It is meant to connect two places.
```
