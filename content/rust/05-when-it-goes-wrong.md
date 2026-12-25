# When it goes wrong
% Rust error handling: Result, the ? operator and panic
> A result is a box with either the answer or the reason why there is none. And one small sign keeps your code readable.

## Either this or that
```rust
enum Result<T, E> {
    Ok(T),
    Err(E),
}
```

You know Option: something or nothing. A Result goes one step further. If there is no answer, it tells you why. Everything that can fail gives you one: opening a file, reading a number, asking a server.

```rust
match "35 euro".parse::<u32>() {
    Ok(price) => println!("costs {price}"),
    Err(reason) => println!("not a number: {reason}"),
}
```

The price only exists in the first line. It is impossible to use it by accident when it failed.

## The question mark
Often you cannot repair it here. You want to pass it on to whoever called you. That would become a lot of match. So there is one sign for it.

```rust
use std::{fs, io};

fn first_line(path: &str) -> Result<String, io::Error> {
    let text = fs::read_to_string(path)?;
    Ok(text.lines().next().unwrap_or("").to_string())
}
```

The question mark says: if it worked, open the box and go on. If it failed, stop here and hand the error to my caller. In Go you write three lines for this. In Python you write nothing, and see nothing. Here it is one sign, and you can still see it.

It only works in a function that gives back a Result itself. That is logical, because where else should the error go?

## Two sorts of errors in one function
Reading the file can fail, and so can understanding the number. Those are two different types. In a program, you can say: any error will do.

```rust
use std::error::Error;

fn read_price(path: &str) -> Result<u32, Box<dyn Error>> {
    let text = std::fs::read_to_string(path)?;
    let price = text.trim().parse()?;
    Ok(price)
}
```

In a library, you make an enum of your own errors, because others want to know which one it was. Two crates are used so often that you should know their names. Anyhow is for programs, and thiserror is for libraries.

## Panic is something else
A panic stops the program, or at least that thread. It is meant for a mistake in the program itself. You ask for item ten of a list of three. That is not something to handle, that is something to repair.

A file that is not there is no mistake in your program. The world is like that. So that is a Result.

## Main can fail too
```rust
fn main() -> Result<(), Box<dyn Error>> {
    let price = read_price("price.txt")?;
    println!("It costs {price} euro");
    Ok(())
}
```

If something fails, the program prints the error and ends with a code that says so. For a small tool, that is all you need.

## What happens?
**Q.** The file exists, but contains the word cheap. What does read price give back?

An error from the second question mark. Reading worked, understanding did not. The last line is never reached.

**Q.** You call a function that gives a Result, and do nothing with it. What happens?

It builds, but you get a warning that the Result is not used. Somebody forgot to look whether it worked.

```quiz
? What does the question mark do when something failed?
+ It hands the error to the caller
- It tries again
- It prints the error and goes on
! And if it worked, you get the value.
? A file does not exist. What suits that?
+ A Result with an error
- A panic
- An empty text without a word
! That can simply happen, so the caller must know.
? When is a panic right?
+ When the program itself has a mistake
- When a user types something wrong
- When the network is slow
! You do not handle that, you repair it.
```
