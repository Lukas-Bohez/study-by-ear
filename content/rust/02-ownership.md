# Ownership
% Rust ownership explained simply: one value, one owner
> This is the one idea that makes Rust different. It has three rules, and you already know them from a library book.

## The three rules
1. Each value has an owner.
2. There is only one owner at a time.
3. When the owner goes away, the value is cleaned up.

That is all. The rest of this lesson is about what follows from it.

## Giving away
```rust
let first = String::from("City");
let second = first;

println!("{second}");
println!("{first}");      // error: value borrowed after move
```

In most languages, first and second would now both point to the same text. In Rust, the text has moved. Second is the owner, and first is empty-handed. The compiler does not let you use it any more.

Why so strict? Imagine that both were owners. At the end of the function, both would clean up the same text. Twice. In C that is a real mistake, and burglars have used it for forty years. With one owner it cannot happen.

It is like giving somebody a book. After that you cannot read in it, however well you remember the cover.

## The same with functions
```rust
fn print_label(name: String) {
    println!("Bike: {name}");
}

let name = String::from("City");
print_label(name);
print_label(name);        // error: use of moved value
```

The function became the owner. When it ended, the text was cleaned up. The second call has nothing left to give.

There are two ways out. You make a copy, with clone. Or you lend it, which is what the next lesson is about. Lending is almost always better. But if you are stuck as a beginner, a clone is no shame. It costs a little memory, and you can go on.

## Small things are simply copied
```rust
let a = 5;
let b = a;
println!("{a} {b}");      // 5 5
```

Now it works. A number is so small that copying is as cheap as pointing. Numbers, a yes or no, a single character: they are copied, not moved. A text or a list has its contents somewhere else in memory, and that part has to have one owner.

## Cleaning up without thinking
```rust
{
    let order = String::from("1042");
    println!("{order}");
}   // here order goes away, and its memory too
```

At the closing bracket the owner disappears, and so does the value. This works for more than memory. A file closes itself. A lock opens itself. A connection hangs up. You cannot forget it, because there is nothing to remember.

## What happens?
**Q.** You put a text in a list, and then print the variable. What does the compiler say?

That the value was moved. The list is the owner now. Print it from the list, or put in a clone.

**Q.** You do the same with the number five. Does it work?

Yes. Numbers are copied. The list has its own five, and you still have yours.

```quiz
? How many owners does a value have?
+ One
- As many as you like
- None, unless you ask
! That is how Rust knows when to clean up.
? What happens to a String when you assign it to another variable?
+ It moves, and the first can no longer be used
- Both can use it
- It is translated
! There is one owner, and it is now the second one.
? Why does the same work with a whole number?
+ Small values are copied
- Numbers have no memory
- The compiler forgets numbers
! Copying a number is as cheap as pointing to it.
```
