# Middleware and errors, step by step
% ASP.NET Core middleware and error handling explained
> Before a request reaches your code, it walks through a row of small gates. Know that row, and you know where to look when something goes wrong.

## Think of an airport
You arrive at an airport. Somebody checks your ticket, somebody checks your passport, and somebody checks your bag. Only then do you reach the plane. If one of them refuses you, you turn around right there. You never see the plane.

A web server works in the same way. Each check is a piece of middleware. The whole row is called the pipeline. The plane is your endpoint.

## There and back
The request goes through the row from the first to the last. The answer comes back through the same row, from the last to the first. So every piece of middleware gets two chances: before the endpoint, and after it.

```csharp
app.Use(async (context, next) =>
{
    var watch = Stopwatch.StartNew();
    await next(context);
    logger.LogInformation("{Path} took {Ms} ms", context.Request.Path, watch.ElapsedMilliseconds);
});
```

This one measures time. It starts a stopwatch, and then calls next. Next means: let the rest of the row do its work. When that is finished, the line below runs and writes down how long it took.

If you leave out next, the request stops here. Sometimes that is a mistake. Sometimes it is the whole point, for example when somebody may not enter.

## Why the order counts
You cannot check whether somebody may enter before you know who it is. So authentication comes before authorization. And the piece that catches errors comes first, because it can only catch what happens behind it.

## Expected and unexpected
There are two kinds of trouble. The first kind belongs to the job. The bike is already in use, or the ride does not exist. You know that this can happen, so your endpoint answers it on purpose, with a 409 or a 404.

The second kind is a surprise. The database is unreachable, or something is null that never should be. You do not want to handle that in every endpoint. One exception handler at the start of the row catches them all.

```csharp
builder.Services.AddProblemDetails();

var app = builder.Build();
app.UseExceptionHandler();

app.MapGet("/api/bikes/{id:int}", async (int id, BikeContext db, CancellationToken ct) =>
    await db.Bikes.FindAsync([id], ct) is { } bike
        ? Results.Ok(new BikeRow(bike.Id, bike.Name))
        : Results.Problem("There is no bike with this number.", statusCode: 404));
```

Problem details is a standard form for an error in JSON. It has a title, a status and a detail. Because every error has the same form, a client needs to write its error handling only once.

## If you see this, it is
**`app.Use`?** That adds a piece of middleware that can call the next one.

**`app.Run` with a function in it?** That is an end point of the row. Nothing after it is ever reached.

**`HttpContext`?** That is one request with everything around it: the question, the answer, the user and the services.

**`IExceptionHandler`?** That is a class in which you decide which exception becomes which answer.

**An endpoint filter?** That looks like middleware, but it belongs to one endpoint or group, and it can see the parameters.

## Is this true?
**Q.** I put a try and catch in every endpoint. That is the safest. True?

No. You will forget one, and the answers will slowly become different from each other. Catch surprises in one place. Use a try only where you can really do something about it, such as trying again.

**Q.** I show the text of the exception to the user, so they can tell us what went wrong. Good idea?

No. That text can hold the name of a table, a path or a server. Send a short message with a trace number. Write the full story in the log, under the same number.

## Where does the change go?
**Q.** Every answer must get an extra header. Where do you do that?

In one piece of middleware, early in the row. Set the header before you call next. Once the first part of the answer has been sent, headers can no longer be changed.

## If the teacher asks
**Q.** What is middleware?

Middleware is a piece of code that every request passes through on the way to the endpoint, and that every answer passes through on the way back. I use it for things that all endpoints need, such as errors, logging and login.

**Q.** Why does the order of middleware matter?

Because each piece can use what the pieces before it have done. Authorization needs to know who the user is, so authentication must come first. The exception handler comes at the very start, because it only catches errors from what comes after it.

**Q.** What does next do?

Next calls the rest of the pipeline. The code before it runs on the way in, and the code after it runs on the way out. If I do not call it, the request stops there and never reaches the endpoint.

**Q.** How do you handle errors in an API?

I make a difference between expected and unexpected errors. Expected ones get their own status from the endpoint, such as 404 or 409. Unexpected ones go to one exception handler. It logs everything, and gives the client a short answer without details.

```quiz
? In which order does the answer pass the middleware?
+ From the last back to the first
- From the first to the last
- It skips the middleware
! The request goes in, and the answer comes back along the same road.
? Where does the exception handler belong?
+ At the start of the pipeline
- Just before the endpoint
- In every endpoint
! It can only catch errors from what comes behind it.
? A bike is already in use. How do you answer?
+ On purpose, with a 409 from the endpoint
- By letting the app crash
- With a 500 from the exception handler
! This is a normal outcome of the job, and not a surprise.
```
