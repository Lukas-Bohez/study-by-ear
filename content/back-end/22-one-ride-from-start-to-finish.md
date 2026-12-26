# One ride, from start to finish
% Back-end exam practice in .NET: one feature end to end
> A customer unlocks a bike, cycles for ten minutes and pays two euros fifty. Follow that ride through the whole back end, and see where every earlier lesson fits.

## Unlocking
The app sends a post with the number of the bike. The request passes the exception handler, the rate limiter and authentication. The token is valid, so the server knows which customer this is.

The endpoint validates the input and calls the service. The service asks the database whether the bike is free. It creates a ride with a start time from the clock and marks the bike as taken. Both changes are saved in one transaction.

What if two people scan the same bike at the same moment? Both see that it is free. That is why the database has a unique rule: at most one running ride per bike. The second save fails. The service translates that into a conflict, and the app says that somebody was just ahead of you.

## On the way
The lock sends its battery level to the platform with its own key, over gRPC. The service stores the measurements in a collection for sensor data. If the level drops below fifteen percent, a message goes to the mechanics through SignalR.

Notice what does not happen. The ride does not wait for these messages. If the channel for mechanics is down, the customer can still cycle on.

## Returning
```csharp
public async Task<EndResult> EndAsync(int rideId, int customerId, CancellationToken ct)
{
    var ride = await db.Rides.Include(r => r.Bike)
        .SingleOrDefaultAsync(r => r.Id == rideId && r.CustomerId == customerId, ct);
    if (ride is null) return EndResult.NotFound;
    if (ride.EndedAt is not null) return EndResult.AlreadyEnded(ride.Price);

    ride.EndedAt = clock.GetUtcNow();
    ride.Price = prices.For(ride.EndedAt.Value - ride.StartedAt);
    ride.Bike.IsFree = true;
    db.Outbox.Add(OutboxMessage.For(new RideEnded(ride.Id, ride.Price)));
    await db.SaveChangesAsync(ct);
    return EndResult.Ok(ride.Price);
}
```

Read it in steps. The query looks for the id and the owner at the same time. The ride of a stranger is therefore simply not found. If the ride has already ended, the method returns the earlier price. Then it sets the end time, calculates the price and frees the bike. Finally it saves everything at once, together with a message.

## The outbox
That message deserves attention. After the ride, an invoice has to be sent. You could do that right after saving. But if the server stops exactly in between, the ride is over and the invoice never comes.

With an outbox, you store the message in the same transaction as the ride. A background process reads the table and sends the messages. It may happen that a message is sent twice, so the receiver has to recognise its id. Sending twice and handling once is safer than hoping that it goes well.

## Doing it again without harm
The phone loses its connection just after the customer taps on return. Did it arrive? The app does not know, so it tries again. The second request finds a ride that has already ended and gives back the same price. The customer does not pay twice.

An action that you can repeat without extra effect is called idempotent. Reading and deleting are usually idempotent by themselves. For a payment, you let the client send a unique key, and you store the result with that key.

## If you see this message, look here
**401 on every request?** Look at the token. Has it expired, is the audience right, and is authentication before authorization?

**A 400 before your breakpoint is reached?** The body could not be read. Look at the names and types in the JSON.

**"A second operation was started on this context"?** Somewhere an await is missing, or you use one context in parallel.

**"Cannot consume scoped service from singleton"?** A long living object asks for something that lives for one request. Change the lifetime, or create a scope.

**Everything is slow, but only when it is busy?** Look for blocked threads, a full connection pool, or one query per row.

## Is this true?
**Q.** I calculate the price in the app and send it along when the bike is returned. That saves the server work. Good idea?

No. The client can send anything, including zero. The app may show an estimate. The server calculates the amount, with its own clock and its own prices.

**Q.** I store the start time in local time. All the bikes are in the same country, so that is fine. True?

Until the night when the clock goes back. Then half past two happens twice, and a ride can last a negative time. Store moments in UTC, and convert them to local time on the screen.

**Q.** The payment service is slow, so ending a ride takes eight seconds. Is that unavoidable?

No. End the ride at once, and let the payment follow through the outbox. Show the customer that the payment is being processed. For calls that you really must wait for, set a time limit, and try again only if repeating is safe.

## Where does the change go?
**Q.** Rides in the weekend get ten percent off. Which files do you touch?

The price calculator, because the rule lives there. The percentage goes into the options. Decide with the client which moment counts, the start or the end. Add tests for Friday night and for the maximum price. The endpoint and the database do not change. If you want to show the discount on the invoice, you do have to store it.

**Q.** A customer may pause a ride for ten minutes. What changes?

More than it seems. A ride gets pauses, with a start and an end, so there is a table and a migration. There are two new endpoints. The price calculation has to know the pauses. The bike stays taken. And what if somebody never ends the pause? A background job has to deal with that. Say this before you promise a date.

**Q.** How do you explain this back end in two minutes?

Tell the story of one ride, in the order of this lesson. Name one decision at each step and the reason for it: the unique rule for two customers at once, the owner in the query, the clock for the tests and the outbox for the invoice. Then show one request that succeeds and one that is refused. People remember a story with reasons better than a list of technologies.

## If the teacher asks
**Q.** What is the outbox pattern?

I store the message that has to be sent in the same transaction as the change itself. A background process sends it afterwards. So a crash in between cannot make the message disappear.

**Q.** What does idempotent mean?

That repeating an action has no extra effect. Pressing the button of a lift twice does not bring two lifts. It matters because a network can fail after the work was done, and then the client tries again.

**Q.** Why does the server calculate the price, and not the app?

Because I cannot trust anything that comes from the client. Somebody can change the app, or send a request without it. So everything that costs money or gives access is decided on the server.

```quiz
? Two customers unlock the same bike at the same moment. What prevents two rides?
+ A unique rule in the database
- A check in the app
- A faster server
! Both can pass a check in code before either has saved. The database decides.
? Why is the message for the invoice stored in the same transaction as the ride?
+ Either both are saved, or neither is
- It makes the invoice cheaper
- A database cannot send messages later
! A crash between saving and sending can then no longer lose the invoice.
? What does idempotent mean?
+ Repeating the action has no extra effect
- The action can never fail
- The action runs in the background
! That makes it safe to try again after a lost connection.
? Why does the query contain the id of the customer?
+ Somebody else's ride is then simply not found
- It makes the id shorter
- EF Core requires two conditions
! The check on ownership is part of the question, so nobody can forget it afterwards.
```
