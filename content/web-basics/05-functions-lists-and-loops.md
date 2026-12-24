# Functions, lists and loops
% JavaScript functions, arrays and loops for beginners
> Give a piece of work a name, put things in a row, and do something with each of them. That is what most programs do, most of the time.

## A recipe with a name
A function is a recipe. You write it once, and afterwards you only call its name.
```js
function withTax(price) {
  return price * 1.21;
}

withTax(100);  // 121
withTax(50);   // 60.5
```

What stands between the round brackets is the ingredient. In the recipe we call it price, and only when you call the function does it get a value. The word return hands over the result. After that word the function stops.

A good function does one thing, and its name says which. Do you need the word and in the name, then you probably have two functions.

## Things in a row
```js
const fruits = ["apple", "pear", "plum"];
fruits[0];        // "apple"
fruits.length;    // 3
fruits.push("fig");
```

A list stands between square brackets. We call it an array. Counting starts at zero, so the first one has number zero and the last one has the length minus one. It feels strange for a week, and then never again.

## Things with properties
```js
const book = { title: "Dune", pages: 612, read: false };
book.title;   // "Dune"
```

Between curly brackets you describe one thing with several properties. That is an object. With a dot you ask for one of them. A list of objects is what you will meet most often: products, messages, players.

## One by one
```js
for (const book of books) {
  console.log(book.title);
}
```

This is a loop. Read it as: for every book in the books, show the title. With three books it runs three times, with a thousand books it runs a thousand times, and your code stays the same.

## Three friends
There are a few functions on every list that do the loop for you. You tell them what has to happen with one item.
```js
books.filter((book) => book.read);     // only the ones you read
books.map((book) => book.title);       // a list of titles
books.find((book) => book.pages > 600) // the first thick one
```

- `filter`{filter} keeps what passes the test.
- `map`{map} makes something new out of every item.
- `find`{find} returns the first one that fits.

The arrow is a short way to write a function. On the left the ingredient, on the right the result. Read it as: give me a book, and I return its title.

## Is this true?
**Q.** A function without return is useless. True?

No. It can also do something, such as show a message. But then do not expect an answer from it, because you get undefined.

**Q.** A list has four items. Which number has the last one?

Three, because counting starts at zero.

**Q.** `filter`{Filter} removes items from your list. True?

No. You get a new list, and the old one stays as it was. That is pleasant, because nothing changes behind your back.

## Where does the change go?
**Q.** The tax rate appears in seven places, and it changes. What do you do?

You make one function, or one const, and use it seven times. Next time you only change one line. Do that as soon as you copy something for the second time.

```quiz
? What does `return` do?
+ It hands over the result and stops the function
- It starts the function again
- It shows something on the screen
! What stands below it does not run any more.
? What is `fruits[1]` in `["apple", "pear", "plum"]`?
+ `"pear"`
- `"apple"`
- `"plum"`
! Zero is the first one, so one is the second.
? You want a list with only the names of all players. What do you use?
+ `map`
- `filter`
- `find`
! Every player becomes a name, so the list keeps its length.
? How do you describe one product with a name and a price?
+ With an object
- With a loop
- With a string
! An object holds properties that belong together.
```
