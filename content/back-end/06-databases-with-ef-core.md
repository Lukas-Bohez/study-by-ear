# Databases with EF Core
% EF Core explained: entities, migrations and queries
> Entity Framework Core lets you work with tables as if they were objects. That is convenient, as long as you know which SQL it writes for you.

## The context
```csharp
public class BikeContext(DbContextOptions<BikeContext> options) : DbContext(options)
{
    public DbSet<Bike> Bikes => Set<Bike>();
    public DbSet<Ride> Rides => Set<Ride>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Bike>().HasIndex(b => b.FrameNumber).IsUnique();
        model.Entity<Ride>().Property(r => r.Price).HasPrecision(10, 2);
        model.Entity<Ride>()
            .HasOne(r => r.Bike).WithMany(b => b.Rides)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
```

The context is your conversation with the database. Each set stands for a table. In the method below them, you write the rules. The frame number is unique. The price has ten digits, two of them after the decimal point. And a bike with rides cannot be deleted.

Use decimal for money. A double is binary and cannot store a number like one tenth exactly. The small errors add up.

## Reading
```csharp
var recent = await db.Rides
    .AsNoTracking()
    .Where(r => r.CustomerId == customerId)
    .OrderByDescending(r => r.StartedAt)
    .Select(r => new RideRow(r.Id, r.StartedAt, r.Bike.Name, r.Price))
    .Take(20)
    .ToListAsync(ct);
```

Until the last line, nothing has happened yet. You are only building a question. To list async sends it to the database. The select makes sure that only four columns are fetched. The name of the bike is in another table, so EF adds a join by itself.

## Tracking and saving
Normally the context remembers every object it has loaded. When you change one, it notices. Save changes then writes all changes in one transaction: either everything succeeds, or nothing does.

For reading only, you do not need that memory. As no tracking switches it off, and that saves time.

## If you see this, it is
**`Include()`?** That loads a related table as well. Without it, and without a select, the navigation property is empty.

**`IQueryable`?** That is a question that has not been asked yet. You can still add conditions.

**`IEnumerable` in the middle of a query?** From that point on, the work happens in the memory of your app. If that is before the filter, the whole table is fetched first.

**`FromSql` with a dollar sign before the text?** That is SQL you write yourself. EF turns the values into parameters, so this form is safe.

**`Add-Migration`, or `dotnet ef migrations add`?** That compares your classes with the last snapshot, and writes the difference as code.

**A `RowVersion`?** That is a number that changes with each update. It detects that somebody else changed the row in the meantime.

## Relations
One station has many bikes: one to many. The bike holds the id of the station, the foreign key. A bike can have many labels, and a label many bikes: many to many. That needs a table in between. EF can create that table for you.

What happens when you delete the one side? With cascade, the children go as well. With restrict, the database refuses. With set null, the children stay behind without a parent. Think about this with care. If you delete a bike, the invoices must not disappear.

## Is this true?
**Q.** I load all rides, and then loop over them to read the bike of each ride. Is that a problem?

It can be the N plus one problem. With lazy loading switched on, each step of the loop sends its own query. A thousand rides then give a thousand and one queries. Use include, or better, select only the fields you need.

**Q.** I call to list first and then filter. The result is the same, so it does not matter. True?

The result is the same, but the road is not. To list fetches the whole table. Your app then throws away most of it. Put the filter before to list, and the database does the work with its index.

**Q.** I build SQL by joining text with the search word of the user. It works. What is wrong?

It is open to SQL injection. Somebody types a piece of SQL instead of a name, and your database runs it. Use parameters, always. LINQ does that for you.

## Relational or document?
A relational database such as PostgreSQL is strong in relations, rules and transactions. Payments and rides belong there. A document database is strong in data whose shape differs, or that you always read as a whole, such as sensor readings of different kinds of bikes. You can use both in one product, but every extra database also has to be maintained. So have a reason.

## Where does the change go?
**Q.** Every bike gets a colour. What are your steps?

Add the property to the class. Decide what existing bikes get, for example "unknown". Create a migration and read it before you run it. Add the colour to the request and response classes. Then change the endpoint and the test. Never change a migration that has already run somewhere else. Make a new one.

**Q.** Two employees change the same bike, and the first change is lost. How do you prevent that?

Add a row version to the bike. The update then only works if the version is still the same. If it is not, EF throws a concurrency exception. Return a 409, and let the employee look at the new values before trying again.

**Q.** Starting a ride has to change two things: the ride is created and the bike becomes unavailable. How do you keep them together?

Make both changes in the same context and call save changes once. That is one transaction. If you need two calls, or raw SQL in between, start a transaction yourself. And let a rule in the database guard against two running rides for one bike, because two customers can tap at the same moment.

## If the teacher asks
**Q.** What is an ORM?

An object relational mapper translates between tables and objects. Entity Framework is one. I write LINQ in C#, and it makes SQL of it. That saves a lot of work, but I still have to look at the SQL that comes out.

**Q.** What is a migration?

A migration is a change to the database, written as code. It has a way forward and a way back. Because it is in Git, every colleague and every server can bring the database to the same version.

**Q.** What is an index, and what does it cost?

An index is like the one at the back of a book. The database finds a row without reading the whole table. The cost is extra space, and a little more work with every insert and update. So I make one for questions that are really asked often.

**Q.** How do you prevent SQL injection?

By never gluing input into the text of a query. I use parameters. Then the database treats the input as a value, and never as a command. LINQ does this for me.

```quiz
? When does EF Core send this query to the database?
+ At `ToListAsync()`, or another call that needs the result
- At `Where()`
- As soon as the context is created
! Until then you are only describing the question.
? Which type do you use for a price?
+ `decimal`
- `double`
- `float`
! Decimal stores decimal fractions exactly. The others are binary approximations.
? What does `AsNoTracking()` do?
+ The context does not remember the loaded objects
- It switches off transactions
- It hides the query from the log
! Ideal for reading. To change and save an object you do need tracking.
? A migration has already run in production and contains a mistake. What do you do?
+ Create a new migration that corrects it
- Edit the old migration
- Delete the migrations table
! Production will not run the old one again, so your change would never arrive.
```
