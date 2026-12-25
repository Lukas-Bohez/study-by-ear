# Async and await, slowly
% C# async and await explained simply: threads and tasks
> Almost everybody can type await. Few can say what happens at that word. Follow one waiter through a busy restaurant, and you can.

## The waiter
A waiter takes your order to the kitchen. A bad waiter then stands at the kitchen door until your food is ready. He does nothing, but he is not free either. With ten tables you need ten waiters.

A good waiter hands in the order and helps another table. When the bell rings, somebody brings you your plate. It may be a different waiter. Your food was not ready any sooner. But two waiters can now serve the whole room.

In this story the waiter is a thread, and the kitchen is the database. The bad waiter is blocking code. The good waiter is await.

## Three words
A thread is a worker that carries out your code, line by line. Threads cost memory, so the server has a limited group of them: the thread pool.

A task is a promise. It says: this work is on its way, and later you will find the result here. A task is not a thread. While the database is thinking, there is a task, but no thread is waiting for it.

Await means: pause this method here, give the thread back, and continue when the promise has been kept.

## What happens at await

```csharp
app.MapGet("/api/bikes/{id:int}", async (int id, BikeContext db, CancellationToken ct) =>
{
    var bike = await db.Bikes.FirstOrDefaultAsync(b => b.Id == id, ct);
    return bike is null ? Results.NotFound() : Results.Ok(bike.Name);
});
```

Go through it slowly. A thread starts the endpoint. It sends the question to the database, and arrives at await. The answer is not there yet, so the thread goes back to the pool. It helps somebody else.

Ten milliseconds later the answer arrives. A free thread picks up the method after the await, with all its variables as they were. The line with return runs.

The compiler makes this possible. It cuts your method into pieces at every await, and remembers where to continue.

## One after the other, or together

```csharp
var weather = await GetWeatherAsync(ct);   // 200 ms
var prices  = await GetPricesAsync(ct);    // 200 ms, after the first

var weatherTask = GetWeatherAsync(ct);     // both have started
var pricesTask  = GetPricesAsync(ct);
await Task.WhenAll(weatherTask, pricesTask); // 200 ms in total
```

The first two lines wait in turn, so they take four hundred milliseconds. Below that, both start first and then you wait for them together. That takes two hundred.

Do this only when they do not need each other's result. And never with one database context, because it can do one thing at a time.

## The three classic mistakes
The first is `.Result` or `.Wait()`. That is the bad waiter again. The thread stands still until the task is done. If that happens in many requests, no thread is left, and the whole server hangs while the processor does almost nothing.

The second is forgetting await. The method runs on without waiting for the result. An error in the task then disappears, because nobody looks at it.

The third is `async void`. Nobody can wait for such a method, and an error in it can bring down the whole app. Always return a task.

## Is this true?
**Q.** Async makes my query faster. True?

No. The database needs just as long. The gain is that your thread helps others in the meantime. One user notices nothing. A thousand users at once do.

**Q.** My endpoint calculates for three seconds without a database. I put async in front of it. Does that help?

No. Here nobody is waiting. The thread is really working all that time. Async helps with waiting, not with calculating. For heavy work, use a background service.

## If the teacher asks
**Q.** What does await do?

Await pauses the method until the task is done, without keeping a thread busy. The thread goes back to the pool and helps other requests. When the result arrives, a free thread continues after the await.

**Q.** What is the difference between a task and a thread?

A thread is a worker that carries out code. A task is a promise that a result will come. While a task waits for the network or the database, no thread is needed at all.

**Q.** Why do you use async in a web API?

A web API mostly waits, for a database or another service. With async, a thread is free during that time. So the same server can handle many more requests at once. A single request does not get faster.

**Q.** What is wrong with calling Result on a task?

It blocks the thread until the task is done. Under load, all threads can end up waiting like that, and then the server stops answering. That is called thread pool starvation. I use await all the way up.

```quiz
? What does the thread do during an await on the database?
+ It goes back to the pool and helps another request
- It stands still until the answer comes
- It carries out the query itself
! The good waiter does not stand at the kitchen door.
? Two independent calls take 200 ms each. How do you get 200 ms in total?
+ Start both, and then wait for both together
- Put await in front of each call
- Call Result on both
! With an await in front of each, the second only starts when the first is done.
? When does async not help?
+ When the processor is calculating the whole time
- When you wait for a file
- When you wait for another service
! Async is about waiting. Nobody is waiting here.
```
