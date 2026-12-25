# The difference between two things
% Back-end interview questions: 14 differences explained
> Teachers love this question: what is the difference between this and that? For each pair you get one sentence for both, and one example that sticks.

## How to answer
Do not start with details. First say what the two have in common. Then name the one thing in which they differ. Then give an example. Try it yourself before you listen to the answer.

## Talking over HTTP
**Q.** What is the difference between put and patch?

Both change something that exists. With put you send the whole new version, and it replaces the old one. With patch you send only what changes. Think of a new form against a correction on the old form.

**Q.** What is the difference between post and put?

With post you ask the server to create something, and the server chooses the address. Do it twice, and you have two. With put you name the address yourself. Do it twice, and there is still one. So put is idempotent, and post is not.

**Q.** What is the difference between 401 and 403?

Both mean that you do not get in. With 401 the server does not know who you are, so logging in may help. With 403 it does know, but you may not do this. Logging in again changes nothing.

**Q.** What is the difference between 400 and 500?

Both mean that it failed, but the question is whose fault it is. Everything that starts with four means that the client has to change the request. Everything that starts with five means that the server has a problem.

## In your code
**Q.** What is the difference between a class and an interface?

An interface says what something can do, and a class says how it does it. A price calculator can calculate a price. That is the interface. The weekend calculator is a class that does it in its own way.

**Q.** What is the difference between concurrency and parallelism?

Concurrency is one cook with three pots on the stove, who goes from one to the other. Parallelism is three cooks, each with one pot. Async gives you the first. Several processor cores give you the second.

**Q.** What is the difference between a cancellation token and a timeout?

A token is the signal that work may stop. A timeout is one reason to give that signal. The client leaving is another reason. So a timeout often uses a cancellation token to do its job.

**Q.** What is the difference between middleware and an endpoint filter?

Both run around your code. Middleware is for all requests, and knows only HTTP. A filter belongs to certain endpoints, and can also see their parameters. So logging goes in middleware, and checking one kind of input in a filter.

## Data
**Q.** What is the difference between a primary key and a foreign key?

A primary key identifies a row in its own table. A foreign key points to a row in another table. The number on your own house, and the address on an envelope.

**Q.** What is the difference between a cache and a database?

Both keep data. The database holds the truth, and may not lose anything. A cache holds a quick copy, and you may throw it away at any moment. If your app breaks when the cache is empty, it was not a cache.

**Q.** What is the difference between validation and a rule in the database?

Validation gives a friendly message early on, but it can be passed by, for example by two requests at once. A rule in the database is the last lock, and nobody gets past it. You want both.

## Safety and tests
**Q.** What is the difference between hashing and encrypting?

Encrypting can be undone with a key, and hashing cannot be undone at all. A letter in a safe, against a fingerprint. You hash passwords, because nobody ever has to read them again.

**Q.** What is the difference between a unit test and an integration test?

A unit test checks one piece on its own, fast and without a database. An integration test checks whether the pieces work together, with a real database. The brick, and the wall.

**Q.** What is the difference between a mock and a stub?

Both replace something real in a test. A stub only gives a fixed answer. With a mock you also check afterwards how it was called, for example whether exactly one invoice was sent.

```quiz
? You send the same post twice after a bad connection. What can happen?
+ Two things are created
- Nothing, post is idempotent
- The first one is deleted
! Put would give one result, however often you send it.
? Logging in again does not help. Which status fits?
+ 403
- 401
- 500
! The server knows you, and still says no.
? One cook, three pots. What is that?
+ Concurrency
- Parallelism
- A race condition
! For parallelism you need three cooks.
? Your cache is suddenly empty. What should happen?
+ The app is slower for a moment, but still right
- Data has been lost
- Nobody can log in any more
! A cache is a copy. The truth is in the database.
```
