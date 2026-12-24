# JavaScript, the first steps
% Learn JavaScript from zero: values, variables and if
> A program remembers things, compares them and chooses. With those three you can already write something that thinks along.

## A place to play
You need nothing to begin. Press F12 in your browser and choose the tab Console. Type two plus three, press enter, and you get five. Every line in this lesson works there.

## Kinds of values
There are three kinds that you use all day. A number, such as 42. A piece of text, which always stands between quotes, and which we call a string. And a boolean, which is only true or false.

The kind matters. Two numbers with a plus are added. Two texts with a plus are glued together.
```js
5 + 5       // 10
"5" + "5"   // "55"
```

What a visitor types into a field is always text, even when it looks like a number. Remember that, because it is the first mistake everybody makes.

## Remembering
A variable is a name for a value. You make one with `const`{const} or with `let`{let}.
```js
const price = 12;
let amount = 1;
amount = amount + 1;
```

The first word means that the name always keeps this value. The second means that it may change. Start with the first one. Only change it when you notice that you have to. Whoever reads your code then knows what moves and what does not.

Look at the last line. In school that would be nonsense. Here the equals sign does not mean is the same as. It means becomes. The amount becomes the amount plus one.

## Text with a hole in it
```js
const name = "Noor";
const hello = `Hello ${name}, you pay ${price * amount} euros.`;
```

Between two backticks you can leave holes in a text. A dollar sign and curly brackets make the hole, and the value goes in. It reads much better than a row of pluses.

## Choosing
```js
if (amount === 0) {
  console.log("Your basket is empty.");
} else if (amount > 10) {
  console.log("That is a lot!");
} else {
  console.log("Thank you.");
}
```

Read it as a sentence. If the amount is zero, say this. Otherwise, if it is more than ten, say that. In all other cases, say thank you. Only one of the three happens, and the first one that is true wins.

You compare with three equals signs. One sign gives a value, three signs ask a question.

## If you see this, it is
**`&&`{two ampersands}?** Both sides must be true.

**`||`{two vertical bars}?** One of the two is enough.

**`!`{an exclamation mark} in front of something?** The opposite. True becomes false.

**`undefined`{undefined}?** There is nothing here yet. Usually you made a typing mistake in a name.

**`console.log()`{console log}?** Show me this value. It is the lamp that you use to look inside your program.

## Is this true?
**Q.** A red message means that you broke something. True?

No. It is help. It tells what went wrong and in which line. Read the first sentence slowly before you change anything.

**Q.** A field contains 5, and you add 1. You get 51. What happened?

The field gave you text, so the two were glued together. Put `Number()`{number} around it first, and you get six.

```quiz
? What is `"2" + "2"`{the text two plus the text two}?
+ `"22"`
- `4`
- An error
! Texts are glued together.
? When do you use `const`?
+ When the name keeps its value
- Only for numbers
- When the value changes often
! Start with const, and switch to let when you have to.
? What does one equals sign do?
+ It gives a value
- It compares
- It ends the line
! Comparing takes three.
? In an `if` with an `else if` and an `else`, how many parts run?
+ One
- All three
- Every part that is true
! The first one that is true wins, and the rest is skipped.
```
