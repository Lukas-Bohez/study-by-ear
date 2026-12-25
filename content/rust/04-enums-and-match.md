# Enums and match
% Rust enums, match and Option: life without null
> Something is there, or it is not. An order is open, paid or sent. Rust has one tool for all of this, and it makes you think of every case.

## One of these
```rust
enum Payment {
    Cash,
    Card { last_four: String },
    Voucher(u32),
}
```

An enum says: it is one of these. In many languages an enum is just a list of names. In Rust each form can carry its own data. Cash needs nothing. A card has its last four digits. A voucher has an amount.

## Match: all cases, please
```rust
fn describe(p: &Payment) -> String {
    match p {
        Payment::Cash => "paid in cash".to_string(),
        Payment::Card { last_four } => format!("card ending in {last_four}"),
        Payment::Voucher(amount) => format!("voucher of {amount} euro"),
    }
}
```

Match looks which form it is, and takes the data out at the same time. You can only reach the last four digits when it really is a card.

And now the best part. Next month somebody adds a form: bank transfer. This function is not built any more. Neither are the four others that look at a payment. The compiler hands you the list of places to change. You cannot forget one.

## No null
The man who invented null once called it his billion-dollar mistake. A value that can be secretly missing, everywhere. Rust has no null. If something can be missing, it says so in the type.

```rust
enum Option<T> {
    Some(T),
    None,
}
```

This is an ordinary enum, and it comes with the language. There is something, or there is nothing.

```rust
let stock = std::collections::HashMap::from([("helmet", 12), ("lock", 0)]);

match stock.get("lamp") {
    Some(n) => println!("{n} left"),
    None => println!("never sold one"),
}
```

Get does not give you a number. It gives you perhaps a number. You cannot calculate with perhaps. You first have to open the box, and then you see both cases.

## Shorter forms
If only one case matters, there is a shorter way.

```rust
if let Some(n) = stock.get("helmet") {
    println!("{n} helmets");
}

let locks = stock.get("lock").copied().unwrap_or(0);
```

The first reads as: if there is something in it, call it n. The second says: open it, and if there is nothing, take zero.

You will also see unwrap, without anything behind it. It says: I am sure that there is something in it. If you are wrong, the program stops. Fine in an experiment. In real code it is a small bet, each time.

## What happens?
**Q.** You add a fourth form of payment, and change nothing else. Does it build?

No. Every match that does not mention the new form is a mistake. That is exactly what you want.

**Q.** The box is empty, and you call unwrap. What happens?

The program panics, and stops. With unwrap or, it would have taken your spare value.

```quiz
? What can an enum in Rust do that a plain list of names cannot?
+ Each form can carry its own data
- It can change its name
- It uses no memory
! A card has digits, cash has nothing.
? How does Rust show that something may be missing?
+ With the type Option
- With null
- With an empty text
! You have to look at both cases.
? You add a case to an enum. What does the compiler do?
+ It points out every match that forgets it
- Nothing
- It writes the code for you
! That is your list of places to change.
```
