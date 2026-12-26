# Defend your choice
% How to explain a technical choice in an exam or interview
> A good choice that you cannot explain sounds like luck. In this lesson you practise saying it out loud, in half a minute.

## Four sentences
Use this order, and you will hardly ever get stuck.

1. The situation: what did we need, and what would have been a failure?
2. The options: which two or three did I look at?
3. The reason: what decided it?
4. The price: what did we give up, and when would I choose differently?

The fourth sentence makes the difference. Everybody can name advantages. Somebody who can name the price has really looked.

## Listen to one
We needed a web shop that Google can find, made by three people in ten weeks. I looked at plain React, Next, and server pages in PHP. I chose Next, because all three of us knew React, and it makes the pages on the server. The price is a more complicated build, and we depend on one framework for a lot. For a site with only text I would have made static pages.

That took half a minute. And every follow-up question already has a beginning.

## Write it down while it is fresh
In a year, nobody remembers why. So put a small note in the project for each large choice. Such a note is called a decision record.

```markdown
# 3. We use Postgres

Date: 2026-03-02. Status: accepted.

Situation: orders, customers and stock are connected, and the owner wants reports.
Options: Postgres, MongoDB, SQLite.
Choice: Postgres, for foreign keys and reports in SQL.
Price: a server to look after. SQLite had been simpler, but two programs write at once.
```

Ten lines. If somebody wants to change it later, they do not have to guess whether there was a reason.

## Words to avoid
Say no longer: it is better, it is modern, everybody uses it. Each of those invites the question: better at what? Say instead: with this, we could do that, and it cost us this.

And it is fine to say: I had used it before, and we had little time. That is a real reason. So is: today I would do it differently. It shows that you learned something.

## Now you
Stop after each question, and answer it out loud. Then listen.

**Q.** You built your project in Vue. Why not in React?

The team knew HTML and CSS well, and Vue templates are close to that. We needed pages and shared data, and Vue has official packages for both. React has more packages and more jobs, but we did not miss anything. For a phone app next to it, I would look at React again.

**Q.** Your API is in Python. Would Go not have been faster?

At calculating, yes. But we measured that nearly all time goes to the database. And we use a Python library for the predictions, so another language would have meant a second service. If we ever have thousands of connections open at once, I would reconsider.

**Q.** Why TypeScript, when the project is so small?

Four people worked on the same components, and the properties changed every week. The checker showed at once what broke. It cost us a build step and an afternoon of learning. For a script of one page I would have left it out.

**Q.** Why did you not use microservices?

We are one team, and release everything together. Separate services would have added a network with time limits and lost messages, and solved no problem of ours. We did keep separate modules, so that a part can leave later.

```quiz
? Which sentence is forgotten most often?
+ What the choice cost
- What the product is called
- Which options are popular
! Somebody who names the price has really compared.
? What is a decision record?
+ A short note on what was chosen, and why
- A contract with a customer
- A list of all bugs
! Your future colleague will be grateful, and that may be you.
? Which reason is honest and good enough?
+ We knew it already and had ten weeks
- It is the most modern one
- Everybody uses it
! Time and knowledge are real limits.
```
