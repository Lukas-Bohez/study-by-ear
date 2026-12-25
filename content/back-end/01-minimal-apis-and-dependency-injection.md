# Minimal APIs and dependency injection
% Minimal APIs and dependency injection in .NET
> A back end receives a question, applies the rules and gives an honest answer. You learn how an endpoint is built in .NET, and how its parts find each other.

## The example
In this course you build the back end of a bike hire company. Bikes stand at stations. A customer starts a ride, returns the bike and pays per minute. Everything you learn has a place in that story.

## An endpoint
```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<IRideService, RideService>();

var app = builder.Build();
var rides = app.MapGroup("/api/rides").RequireAuthorization();

rides.MapPost("/", async (StartRide request, IRideService service, CancellationToken ct) =>
{
    var ride = await service.StartAsync(request.BikeId, ct);
    return ride is null
        ? Results.Conflict("This bike is already in use.")
        : Results.Created($"/api/rides/{ride.Id}", ride);
});

app.Run();
```

The first part prepares the services. After build, you describe what the app does with a request. The group gives all ride endpoints the same start of the address, and demands a login for each of them.

The endpoint itself is short. It receives the request, asks the service to start a ride, and translates the result into HTTP. If the bike is in use, the answer is a conflict. If it works, the answer is created, with the address of the new ride.

## Where do the parameters come from?
You do not fetch them yourself. A name in the route, such as the id, is taken from the address. A simple type that is not in the route comes from the query string. A class with data comes from the body, as JSON. A registered service comes from the container. The cancellation token is a signal. It tells your code that the client has hung up, so that the work may stop. It is so often asked about that it has a lesson of its own.

## Dependency injection
A class says what it needs in its constructor, and somebody else supplies it. That somebody is the container. You register once which class belongs to which interface.

```csharp
public class RideService(BikeContext db, IPriceCalculator prices) : IRideService
{
    // uses db and prices, without knowing how they were made
}
```

The advantage shows when you test. You give the service a fake price calculator, and you check the service on its own. If the class had created its own calculator, you could not do that.

## If you see this, it is
**`AddSingleton`?** That is one object for the whole life of the app. Everyone shares it, so it must be safe to use at the same time.

**`AddScoped`?** That is one object per request. A database context belongs here.

**`AddTransient`?** That is a new object every time somebody asks for one.

**`Results.NoContent()`?** That is status 204. It worked, and there is nothing to send back.

**`app.Use...` before the endpoints?** That is middleware. Each request passes through it, in the order in which you wrote it.

**`IOptions` with a type?** That is a piece of the configuration as an object. You get autocomplete, and you can check the values at startup.

**A record with only properties, such as `StartRide`?** That is a data transfer object. It describes what crosses the border of your API.

## Honest status codes
- 200 means it worked, and here is the result. 201 means something was created.
- 400 means the request itself is wrong. 404 means the thing does not exist.
- 401 means you are not logged in. 403 means you are, but you may not do this.
- 409 means the request clashes with the current state, such as a bike that is already in use.
- 500 means the server made a mistake.

A code that starts with four says: client, change your request. A code that starts with five says: this is our fault. So never return a 200 with an error text inside.

## Is this true?
**Q.** I inject a scoped database context into a singleton service. The app stops with a message about the lifetime. Why?

The singleton lives as long as the app, so it would hold on to one database context for ever. That context is meant for one request, and it cannot be used by several requests at once. Make the service scoped. If it really has to be a singleton, create a scope when you need the context.

**Q.** I return the entity from the database directly. That saves a class. Good idea?

It is quick, and it has a price. Everything in the table becomes visible, including a password hash that somebody adds later. And a change in your table changes your API. Use a separate class for the response.

**Q.** An interface with only one implementation is useless. True?

Not always. It gives you a place to put a fake during a test, and it hides the details. But you do not have to put an interface on everything. A class with pure calculations can simply be used.

## Where does the change go?
**Q.** Add an endpoint that ends a ride. What do you write?

A post on the ride, with the word "end" behind the id. The service gets a method that looks for the ride, checks that it belongs to this customer and is still running, calculates the price and saves. The endpoint translates the outcomes: not found, conflict, or OK with the price. Then a test for each outcome.

**Q.** The price per minute must be adjustable without a new release. Where do you put it?

In the configuration, read through options. The code uses the options object. Check at startup that the value is positive, so that a typing error is noticed at once, and not by the first customer.

**Q.** All endpoints need the same error format. Do you change every endpoint?

No. Use one exception handler in the pipeline, and let it answer in the standard problem details format. The endpoints only return their own expected results. Log the full error on the server, and do not send it to the client.

## If the teacher asks
**Q.** What is an endpoint?

An endpoint is one address of my API together with an HTTP method, such as post on rides. It receives the request, lets a service do the work, and translates the result into a status code and JSON.

**Q.** What is a minimal API, and how does it differ from controllers?

In a minimal API I link an address directly to a function. With controllers, the endpoints are methods in a class, with attributes. Both use the same routing, middleware and dependency injection. Minimal is shorter, and controllers give more fixed structure.

**Q.** How does .NET know where a parameter comes from?

By the name and the type. A name from the route is read from the address, and other simple types come from the query string. A class comes from the body as JSON. A registered service comes from the container, and the cancellation token comes from the request itself.

```quiz
? Which lifetime fits a database context?
+ Scoped
- Singleton
- Static
! One context per request. It tracks changes and is not safe to share between requests.
? A customer starts a ride with a bike that is already in use. Which status fits?
+ 409 Conflict
- 200 with an error text
- 500 Internal Server Error
! The request is well formed, but it clashes with the current state.
? Why does a class ask for its dependencies in the constructor?
+ You can replace them, for example in a test
- It makes the class faster
- C# requires it for public classes
! The class only knows the interface. Who supplies it is decided elsewhere.
? Why not return the database entity directly?
+ Internal fields can leak, and the table then dictates your API
- Entities cannot be turned into JSON
- It always causes a 500
! A response class shows exactly what you mean to share.
```
