# What EF Core does behind your back
% EF Core change tracker, IQueryable and N+1 explained
> You change a property, you call save, and the database is right. How did EF know what you changed? Three ideas explain almost every surprise.

## Idea one: the shopping list
You write a shopping list. Bread. Then you add: and milk. Then you cross out the bread. As long as the list is on the table, nobody has been to the shop. Only when somebody leaves with the list does anything happen.

That list is an `IQueryable`. With where, order by and select you only write on the list. Going to the shop happens at `ToListAsync`, `FirstAsync`, `CountAsync` or `AnyAsync`. EF then translates the whole list into one piece of SQL.

```csharp
IQueryable<Bike> query = db.Bikes.Where(b => b.IsFree);
if (stationId is not null) query = query.Where(b => b.StationId == stationId);

var names = await query.OrderBy(b => b.Name).Select(b => b.Name).Take(20).ToListAsync(ct);
```

The filter for the station is only added when somebody asks for it. Still, one query goes to the database, with both conditions in it.

An `IEnumerable` is different. That is the bag of shopping on your kitchen table. If you filter there, you have already carried everything home.

## Idea two: the photo
When EF loads an object, it takes a photo of it. When you save, it compares the object with the photo. What is different goes to the database, and only that. This memory is called the change tracker.

```csharp
var bike = await db.Bikes.SingleAsync(b => b.Id == 7, ct);  // photo taken
bike.Name = "Blue lightning";                               // nothing sent yet
await db.SaveChangesAsync(ct);                              // UPDATE with only the name
```

You do not call update here. That is right: EF has seen the change itself.

Each object in the memory has a state. Unchanged means that it is the same as the photo. Modified, added and deleted speak for themselves. Detached means that EF does not know this object at all.

Photos cost time and memory. If you only want to show a list, ask for it with `AsNoTracking`, or select only the fields that you need.

## Idea three: a hundred trips
You need a hundred things from the shop. You can make one trip with a list, or a hundred trips for one thing each. The second is the N plus one problem: one query for the list, and then one more for every row.

```csharp
// 1 + N queries
foreach (var station in await db.Stations.ToListAsync(ct))
    Print(station.Name, await db.Bikes.CountAsync(b => b.StationId == station.Id, ct));

// 1 query
var rows = await db.Stations.Select(s => new { s.Name, Bikes = s.Bikes.Count }).ToListAsync(ct);
```

On your laptop, with three stations, you notice nothing. With five hundred stations, and a database on another machine, it takes seconds. So look at the log of your queries, and count them.

## If you see this, it is
**`ExecuteUpdateAsync` or `ExecuteDeleteAsync`?** That changes many rows directly in the database, without loading them. Objects that you had already loaded do not know about it.

**`Include`?** That brings the related objects along in the same question.

**`AsSplitQuery`?** That splits one query with several lists into a few queries, so that rows are not repeated endlessly.

**`ToQueryString`?** That shows you the SQL that EF would send.

**"The LINQ expression could not be translated"?** You used a method of your own in the query, and the database does not know it.

## Is this true?
**Q.** I load a bike with no tracking, change the name and call save changes. There is no error, so it is saved. True?

No. EF took no photo, so it does not know this object. Save changes finds nothing to do. Load it normally when you want to change it.

**Q.** I ask for the same bike twice in one request. I get two objects. True?

No, with tracking you get the same object twice. The context recognises the key. That prevents two versions of one bike from contradicting each other.

## If the teacher asks
**Q.** What does the change tracker do?

It remembers every object that the context has loaded, together with the original values. At save changes it compares them, and sends only the differences to the database, in one transaction. For reading only, I switch it off with as no tracking.

**Q.** What is the difference between IQueryable and IEnumerable?

An IQueryable is a question that still has to go to the database, so a filter on it becomes SQL. An IEnumerable is data in the memory of my app, so a filter on it runs in my own code. If I switch too early, I fetch the whole table first.

**Q.** What is the N plus one problem?

I fetch a list with one query, and then one more query for every row in that list. A hundred rows then cost a hundred and one queries. I solve it by asking for everything at once, with a select or an include.

**Q.** When is a query really executed?

Only when I ask for the result, for example with to list async, first async or count async. Before that I am only building the question. This is called deferred execution.

```quiz
? Which call sends the query to the database?
+ `CountAsync()`
- `Where()`
- `OrderBy()`
! The other two only write on the shopping list.
? How does EF know that you changed the name?
+ It compares the object with the values from when it was loaded
- It reads the whole table again
- You have to tell it with a method
! That is the photo of the change tracker.
? A page with 50 stations sends 51 queries. What is that called?
+ The N+1 problem
- A deadlock
- A migration
! One for the list, and one for each row.
```
