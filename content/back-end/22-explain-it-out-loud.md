# Explain it out loud
% How to explain code in an oral exam, with examples
> You know it, but the words do not come. That is not a lack of knowledge, but a lack of practice in speaking. Here is a method, and then ten questions to try it on.

## Four steps

- What: one sentence with what it is.
- Why: which problem it solves.
- Where: a place in your own project where you use it.
- But: when it goes wrong, or when you do not use it.

What, why, where, but. The last step is worth the most. Somebody who learned it by heart knows what it is. Somebody who understands it also knows when not to use it.

## An example
The teacher points at a line and asks: what is that c t? Listen to the four steps.

What: it is a cancellation token, a signal that work may stop.

Why: when the customer closes the page, the server would otherwise keep working for nobody.

Where: here I receive it in the endpoint, and I pass it to the query in the service.

But: when storing a payment I do not pass it, because stopping halfway would be worse there.

That took twenty seconds, and there is nothing left to ask.

## When you do not know
Say what you do know, and how you would find out. For example: I do not know this method, but it returns a task and takes a token, so I think it talks to something outside. I would look in the documentation, or put a breakpoint here.

That is a good answer. Guessing with a firm voice is not, because the next question will show it.

## Reading a piece of code
Do not read the symbols aloud. Tell the story from the outside to the inside. What comes in? What goes out? What can go wrong on the way? Only then go into the lines.

## Ten questions, out loud
**Q.** Why is this method async?

Because it waits for the database. During that time the thread is free for other requests. If it only calculated something, async would bring nothing.

**Q.** Why does this class ask for an interface, and not for the class itself?

Then it does not depend on one implementation. In a test I give a fake one, and later I can replace the real one without changing this class.

**Q.** Why is the context scoped?

It remembers the objects of one request, and it cannot do two things at once. If all requests shared it, they would get in each other's way.

**Q.** Why do you return a DTO here, and not the entity?

So that I decide what leaves the API. A new column in the table does not become visible by itself, and the client does not break when I change the table.

**Q.** What happens here when two people do this at the same time?

Both can pass the check in the code. The unique index in the database refuses the second one. I turn that error into a 409 with a clear message.

**Q.** How do you know that this works?

I have a unit test for the rule, with the edges, and an integration test for the whole road from the request to the database. I have also seen the test fail, by breaking the code on purpose.

**Q.** What would you do differently with a thousand times as many users?

First I would measure where the time goes. Then I would look at the queries and indexes, then at a cache for what is read often, and after that at more copies of the server. I would not start with the last one.

**Q.** Why is this rule in the service, and not in the endpoint?

Because it is a rule of the company, and has nothing to do with HTTP. Here I can test it without a server, and a background job can use it as well.

**Q.** What could an attacker try here?

Change the id in the address, to see the ride of somebody else. That is why the query also looks at the owner from the token. And send strange input, so I check that at the border.

**Q.** What are you least happy about?

Name one real thing, and what you would do about it. For example: the invoice is still sent during the request. With more time I would put it on a queue. Whoever knows the weak spot of their own work understands it.

```quiz
? Which four steps make a complete answer?
+ What, why, where, but
- Who, when, how much, thank you
- Name, date, version, author
! The "but" shows that you know the limits.
? You do not know a method. What do you do?
+ Say what you can see, and how you would find out
- Guess with a firm voice
- Say nothing
! Finding out is exactly what the job is about.
? How do you start when you explain a piece of code?
+ With what comes in and what goes out
- With the first bracket
- With the name of the file
! From the outside to the inside, as in a story.
```
