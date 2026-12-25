# How long does an object live?
% Singleton, scoped and transient explained simply
> Singleton, scoped, transient. Three words that everybody learns by heart and few can explain. After this lesson you can, with a kitchen as your example.

## Who makes the objects
In .NET you rarely write "new" for a service. You tell the container once which services exist. When a class needs one, the container makes it and hands it over. That raises a question. Does everybody get the same object, or does everybody get their own?

The answer is called the lifetime. It says how long one object is kept and shared.

## The restaurant
Picture a restaurant. There is one oven. Every table uses it, all evening long. That is a singleton.

Each table has its own order slip. Everybody at that table adds to the same slip. When the guests leave, the slip is thrown away. That is scoped. In a web API, one request is one table.

And every time somebody needs a paper napkin, they get a new one. That is transient.

```csharp
builder.Services.AddSingleton<IPriceTable, PriceTable>();   // one oven
builder.Services.AddScoped<IRideService, RideService>();    // one slip per table
builder.Services.AddTransient<IReceipt, Receipt>();         // a new napkin every time
```

## How to choose

- Does it remember something about this request, or does it use the database? Then choose scoped.
- Is it expensive to make, and safe when many threads use it at once? Then choose singleton.
- Is it small, cheap and without memory? Then transient is fine.

Do you doubt? Take scoped. That is the safest choice in a web API.

## The oven that keeps a slip
Now the mistake that everybody makes once. A singleton asks for something scoped in its constructor. The oven grabs the slip of the first table and never lets go. Table two now gets its food on the slip of table one.

The scoped object is a prisoner. That is why this is called a captive dependency. In development, .NET refuses to start and tells you so.

What do you do if a singleton really needs the database? Then it makes a scope of its own, uses it for a moment, and throws it away.

```csharp
public class NightlyCleaner(IServiceScopeFactory scopes)
{
    public async Task CleanAsync(CancellationToken ct)
    {
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<BikeContext>();
        await db.Reservations.Where(r => r.IsOld).ExecuteDeleteAsync(ct);
    }
}
```

The cleaner lives as long as the app. The database context lives only between the brackets. The word "using" makes sure that it is cleaned up at the end.

## If you see this, it is
**"Cannot consume scoped service from singleton"?** That is the oven with the slip.

**`IDisposable`?** That is an object with something to clean up, such as a connection. The container cleans it up when its scope ends.

**"Unable to resolve service for type"?** Somebody asks for a service that you never registered.

## Is this true?
**Q.** Within one request, two classes ask for the same scoped service. They each get their own. True?

No. Within one request they share one object. That is useful: both classes work with the same database context, so one save covers the changes of both.

**Q.** My singleton counts visitors with a normal number and plus plus. What can go wrong?

Two requests can read the same number at the same moment, and both write back the same result. One visitor is lost. Everyone shares a singleton, so its memory must be protected, for example with `Interlocked.Increment`.

## If the teacher asks
**Q.** What is dependency injection?

A class does not make the things it needs, but asks for them in its constructor. A container supplies them. That makes the class easy to test, because in a test I can give it something else.

**Q.** What is the difference between singleton, scoped and transient?

It is about how long one object is shared. A singleton is one object for the whole app. Scoped is one object per request. Transient is a new object every time somebody asks. A database context is scoped, and a cache is usually a singleton.

**Q.** Why may a singleton not use a scoped service directly?

The singleton lives as long as the app, so it would keep the scoped object for ever and share it between all requests. A database context cannot stand that. The solution is to create a scope inside the singleton at the moment it is needed.

```quiz
? What is one scope in a web API?
+ One request
- One user
- One day
! Every request gets a fresh set of scoped objects, also from the same user.
? What is a captive dependency?
+ A short living object that is held by a long living one
- A service that nobody uses
- An object that was made twice
! The oven keeps the slip of the first table.
? Which lifetime do you choose when you doubt, in a web API?
+ Scoped
- Singleton
- Static
! Nothing is shared between requests, so nothing can leak from one to the other.
```
