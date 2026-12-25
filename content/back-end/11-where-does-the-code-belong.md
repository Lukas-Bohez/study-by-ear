# Where does the code belong?
% Layered architecture in .NET explained: endpoint to repository
> Endpoint, service, repository, entity, DTO. The names are easy, but what goes where? One question helps you every time: what would make this code change?

## The hotel
In a hotel, the reception speaks with the guests. The kitchen cooks. The cellar keeps the stock. The receptionist does not fry an egg, and the cook does not check passports.

A back end has the same three places. They are called layers.

- The endpoint, or controller, is the reception. It speaks HTTP: addresses, status codes and JSON.
- The service is the kitchen. It knows the rules of the company.
- The data layer is the cellar. It fetches and stores.

## Too much at the reception

```csharp
app.MapPost("/api/rides/{id:int}/end", async (int id, BikeContext db, CancellationToken ct) =>
{
    var ride = await db.Rides.FindAsync([id], ct);
    if (ride is null) return Results.NotFound();
    var minutes = (DateTimeOffset.UtcNow - ride.StartedAt).TotalMinutes;
    ride.Price = Math.Min(1.00m + (decimal)minutes * 0.15m, 20.00m);
    ride.EndedAt = DateTimeOffset.UtcNow;
    await db.SaveChangesAsync(ct);
    return Results.Ok(ride);
});
```

This works. But the price rule now lives inside an address. To test it, you need a web server and a database. If a nightly job also has to end rides, it cannot use this code. And the entity goes straight to the client, with everything in it.

## Each in its own place

```csharp
app.MapPost("/api/rides/{id:int}/end", async (int id, IRideService rides, CancellationToken ct) =>
    await rides.EndAsync(id, ct) is { } price ? Results.Ok(new RideEnded(id, price)) : Results.NotFound());

public class PriceCalculator(decimal start, decimal perMinute, decimal max)
{
    public decimal For(TimeSpan duration) =>
        Math.Min(start + (decimal)duration.TotalMinutes * perMinute, max);
}
```

The endpoint only translates: the question to the service, and the result to HTTP. The service finds the ride and decides. The price calculator does nothing but calculate. You can test it in a millisecond, without a server and without a database.

## The question that always works
Ask yourself: what would make this line change?

- Because the address or the JSON changes? Then it belongs in the endpoint.
- Because the company changes a rule? Then it belongs in the service, or in a class of its own.
- Because the table or the database changes? Then it belongs in the data layer.

This idea has an official name: separation of concerns. A class with one reason to change follows the single responsibility principle.

## Entity and DTO
An entity is how you store something. A DTO, a data transfer object, is how you send something. They often look alike, but they change for different reasons.

Say the customer table gets a field with a note from the staff. With a separate DTO nothing happens outside. Without one, every customer can suddenly read that note.

## Do you need a repository?
A repository is a class that hides the queries behind methods such as "get by id". The rest of the code then does not know which database there is.

Opinions differ here, and you may say that to a teacher. The database context of EF already is a kind of repository. An extra layer on top gives you one place for difficult queries, and an easy fake in a test. The price is more code. In a small app, a service with the context is fine.

## If you see this, it is
**A folder "Domain" without any reference to EF or ASP.NET?** That is the heart of a clean architecture. The rules know nothing about the outside.

**A class called `BikeMapper`?** That translates between entity and DTO.

**A `Manager` or `Helper` with two thousand lines?** That is a sign that nobody asked where things belong.

## Is this true?
**Q.** The service returns Results.NotFound. That saves a step. Good idea?

No. The kitchen is now speaking HTTP. A nightly job that uses the same service can do nothing with a 404. Let the service say in its own words what happened, and let the endpoint translate.

**Q.** Every app needs four projects and ten layers. True?

No. Every layer has a cost. Start simple, and split when a class starts doing two jobs. What counts is that you can say why something is where it is.

## If the teacher asks
**Q.** Why do you divide a back end into layers?

So that each part has one job and one reason to change. The endpoint handles HTTP, the service holds the rules, and the data layer talks to the database. I can then test the rules without a server, and use them again elsewhere.

**Q.** What is a DTO, and why do you use one?

A data transfer object describes exactly what crosses the border of my API. With it, internal fields cannot leak by accident, and I can change a table without breaking the clients.

**Q.** What is a repository?

A class that hides how data is fetched and stored, behind clear methods. The advantage is one place for the queries, and easy replacing in tests. The disadvantage is an extra layer, while the context of EF already does part of that work.

```quiz
? The price rule for the weekend changes. Which layer changes?
+ The layer with the rules, such as the service
- The endpoint
- The migration
! A rule of the company changed, and not the address or the table.
? What is wrong with a service that returns a 404?
+ It knows about HTTP, although that is the job of the endpoint
- A 404 is always wrong
- Services cannot return anything
! Then it cannot be used by something without HTTP.
? Why is a DTO not the same as an entity?
+ One is for sending and the other for storing, so they change for different reasons
- A DTO is always larger
- An entity cannot have properties
! Keep them apart, and a new column does not leak out.
```
