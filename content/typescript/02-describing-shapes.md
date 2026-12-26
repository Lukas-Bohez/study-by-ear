# Describing shapes
% TypeScript types and interfaces: optional, readonly, unions
> Most of your data has a shape: a product with a name and a price. Give that shape a name, and the rest of your program can lean on it.

## A name for a shape
```ts
type Product = {
  id: string
  name: string
  price: number
  discount?: number
  readonly createdAt: Date
}
```

Two small signs deserve attention. The question mark says: this may be missing. The word readonly says: you may look, but not replace it.

Because discount may be missing, you cannot simply calculate with it. The checker reminds you, and you choose what missing means.

```ts
const toPay = (p: Product) => p.price - (p.discount ?? 0)
```

The two question marks say: and if there is none, take zero.

## Type or interface?
You will see both words, and they do nearly the same. An interface describes the shape of an object, and can be extended later. A type can also be something else than an object, as you will see in a moment. Choose one for objects and stay with it. It is not worth an argument.

## Exactly these words
Here is something that many languages do not have. A type can be a few exact values.

```ts
type Status = 'open' | 'paid' | 'sent'

function label(status: Status) { return `This order is ${status}` }

label('payed')   // underlined: not one of the three
```

The upright line means or. This is called a union. The editor now offers the three words while you type, and a typing mistake can no longer slip through. It is perhaps the most useful line of TypeScript you will write today.

## The shape counts, not the name
```ts
type Named = { name: string }
const shout = (thing: Named) => thing.name.toUpperCase()

const helmet = { name: 'Helmet', price: 35 }
shout(helmet)   // fine
```

Nobody ever said that a helmet is a Named. But it has a name, and that is enough. TypeScript looks at the shape. If it fits, it fits. In Java or C# you would have to announce that beforehand.

There is one exception that surprises people. Write the object directly in the call, with a field that is not in the type, and you do get a warning. Probably it is a typing mistake, and that is why it warns.

## What do you get?
**Q.** A product has no discount. What is the discount of that product?

Undefined. The question mark means: it is there, or it is undefined. So you say yourself what to do in that case.

**Q.** Why is a union of three words better than just text?

Text allows everything, also a typing mistake. With a union only those three can exist, and the editor lists them for you.

```quiz
? What does a question mark behind a field name mean?
+ The field may be missing
- The field is a question
- The field is secret
! You have to say what missing means before you use it.
? Which type fits the state of an order best?
+ A union of a few exact words
- Any text
- A number that everybody must remember
! Then an impossible state cannot be written down.
? When does an object fit a type?
+ When it has the right shape
- When it was announced to have that type
- When it has the same name
! TypeScript looks at the fields.
```
