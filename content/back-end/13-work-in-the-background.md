# Work in the background
% Background services, queues and messages in .NET explained
> A customer should not wait for an email to be sent. You learn how to do work later, elsewhere, and without losing it.

## The counter and the workshop
You bring your broken bike to a shop. The person at the counter writes a ticket and says: we will call you. You can go. The ticket hangs on a board, and in the workshop somebody takes the next one.

The counter is your endpoint. The board is a queue. The mechanic is a worker. The customer gets an answer at once, status 202: accepted, and we are working on it.

## A worker inside your app

```csharp
public class ReservationCleaner(IServiceScopeFactory scopes, ILogger<ReservationCleaner> logger)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(5));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<BikeContext>();
                var gone = await db.Reservations.Where(r => r.IsOld).ExecuteDeleteAsync(stoppingToken);
                logger.LogInformation("Removed {Count} old reservations", gone);
            }
            catch (Exception e) when (e is not OperationCanceledException)
            {
                logger.LogError(e, "Cleaning failed, trying again in five minutes");
            }
        }
    }
}
```

You register it once, with add hosted service. It starts together with the app. Every five minutes it wakes up and removes old reservations.

Three details show that you understand it. The worker is a singleton, so it makes a scope for the database each round. It catches errors, because an error that escapes stops the whole app. And it listens to the stopping token, so that it stops neatly when the app shuts down.

## Handing over work
If an endpoint wants to hand work to a worker in the same app, you use a channel. It is a queue in memory: one side writes, and the other side reads and waits when it is empty.

```csharp
var channel = Channel.CreateBounded<int>(capacity: 100);

await channel.Writer.WriteAsync(rideId, ct);               // the endpoint

await foreach (var id in channel.Reader.ReadAllAsync(stoppingToken))  // the worker
    await SendInvoiceAsync(id, stoppingToken);
```

Notice the word bounded. If the board is full, the writer has to wait. That is good. Without a limit, a busy day fills the memory until the app falls over.

## When the app falls over
A queue in memory is gone when the app restarts. For a thumbnail, that is a pity. For an invoice, it is a disaster.

Then you use a message broker, such as RabbitMQ or Azure Service Bus. It is a separate program that stores the messages. The worker takes one, does the work, and only then says: done. If the worker crashes before that, the message comes back.

There is a price. A message can come twice. The worker may have finished the work, but crashed just before it could say so. So make sure that doing it twice does no harm.

## If you see this, it is
**`AddHostedService`?** That registers a class that runs along with the app in the background.

**A dead letter queue?** That is where messages go that keep failing. Somebody has to look at them.

**Publish and subscribe?** One message, and everybody who is interested gets a copy. With a normal queue, only one worker gets it.

**`Task.Run` in an endpoint, without await?** That is work without a parent. Nobody sees its errors, and it dies when the app stops.

## Is this true?
**Q.** I have three copies of my app, each with this cleaner. It runs once every five minutes. True?

No, it runs three times, once in each copy. For cleaning that does no harm. For sending invoices it does. Then let one copy take a lock, or put the work on a queue.

**Q.** I pass the cancellation token of the request to the background work. Good idea?

No. As soon as the request is over or the customer leaves, that token can be cancelled, and your work stops halfway. Background work listens to the stopping token of the app.

## If the teacher asks
**Q.** When do you move work to the background?

When the user does not need the result right away, such as an email, an invoice or a thumbnail. The endpoint stores the task and answers at once with 202. A worker does the rest, and can try again when something fails.

**Q.** What is a message queue, and what does it give you?

A place where one part of the system leaves messages, and another part picks them up later. The two do not have to be available at the same time. A busy moment becomes a longer queue, and not a crash. With a broker, the messages also survive a restart.

**Q.** Why must a worker be idempotent?

Because a message can be delivered twice, for example when the worker crashes just before it confirms. Idempotent means that the second time has no extra effect. I store the id of each message that I have handled, and skip the ones I know.

```quiz
? What does status 202 mean?
+ Accepted, the work still has to be done
- The work is finished
- The request was wrong
! The counter took your ticket.
? Why does a background service create a scope?
+ It lives as long as the app, and a database context may not
- It makes the timer faster
- Otherwise it cannot log
! Each round gets a fresh context and cleans it up.
? An invoice may not get lost when the app restarts. What do you use?
+ A message broker, or a table with tasks
- A channel in memory
- Task.Run without await
! What lives only in memory dies with the app.
```
