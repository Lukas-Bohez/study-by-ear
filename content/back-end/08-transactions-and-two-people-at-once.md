# Transactions, and two people at once
% Database transactions, ACID and concurrency explained
> On your laptop you are the only user. In the real world, two people press the same button in the same second. This lesson is about what keeps your data right.

## All or nothing
You transfer fifty euros to a friend. Two things must happen: your account goes down, and the other one goes up. If the power fails exactly in between, fifty euros have vanished.

A transaction ties the two together. Either both happen, or neither does. At the end you say commit: now it counts. If something goes wrong before that, there is a rollback, and it is as if nothing ever happened.

## Four letters
You will hear the word ACID. It stands for four promises of a database.

- Atomic: all or nothing.
- Consistent: the rules still hold afterwards, such as unique numbers and foreign keys.
- Isolated: others do not see your half finished work.
- Durable: once it is committed it stays, even if the power fails a second later.

## In EF Core
One call to save changes is already one transaction. Most of the time you need nothing more.

```csharp
await using var transaction = await db.Database.BeginTransactionAsync(ct);

ride.EndedAt = clock.GetUtcNow();
await db.SaveChangesAsync(ct);
await db.Stations.Where(s => s.Id == stationId)
    .ExecuteUpdateAsync(set => set.SetProperty(s => s.FreeBikes, s => s.FreeBikes + 1), ct);

await transaction.CommitAsync(ct);
```

Here there are two separate steps, so you start a transaction yourself. If the second step fails, the commit is never reached. The transaction is then thrown away, and with it the first step.

Keep a transaction short. While it is open, others may have to wait for it. So never call another service or send an email in the middle of one.

## The lost change
Two employees open the same bike. Ann changes the name. Bob changes the price, and his screen still shows the old name. Bob saves last and sends the whole form, so he puts the old name back. Nobody gets an error. That is the lost update.

There are two cures.

The first is optimistic. You assume that it usually goes well, and you check at the end. Every row has a version number. When Bob saves, he says: change this, but only if it is still version four. It is version five by now, so nothing is changed, and Bob gets a message.

The second is pessimistic. You lock the row as soon as you read it, and everybody else has to wait. That is safe, but slow when many people want the same thing. In a web app, the optimistic way is almost always the right one.

```csharp
public class Bike
{
    public int Id { get; set; }
    public required string Name { get; set; }
    [Timestamp] public byte[] Version { get; set; } = [];
}

try { await db.SaveChangesAsync(ct); }
catch (DbUpdateConcurrencyException) { return Results.Conflict("Somebody changed this bike just now."); }
```

The attribute turns the field into a version that the database raises by itself, as SQL Server does. EF adds the check to each update. If it does not find the old version any more, it throws a concurrency exception, and you answer with a 409.

## Look first, then act

```csharp
if (await db.Rides.AnyAsync(r => r.BikeId == bikeId && r.EndedAt == null, ct))
    return Results.Conflict();
db.Rides.Add(new Ride(bikeId, customerId, clock.GetUtcNow()));
await db.SaveChangesAsync(ct);
```

This looks right, and it is not safe. Two requests can both look, both see that the bike is free, and both add a ride. This is called a race condition: the result depends on who is a fraction faster.

Let the database guard it, with a unique index: at most one open ride per bike. The second save then fails, always. Keep the check in your code for a friendly message, and the index for the truth.

## If you see this, it is
**A deadlock?** Two transactions are waiting for each other. One holds row A and wants row B, and the other the opposite. The database ends one of them. Always lock in the same order, and try again.

**An isolation level?** That says how much you notice of the work of others while your transaction is open.

**A dirty read?** Then you read something that has not been committed yet, and that may still disappear.

## Is this true?
**Q.** I put the check and the save in one transaction. Now two people can no longer take the same bike. True?

Not with the usual isolation level. Both transactions can still look before the other one has committed. The unique index does protect you, whatever your code does.

**Q.** I also call the payment service inside the transaction. If something fails, everything is rolled back. True?

Your database is rolled back, but the payment is not. A transaction only covers its own database. Store a message in the same transaction, and call the other service afterwards. That is the outbox.

## If the teacher asks
**Q.** What is a transaction?

A group of changes that belong together. Either they all succeed, or none of them does. With a commit I make them final, and with a rollback they are undone. In EF Core, one save changes is automatically one transaction.

**Q.** What does ACID mean?

Atomic, consistent, isolated and durable. So: all or nothing, the rules keep holding, others do not see half finished work, and what is committed survives a power cut.

**Q.** What is optimistic concurrency?

I do not lock the row, but check when saving whether somebody else changed it in the meantime. For that, each row has a version. If the version is different, the save fails, and I let the user look at the new values first.

**Q.** What is a race condition?

Then the result depends on which of two actions is a fraction faster. For example, two requests that both see that a bike is free, and both start a ride. I prevent it with a rule in the database, such as a unique index.

```quiz
? What does a rollback do?
+ It undoes everything since the start of the transaction
- It restores yesterday's backup
- It undoes only the last line
! All or nothing.
? What does a version number on a row prevent?
+ That you overwrite somebody else's change without noticing
- That two people read the row
- That the row is deleted
! The update only succeeds if the version is still the same.
? What really stops two open rides for one bike?
+ A unique index in the database
- A check with AnyAsync
- A faster server
! Between looking and saving, somebody else can slip through.
```
