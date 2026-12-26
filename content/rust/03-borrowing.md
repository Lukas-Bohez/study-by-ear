# Borrowing
% Rust borrowing and references: & and &mut explained
> You do not have to give a book away to let somebody read it. You lend it. Rust has two sorts of lending, and one rule between them.

## Let somebody look
```rust
fn print_label(name: &String) {
    println!("Bike: {name}");
}

let name = String::from("City");
print_label(&name);
print_label(&name);       // fine, it is still ours
```

The sign in front, an ampersand, means: borrowed. The function may look, and gives it back when it ends. The owner stays the owner. This is called a reference.

## Let somebody write
```rust
fn add_label(name: &mut String) {
    name.push_str(" bike");
}

let mut name = String::from("City");
add_label(&mut name);
println!("{name}");       // City bike
```

Now you lend it with a pencil. You have to say so in both places: in the function, and at the call. So when you read the code, you see right away that the name may come back changed.

## The rule
At any moment you may have one of two things. As many readers as you like. Or exactly one writer, and nobody else.

Think of a whiteboard in a meeting room. Ten people can read it together. But if somebody wipes it and writes, nobody should be copying from it at that moment, or they go home with half a sentence.

```rust
let mut prices = vec![799, 35, 60];
let first = &prices[0];
prices.push(1299);        // error: cannot borrow as mutable
println!("{first}");
```

Why is this wrong? If the list has to grow, it may move to another place in memory. Then first points to a place where nothing is left. In C this compiles, and works, until it does not. Rust sees that you still need first later on, and refuses.

Move the print line above the push, and all is well. The reader is done before the writer begins. So the order of your lines matters, and often that is the whole repair.

## Lending something that is gone
```rust
fn longest() -> &String {     // error: missing lifetime specifier
    let name = String::from("City");
    &name
}
```

The name is cleaned up when the function ends. You would lend out a book that has just been burnt. Give back the String itself, and the caller becomes the owner.

Sometimes the compiler asks for a lifetime: a name with an apostrophe in front. With that you answer one question. From which of these inputs did I borrow the output? You will need it less often than people say.

## Borrow a piece
For a function that only reads text, there is a better type than a borrowed String. It is called str, and it is a view on a piece of text, wherever it lives.

```rust
fn initial(name: &str) -> Option<char> { name.chars().next() }
```

It accepts a String as well as a fixed text. For lists the same exists, and it is called a slice.

## Think along
**Q.** Three functions read the same list at the same time. Does Rust allow it?

Yes. There may be as many readers as you like, as long as nobody writes.

**Q.** You walk through a list, and want to remove items from it along the way. What does the compiler say?

It refuses. Walking is reading, removing is writing. Use retain, which keeps the ones you want, or collect the names first and remove them afterwards.

```quiz
? How many writers may there be at the same time?
+ One, and then no readers
- As many as there are readers
- Two
! Many readers or one writer.
? Why may a list not grow while you point to an item?
+ The list may move to another place in memory
- Lists have a fixed length
- Items have no address
! Your pointer would then point to nothing.
? What do you use for a function that only reads text?
+ A borrowed str
- A String that it owns
- A list of characters
! It fits every sort of text, and takes nothing away.
```
