# The cancellation token
% What is a cancellation token? C# explained with examples
> You have typed it a hundred times: CancellationToken, and then c t. This whole lesson is about that one parameter. At the end you can explain it to a teacher, without looking.

## The problem first
A customer opens a report that takes twenty seconds. After three seconds they have had enough and close the tab. What does your server do?

Without a cancellation token it simply carries on. The database keeps searching for seventeen more seconds, for an answer that nobody will ever read. And an impatient customer presses refresh five times. Now it does that work five times.

The server cannot guess that the customer has left. Somebody has to tell the work. That is what the token is for.

## In one sentence
A cancellation token is a signal that you pass along with work, so that the work can find out that it may stop.

Remember three words from that sentence: signal, pass along, and may. It is only a signal. You have to pass it along. And the work stops itself. Nobody pulls the plug.

## The switch and the lamp
Think of a lamp in a workshop, with a switch in the office. The boss can turn on the lamp. The workers can only see it. When the lamp goes on, they know: this order has been cancelled, put down your tools.

In C# the switch is the `CancellationTokenSource`. The lamp is the `CancellationToken`. Whoever has the source can cancel. Whoever has the token can only look.

That is a good arrangement. A method that receives a token can never stop the work of others by accident.

## Who turns the switch in an API?
ASP.NET does. For every request it makes a source. When the client closes the connection, ASP.NET turns the switch. You only have to ask for the token, as a parameter.

```csharp
app.MapGet("/api/reports/{year:int}", async (int year, IReportService reports, CancellationToken ct) =>
    Results.Ok(await reports.ForYearAsync(year, ct)));

public class ReportService(BikeContext db) : IReportService
{
    public async Task<List<ReportRow>> ForYearAsync(int year, CancellationToken ct) =>
        await db.Rides
            .Where(r => r.StartedAt.Year == year)
            .GroupBy(r => r.StationId)
            .Select(g => new ReportRow(g.Key, g.Count(), g.Sum(r => r.Price)))
            .ToListAsync(ct);
}
```

Follow the letters c t. The endpoint receives the token. It hands it to the service. The service hands it to the database call. It is like a relay race: if one runner drops the baton, the signal never arrives.

## The customer closes the tab

- The browser closes the connection.
- ASP.NET notices, and turns the switch for this one request.
- The database call was watching the token. It asks the database to stop the query.
- The await does not give back a result, but throws an `OperationCanceledException`.
- That exception travels up through your service and your endpoint, and the request is over.

So the exception is not a bug. It is the way in which work says: I stopped, as you asked. You usually do not have to catch it.

## Work of your own
A database call looks at the token by itself. Your own loop does not. You have to look at the lamp yourself, at a moment when it is safe to stop.

```csharp
foreach (var ride in rides)
{
    ct.ThrowIfCancellationRequested();
    total += Recalculate(ride);
}
```

At the start of each round, this line looks at the token. Is the signal there? Then it throws, and the loop ends. If you leave the line out, the loop runs to the end, even if everybody has gone home.

## A time limit
You can also hold the switch yourself. The most common reason is a time limit.

```csharp
using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct);
limit.CancelAfter(TimeSpan.FromSeconds(3));

var price = await prices.GetAsync(bikeId, limit.Token);
```

This makes a second switch that is linked to the first. It is turned when the client leaves, or when three seconds have passed. Whichever comes first.

## When you do not pass it along
Now the question with which a teacher finds out whether you understand it. Should you always pass the token along? Almost always, with one exception: when stopping halfway is worse than finishing.

Say the customer has paid, and now you store the payment. If the customer closes the tab at that moment, you still want to store it. So from the point of no return, you pass `CancellationToken.None`. That is a lamp without a switch. It never goes on.

Reading may always be cancelled. With writing, think first.

## If you see this, it is
**`HttpContext.RequestAborted`?** That is the same token. The parameter in your endpoint is a shorter way to get it.

**`CancellationToken ct = default`?** Then the parameter is optional. Whoever leaves it out gives a token that is never cancelled.

**`TaskCanceledException`?** That is a kind of `OperationCanceledException`. You also get it when an HTTP client has waited too long.

**`stoppingToken` in a background service?** That is the same idea with another switch. It is turned when the app shuts down.

**Status 499 in your log?** The client left before the answer was ready. Nobody receives that status. It is only a note for you.

## Is this true?
**Q.** When a token is cancelled, .NET stops the method immediately. True?

No. Nothing is stopped by force. The method has to look at the token, or pass it to something that looks. A method that ignores the token runs to the end. This is called cooperative cancellation.

**Q.** My endpoint has the token as a parameter, so I am done. True?

No. If you receive it but do not pass it on, nothing happens. The token has to reach the call that takes the time, usually the last async call to the database.

**Q.** I catch every exception, log it as an error and return null. What goes wrong with cancelling?

Your log fills up with errors that are not errors, and the code after it carries on as if nothing happened. Let an `OperationCanceledException` pass through.

## Where does the change go?
**Q.** A report keeps the database busy, although customers have already left. What do you check?

Follow the token from the endpoint to the query. Somewhere the baton was dropped. Look for an async call without the token, or a method in between that does not have the parameter. Then add it, and test by closing the connection halfway.

**Q.** How do you test that a method listens to the token?

Give it a token that has already been cancelled, and expect an `OperationCanceledException`. If the method just returns a result, it never looked.

## If the teacher asks
**Q.** What is a cancellation token?

It is a signal that I pass along with work that takes time, so the work can find out that it may stop. In a web API the signal comes when the client closes the connection. I pass the token to the database call, so the server does not keep working for nobody.

**Q.** Does a cancellation token stop the code by force?

No, it is cooperative. The token only says that stopping is wanted. The code has to look at it, and then it stops itself by throwing an operation cancelled exception. Code that never looks simply runs on.

**Q.** What is the difference between the source and the token?

The source is the switch, and the token is the lamp. With the source I can cancel, for example after three seconds. With the token I can only see whether it was cancelled. That is why I pass on the token, and keep the source to myself.

**Q.** When do you not pass the token along?

When finishing is safer than stopping halfway. For example, when a payment has been made and I still have to store it. Then I use cancellation token none, so that a closed tab cannot interrupt it.

**Q.** What happens if you forget to pass the token?

The answer is still correct, so you do not notice it in a normal test. But when a client leaves, the work goes on to the end. Under load, that costs database time and connections that other customers need.

```quiz
? What does a cancellation token do?
+ It signals to running work that it may stop
- It kills the thread
- It logs the user out
! It is a lamp, and not a plug. The work has to look and stop itself.
? Who cancels the token of a request in ASP.NET?
+ ASP.NET, when the client closes the connection
- The database, when a query is slow
- Your endpoint, when it is finished
! You only receive the token and pass it along.
? A customer has paid, and you now store the payment. Which token do you pass?
+ `CancellationToken.None`
- The token of the request
- A token that is already cancelled
! A closed tab must not interrupt this. Finishing is safer than stopping halfway.
? You receive the token in the endpoint, but call `ToListAsync()` without it. What happens when the client leaves?
+ The query runs to the end
- The query stops anyway
- The app crashes
! Somebody dropped the baton, so the signal never reached the database.
```
