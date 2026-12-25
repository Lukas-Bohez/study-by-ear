# Many things at once
% Rust threads, Arc, Mutex and async without data races
> In most languages, two threads that touch the same thing is a bug you find months later. In Rust it is an error message you read today.

## A thread takes what it needs
```rust
use std::thread;

let names = vec!["Ada", "Lin"];
let worker = thread::spawn(move || {
    println!("{} names", names.len());
});
worker.join().unwrap();
```

The word move says: the thread becomes the owner of what it uses. Leave it out, and the compiler refuses. The thread might live longer than this function, and then the list would be gone while it is still reading.

You see that it is the same rule as always. One owner, and nothing may disappear while somebody looks at it. For threads it needs no extra rules. That is why people call this fearless concurrency.

## Counting together
Ten threads want to raise one counter. If you try to simply share it, it is not built. You need two things.

```rust
use std::sync::{Arc, Mutex};

let count = Arc::new(Mutex::new(0));
let mut workers = vec![];

for _ in 0..10 {
    let count = Arc::clone(&count);
    workers.push(thread::spawn(move || {
        *count.lock().unwrap() += 1;
    }));
}
for worker in workers { worker.join().unwrap(); }
println!("{}", *count.lock().unwrap());   // 10
```

An Arc is a shared owner. It keeps count of how many still need the value, and the last one cleans up. A Mutex is a room with one key. You get the value only by asking for the key, and when you leave the room, you give it back by yourself.

In other languages the lock lies next to the data, and you have to remember that they belong together. Here the data is inside the lock. You cannot reach it without the key. Forgetting is not possible.

## Or send messages
```rust
use std::sync::mpsc;

let (send, receive) = mpsc::channel();
for id in 1..=3 {
    let send = send.clone();
    thread::spawn(move || send.send(format!("worker {id} is done")).unwrap());
}
drop(send);
for message in receive { println!("{message}"); }
```

A channel, just as in Go. And there is a nice detail. What you send away, you no longer own. So you cannot change it by accident while the other side reads it.

We throw away our own sender at the end. As long as one sender lives, the receiver waits for more.

## Async: a lot of waiting
Threads are good for calculating. If you have ten thousand connections that mainly wait, you use async.

```rust
async fn fetch(url: &str) -> Result<String, reqwest::Error> {
    reqwest::get(url).await?.text().await
}
```

At each await the function may pause, and something else gets a turn. Here is what surprises people: calling an async function does nothing. You get a plan. Only when you wait for it does it run. And something has to carry out the plans, a runtime. Rust does not include one, and most people use Tokio.

Async makes Rust harder. For a small tool, threads are often enough. Do not begin with it because it sounds modern.

## What does it not solve?
Rust prevents two threads from damaging the same data. It does not prevent them from waiting for each other forever. If one holds key A and wants B, and the other holds B and wants A, everything stands still. That is a deadlock, and it exists in Rust as well.

## What happens?
**Q.** You forget to ask for the lock, and raise the counter directly. What happens?

It is not built. The number is inside the Mutex, and there is no other way to it.

**Q.** You call an async function and do not wait for it. What is printed?

Nothing. You only made a plan. The compiler gives a warning about it.

```quiz
? What does an Arc do?
+ It lets several threads own the same value
- It draws a curve
- It makes a value faster
! The last one to leave cleans up.
? Why can you not forget the lock?
+ The data is inside the Mutex
- The compiler writes it for you
- Every variable has a lock
! There is no way around the key.
? What can still go wrong in safe Rust?
+ Two threads wait for each other forever
- Two threads write to the same number without a lock
- A pointer to memory that was cleaned up
! A deadlock is not a memory mistake.
```
