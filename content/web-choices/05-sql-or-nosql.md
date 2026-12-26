# SQL, NoSQL, or SQLite
% Postgres vs MongoDB vs SQLite: picking the right database
> Choosing a database shapes your app for years. Most projects do not need a giant distributed cluster; they need honest clarity about how their data connects.

## Relational SQL databases
Relational databases such as PostgreSQL and MySQL store data in structured tables with strict columns and links between them.

Orders point to customers, and line items point to products. The database itself enforces rules: no duplicate emails, no orphan orders pointing to a deleted customer, and transactions that either all succeed or all roll back together.

When money, bookings, accounts, or interconnected records are involved, a relational database is the boring, battle-tested default for a reason.

## Document NoSQL databases
Document databases such as MongoDB store JSON-like documents grouped into collections. Instead of splitting one blog post across four tables, you can store the post, its tags, and its metadata inside one nested document.

Reading that whole document takes a single lookup with no joins. That feels natural when your records are self-contained or their fields evolve quickly from item to item.

The trap appears when your data actually turns out to be deeply relational. Copying a user's name into a thousand embedded documents makes reads fast, until the user changes their name and you have to hunt down every copy.

## The quiet superpower: SQLite
SQLite is a full SQL database living in a single file right next to your server, with no separate database daemon to run or manage.

Developers used to dismiss it as a toy for phones and tests. On modern SSDs with write-ahead logging turned on, a single-server web app on SQLite can easily serve thousands of reads per second with microsecond latency, because there is no network hop between your server and your data.

It hits a ceiling when you need multiple separate servers writing to the same database at once. Until then, one file with scheduled backups is astonishingly reliable.

## Where Redis fits
Redis lives in RAM and answers in sub-millisecond time. Teams pair it beside a main database for rate limits, short-lived sessions, caches, and live leaderboards—never forgetting that memory is fast, small, and volatile compared to disk.

## If the teacher asks
**Q.** When should you pick a relational SQL database over a document NoSQL database?

Pick SQL when your data has clear relationships, needs joins across entities, or requires strict consistency and multi-step transactions, such as accounts, orders, or inventory.

**Q.** What is the main trade-off of embedding related data inside a NoSQL document?

Embedding makes reading a single record very fast because everything arrives in one fetch, but updating shared data that was duplicated across many documents becomes slower and harder to keep consistent.

**Q.** When is SQLite a genuinely strong production choice?

For single-server web applications, internal tools, and read-heavy sites where you want full SQL reliability with zero network latency and simple file-based backups, without running a separate database server.

```quiz
? Why is SQLite often faster for reads than a separate database server on a single-machine app?
+ It reads straight from local disk and memory with no network round trip
- It skips SQL parsing completely
- It never writes anything to disk
! Eliminating the network hop cuts query overhead down to microseconds.
? What is the biggest risk of duplicating a user's profile fields inside every NoSQL document they created?
+ Updating that field later requires finding and updating every copy
- JSON cannot hold text strings
- Databases refuse to index nested objects
! Denormalisation trades easy writes for faster reads.
? Which workload best fits Redis alongside a main database?
+ Rate-limiting counters, caches, and short-lived session lookups
- Long-term legal archives of ten terabytes of invoices
- Storing full-length 4K video uploads
! Redis keeps hot, small, fast-changing state in RAM.
```
