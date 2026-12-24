# Asking a database
% SQL for beginners: select, where and join by ear
> A database remembers what a page forgets. You ask it questions in a language from the seventies that reads almost like English.

## Tables
Think of a spreadsheet with strict rules. A table is about one kind of thing, for example books. Every row is one book. Every column is one property, and it always holds the same kind of value.

Every row has a number of its own, the id. Titles can be the same, that number never is.

## Your first question
```sql
SELECT title, pages
FROM books
WHERE pages > 300
ORDER BY pages DESC
LIMIT 10;
```

Read it out loud. Select the title and the pages, from the books, where the pages are more than three hundred. Order them by pages, the thickest first, and give me at most ten. Say every question like this before you write it, and the code follows by itself.

You say what you want, not how to look for it. The database chooses the way.

## Two tables together
Where do you keep the author? If you write the name with every book, you have to correct a mistake in fifty places. So authors get a table of their own, and a book only remembers the number of its author.
```sql
SELECT books.title, authors.name
FROM books
JOIN authors ON authors.id = books.author_id;
```

With join you lay the two tables next to each other. After the word on you say what has to match: the number of the author, and the number that the book remembered.

## Counting
```sql
SELECT author_id, COUNT(*) AS total
FROM books
GROUP BY author_id;
```

This makes a pile of books for every author, and counts each pile. Whenever you hear the word per in a question, such as sales per month, you need group by.

## Changing something
```sql
INSERT INTO books (title, pages) VALUES ('Dune', 612);
UPDATE books SET pages = 620 WHERE id = 7;
DELETE FROM books WHERE id = 7;
```

Look at the end of the last two lines. Without where, the change is for all rows. Every developer has a story about that. So first write a select with the same where, look at what you get, and only then change it.

## If you see this, it is
**`SELECT`{select} with a star?** All columns. Fine to look around, but in a program you name what you need.

**`LIKE 'A%'`{like, A, percent}?** Everything that starts with an A. The percent sign stands for anything.

**`NULL`{null}?** Unknown. It is not zero and not an empty text. You look for it with `IS NULL`{is null}.

**`INDEX`{index}?** The register at the back of a book. Searching becomes fast, writing becomes a bit slower.

## Is this true?
**Q.** You glue the text of a visitor into your question. Is that a problem?

Yes, a serious one. The visitor can finish your sentence and add one of their own, such as delete everything. Send the value separately, as a parameter. Then the database always treats it as a value.

**Q.** The browser talks to the database directly. True?

No. A server stands in between, and checks who you are and what you may see. Anything in the browser can be read by the visitor, also a password.

## Where to go from here
You have now seen every part of a website once, from the address to the data. Build something small that you want to have yourself, such as a list of films. After that, the courses about interaction design, full stack and back end show how professionals do each part.

```quiz
? What happens with `DELETE FROM books` without `WHERE`?
+ All books are gone
- Nothing
- Only the first book is gone
! First write a select with the same where.
? Why does a book only remember the number of its author?
+ A name is then corrected in one place
- Names are secret
- Numbers look better
! With join you bring the name back.
? You want the number of sales per month. What do you need?
+ `GROUP BY`
- `LIMIT`
- `LIKE`
! Per is the word that gives it away.
? How do you safely use what a visitor typed?
+ As a parameter
- Between extra quotes
- In capital letters
! The database never reads it as a command.
```
