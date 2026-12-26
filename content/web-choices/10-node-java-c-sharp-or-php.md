# Node, Java, C# or PHP?
% Node, Java, C# or PHP: choosing a back-end language
> Go, Python and Rust are not the only ones at the door. Most of the servers in the world run on four others, and each has a good reason to be there.

## Node: one language on both sides
Node runs JavaScript outside the browser. So the front end and the back end share a language, and with TypeScript even the same types. One person can follow a feature from the button to the database.

Node does its work on one main thread, and it is very good at waiting. While one request waits for the database, it helps the next. But give that thread a heavy calculation, and everybody waits.

```js
app.get('/slow', (request, response) => {
  let n = 0
  for (let i = 0; i < 5e9; i++) n += i   // nobody else gets an answer now
  response.send(String(n))
})
```

That work belongs in a separate worker, or in another program. Choose Node for web applications with a lot of talking and little calculating, and for teams that already write TypeScript.

## Java: built to last
Java has been around since the nineties, and it takes old promises seriously. Code from many years ago often still runs. Its virtual machine has been tuned for decades and is fast. Nearly every bank runs on it, and Spring is the framework you will meet.

It used to be known for writing much to say little. Newer versions are a good deal shorter. Choose Java where a system must live for twenty years and many teams work on it.

## C#: modern and complete
C# started as an answer to Java, and has grown into a language of its own. With ASP.NET you get one well-documented whole: pages, interfaces, login, databases. It runs on Windows, Linux and Mac, and it is quick.

You meet it in companies that work with Microsoft, and in games, because the Unity engine uses it. If you followed our back-end course, you already know the way it thinks.

## PHP: the web, and nothing but the web
PHP is easy to laugh at and hard to beat at what it was made for. Put a file on a cheap server, and it works. WordPress runs on it, and with that a large part of all websites.

Each request starts fresh and forgets everything at the end. That sounds wasteful, but it prevents a whole kind of mistake, because one visitor cannot leave a mess for the next. Modern PHP has types, and Laravel is a framework that many people truly enjoy.

## They all can do it
Now the honest part. For an ordinary application with forms, a login and a database, all four work, and so do Go and Python. The user cannot tell them apart. So look at the people, at the company around you, and at what already runs there. A second language in a small team is a second everything: two ways to test, to update, and to be woken up at night.

## If the teacher asks
**Q.** What does it mean that Node has a single main thread?

Your JavaScript runs on one thread, which switches between requests while they wait for the network or the disk. That is efficient for much waiting. But one heavy calculation blocks all other requests, so you move that to a worker thread or another service.

**Q.** What is an advantage of the same language in front end and back end?

The team shares knowledge, tools and types. If a field changes, the checker warns on both sides. One person can build a whole feature. It is not a reason to put everything in one place, because the browser and the server have different jobs and different dangers.

**Q.** Why would a company still choose PHP today?

It is cheap to host, there are many developers, and WordPress and Laravel solve a lot at once. Every request starts clean, which makes it robust. For websites and shops that is often exactly what is needed.

```quiz
? What is Node bad at on its main thread?
+ Long calculations
- Waiting for a database
- Sending JSON
! One thread is busy, and everybody waits.
? What happens to the memory of a PHP request when it is done?
+ It is forgotten
- The next visitor gets it
- It is written to a log
! Each request starts clean.
? Your small team runs everything in C#. Somebody wants the next service in Rust. What do you ask first?
+ What problem C# does not solve here
- Which logo is nicer
- How to rewrite everything
! A second language brings a second set of tools and worries.
```
