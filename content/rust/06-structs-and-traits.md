# Structs and traits
% Rust structs, impl and traits: shared behaviour explained
> Data in one place, behaviour in another, and a list of abilities that types can share. Rust has no classes, and you will hardly miss them.

## Data and behaviour
```rust
struct Bike {
    name: String,
    price: u32,
}

impl Bike {
    fn new(name: &str, price: u32) -> Self {
        Self { name: name.to_string(), price }
    }
    fn label(&self) -> String {
        format!("{} for {} euro", self.name, self.price)
    }
    fn discount(&mut self, amount: u32) {
        self.price = self.price.saturating_sub(amount);
    }
}
```

The struct holds the fields. In the block with impl are the functions that belong to it. And look at what each one asks of itself.

Label borrows, to read. Discount borrows, to write. If there were a function that only says self, it would take the bike, and it would be gone afterwards. You know those three from the lessons on ownership. Here they tell you, in one word, what a function does with your bike.

## An ability
```rust
trait Priced {
    fn price(&self) -> u32;

    fn is_cheap(&self) -> bool {
        self.price() < 50
    }
}

impl Priced for Bike {
    fn price(&self) -> u32 { self.price }
}
```

A trait describes an ability. Whoever wants to be priced must say what the price is. For that, you get is cheap for free. In other languages this is called an interface.

You always write down that a type has a trait. That differs from Go, where it follows by itself. But it can be done from both sides: you can give your own trait to a type of somebody else, even to a normal number.

## Functions for everything with that ability
```rust
fn total<T: Priced>(items: &[T]) -> u32 {
    items.iter().map(|item| item.price()).sum()
}
```

Read it as: for each type T that is priced. While building, Rust makes a separate version for every type that you use it with. So it is just as fast as if you had written it by hand.

If you want bikes and helmets in one list, you need something else: a box with something in it that is priced. It is chosen while running, and costs a tiny bit more.

```rust
let basket: Vec<Box<dyn Priced>> = vec![Box::new(Bike::new("City", 799))];
```

## Abilities as a present
Much of what you want to do is a trait. Printing for a programmer, comparing, copying, sorting. For many of them, the compiler can write the code itself.

```rust
#[derive(Debug, Clone, PartialEq)]
struct Helmet { size: char, price: u32 }
```

One line, and you can print a helmet, clone it, and compare it with another.

## Chains
You saw map and sum a moment ago. They come from the trait Iterator. You put small steps behind each other: take these, keep the cheap ones, take the name, collect them in a list. Nothing happens until the last step asks for it. And the result is as fast as a loop.

## Think along
**Q.** A method begins with self, without an ampersand. What happens to your bike after the call?

It is gone. The method became the owner. That is meant for a last step, such as turning a draft into an order.

**Q.** Why does the function total not accept a list of texts?

A text has no price. It does not have the ability that the function asks for, and the compiler says so at the call.

```quiz
? What is a trait?
+ An ability that types can share
- A field of a struct
- A sort of memory
! Elsewhere it is called an interface.
? What does "&mut self" tell you?
+ This method may change the value
- This method takes the value away
- This method only reads
! You see it before you read the code inside.
? What does derive do?
+ It lets the compiler write common abilities
- It copies a file
- It makes a type private
! Such as printing, cloning and comparing.
```
