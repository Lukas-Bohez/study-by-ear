# A fast API
% How to make an API fast: caching, paging and async
> Speed is mostly about not doing work: fewer rows, fewer bytes, fewer queries and less waiting. First you measure, then you choose the right remedy.

## Measure first
A feeling is not a measurement. Take one slow request and find out where the time goes. How many queries does it send? How many rows come back? How large is the answer? How long does the database need?

Look at the slow end and not only at the average. If the average is 80 milliseconds, but one in twenty requests takes three seconds, then many people have a bad experience. That is why teams look at the 95th percentile: the time within which 95 percent of all requests are done.

## Async is about waiting
A thread that waits for the database does nothing useful. With await, it goes back to the pool and helps another request in the meantime. A single request does not get faster. The server can handle more of them at the same time.

```csharp
app.MapGet("/api/stations/{id:int}", async (int id, BikeContext db, CancellationToken ct) =>
    await db.Stations.AsNoTracking()
        .Where(s => s.Id == id)
        .Select(s => new StationDetail(s.Id, s.Name, s.Bikes.Count(b => b.IsFree)))
        .FirstOrDefaultAsync(ct)
        is { } station ? Results.Ok(station) : Results.NotFound());
```

The last parameter, c t, is the cancellation token. It is a signal that the client has gone. You hand it to the query, because the database cannot know that by itself. Then the query stops as well, instead of working on for nobody.

## Pages
Never return a whole table. Ask for a page number and a size, and limit the size. Otherwise somebody asks for a million rows.

With skip and take, you jump over the earlier rows. The database still has to walk past them. Page three is fine, page ten thousand is slow. For long lists, use a cursor: give me twenty rides that are older than this one. The database finds that place directly through the index.

Always sort on something unique. If two rides have the same start time, their order can differ per request. Then a row appears twice, or not at all. Add the id as a second sort key.

## Caching
A cache keeps an answer, so that you do not have to calculate it again. The hard question is always: when is it no longer true?

- In the browser, with a cache control header. Right for pictures and lists that rarely change.
- In the memory of the server. Very fast, but each copy of the server has its own.
- In a shared cache such as Redis. All copies see the same, at the price of a short trip over the network.

An ETag is a fingerprint of the answer. The browser sends it along the next time. If nothing has changed, the server answers with 304 and an empty body. The question still goes to the server, but the data does not have to travel again.

## If you see this, it is
**`.Result` or `.Wait()` on a task?** That blocks the thread. Under load, all the threads can end up waiting. Use await all the way up.

**`AddResponseCompression`?** That makes text such as JSON smaller. For small answers and for pictures it brings nothing.

**`AddRateLimiter`?** That limits how many requests someone may send in a certain time. Whoever sends too many gets a 429.

**`Cache-Control: private`?** Then only the browser of this user may keep the answer. A shared cache in between may not.

**`Task.WhenAll`?** That starts several tasks and waits until all are done. Do not use it with one database context, because that can only do one thing at a time.

## Is this true?
**Q.** The endpoint with the profile of the logged in user is slow, so I put it in a shared cache with the address as key. What goes wrong?

Everyone uses the same address, so the second user gets the profile of the first. That is a data leak, not a small bug. Put the id of the user in the key, or do not share this cache.

**Q.** I add an index to every column, so that every search is fast. Good plan?

No. Each index takes space and makes every write slower. Create an index for the questions that you really ask often. Look at the query plan to see whether it is used.

**Q.** Three calls to other services take 200 milliseconds each. Async makes that 200 in total. True?

Only if you start them together. If you await them one after the other, you still wait 600. Start all three first and then wait for them together, as long as they do not need each other's result.

## Where does the change go?
**Q.** The list of rides must have pages. What changes?

Add a page number and a size to the endpoint, with a default and a maximum. Refuse a negative page. Sort, skip, take, and return the rows with the information that the client needs, such as whether there is a next page. Add an index that fits the filter and the order. Test the last page and an empty list.

**Q.** The prices are cached for ten minutes. An administrator changes one, and customers keep seeing the old one. What do you do?

Remove that entry from the cache at the moment the price is saved. Keep the ten minutes as a safety net. If several copies of the server are running, use a shared cache, otherwise you only clear one of them. And always calculate the final amount with the real price.

**Q.** Somebody tries thousands of passwords. Where do you put the brake?

A rate limiter on the login endpoint, stricter than on the rest. Count per account as well as per address, because an attacker can use many addresses. Answer with 429 and say when to try again. Do not reveal whether the account exists.

## If the teacher asks
**Q.** What is caching, and what is hard about it?

I keep an answer so that I do not have to make it again. The hard part is knowing when the copy is no longer right. So I give it a lifetime, and I remove it when the original changes.

**Q.** Why do you use paging?

A list can grow without end. With pages, each answer stays small, for the database, the network and the client. I always set a maximum size, and I sort on something unique, so that no row is skipped or shown twice.

**Q.** What is an ETag?

A fingerprint of an answer. The browser sends it back with the next request. If nothing has changed, my server answers with 304 and no body, so the data does not have to travel again.

**Q.** What is rate limiting?

A limit on the number of requests that somebody may send in a certain time. Whoever goes over it gets a 429. It protects a login against guessing, and the server against overload.

```quiz
? What does async improve?
+ How many requests the server can handle at once
- The speed of one database query
- The size of the answer
! While one request waits, the thread can help another one.
? Why is page 10,000 slow with skip and take?
+ The database still walks past all the skipped rows
- The answer gets larger
- The cache is full
! A cursor on an indexed column goes straight to the right place.
? A server answers with 304. What does that mean?
+ Your copy is still good, use it
- The page has moved
- You sent too many requests
! The browser asked with an ETag and nothing has changed.
? What is dangerous about caching `/api/me` in a shared cache by address?
+ One user can receive the data of another
- The cache does not accept JSON
- It can only be stored for one second
! The address is the same for everyone. The key must contain the user.
```
