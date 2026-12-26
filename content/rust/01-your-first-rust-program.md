# Your first Rust program
% Learn Rust by listening: your first program and Cargo
> Rust has a reputation: fast, safe and difficult. The first two are true. The third is mostly a matter of who explains it, and in which order.

## What Rust promises
In C you clean up memory yourself, and one mistake is a hole for burglars. In Java or Go a helper cleans up behind you, and sometimes it takes a moment of your time. Rust does neither. The compiler works out, while building, when each thing can go. So no helper while it runs, and no mistakes by tired people.

You pay with a strict teacher. The compiler refuses a lot. But it explains why, often with the exact line that would help. Learn to read those messages. They are the best course there is.

## Cargo
```bash
cargo new shop
cd shop
cargo run
```

Cargo makes a project, builds it, runs it, fetches packages and runs your tests. A package is called a crate. You will hardly ever call the compiler itself.

```rust
fn main() {
    let name = "Ada";
    println!("Hello, {name}");
}
```

The exclamation mark means that print line is a macro: code that writes code. You can forget that for now. The name between curly brackets is filled in.

## Fixed, unless you say so
```rust
let price = 799;
price = 749;          // error: cannot assign twice

let mut stock = 12;
stock -= 1;           // fine
```

A variable does not vary, unless you write mut, which stands for mutable. It feels like the world upside down. But when you read a long function, it is a gift. Everything without mut is still what it was at the top.

## Types, mostly worked out
Rust knows the type from the value. For functions you do write it down.

```rust
fn with_tax(price: f64, percent: f64) -> f64 {
    price * (1.0 + percent / 100.0)
}
```

F 64 is a number with decimals. For whole numbers there is i 32, and u 32 if it can never be below zero.

And look at the last line. There is no return, and no semicolon. The last expression of a block is its value. Add a semicolon, and the function gives back nothing, and the compiler asks where your number went. That is mistake number one of every beginner.

## What happens?
**Q.** You leave out mut, and lower the stock. What happens?

It is not built. The message names the line, and suggests the word mut. You decide whether that is what you meant.

**Q.** You put a semicolon behind the last line of the function. What does the compiler say?

That it expected a number with decimals, and found nothing. The semicolon threw the value away.

```quiz
? What does mut mean?
+ This variable may change
- This variable is silent
- This variable is shared
! Without it, a value stays what it is.
? Who cleans up memory in Rust?
+ The compiler decides it while building
- You, by hand
- A helper that runs along with the program
! So there are no pauses and no forgotten pieces.
? What is a crate?
+ A package
- A mistake
- A list
! Cargo fetches them for you.
```
