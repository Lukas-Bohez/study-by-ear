# What is my server doing?
% Logging, metrics, tracing and health checks in .NET
> It is Friday evening, and a customer says: it does not work. You cannot attach a debugger to last Friday. What you wrote down beforehand is all you have.

## The doctor
A doctor uses three things. Your story: what happened, and when. Your numbers: temperature, heartbeat and blood pressure. And a scan that follows something through your body.

A server has the same three. Logs are the story. Metrics are the numbers. A trace is the scan: one request, followed through all the services. Together they are called observability.

## A log you can search

```csharp
logger.LogInformation($"Ride {ride.Id} ended, price {ride.Price}");              // text only

logger.LogInformation("Ride {RideId} ended, price {Price}", ride.Id, ride.Price); // text and data
```

The two lines look the same on the screen. But in the first, the number disappears into the text. In the second, the ride id is stored as a separate field. You can then ask for everything about ride 42. This is called structured logging.

## How loud?

- Information: something normal and important happened. A ride has ended.
- Warning: strange, but we go on. The weather service was slow, so we left it out.
- Error: this one request failed, and somebody should look at it.
- Critical: the whole app is in danger. Wake somebody up.

A customer who types a wrong password is not an error. If you call everything an error, nobody looks any more when there is a real one.

Never write passwords, tokens or bank details in a log. A log is copied, sent and kept for a long time.

## Follow one request
One click by a customer passes the API, the pricing service and the payment service. Each writes its own log. How do you know which lines belong together?

Every request gets a number at the entrance, the trace id. It travels along in a header to every next service, and is in every log line. If you search for that number, you see the whole journey in order. OpenTelemetry is the standard for this, and .NET supports it.

## Are you all right?

```csharp
builder.Services.AddHealthChecks().AddDbContextCheck<BikeContext>("database", tags: ["ready"]);

app.MapHealthChecks("/health/live", new() { Predicate = _ => false });
app.MapHealthChecks("/health/ready", new() { Predicate = check => check.Tags.Contains("ready") });
```

A health check is an address where a machine can ask how you are. There are two questions, and they are not the same.

Live means: are you still breathing? If not, restart me. Ready means: can you take work now? If the database is away for a moment, you are alive but not ready. Then no new requests are sent to you, but nobody restarts you.

If you mix them up, a short problem with the database makes all your servers restart at the same time.

## If you see this, it is
**`BeginScope`?** That adds something to every log line inside a block, such as the id of the customer.

**P95?** The time within which 95 percent of the requests are done. The slowest five percent are above it.

**A span?** That is one step in a trace, such as a single query, with its start and its duration.

## Is this true?
**Q.** The more I log, the better. True?

No. A lot of logging costs money and time, and hides the line you need. Log the important moments, with the ids to find them again.

**Q.** The average answer takes 90 milliseconds, so everybody is happy. True?

You cannot tell. A few very slow requests disappear in an average. Look at the 95th percentile, and at the number of errors.

## If the teacher asks
**Q.** What is the difference between logs, metrics and traces?

Logs tell what happened, line by line. Metrics are numbers over time, such as requests per second. A trace follows one request through all the services. Metrics tell me that something is wrong, a trace shows me where, and the logs tell me why.

**Q.** What is structured logging?

I store the values in a log line as separate fields, with a name, instead of gluing them into the text. Then I can search and filter on them, for example on one ride id. In .NET I do that with names between curly brackets in the message.

**Q.** What is the difference between liveness and readiness?

Liveness asks whether the app still works at all. If not, it is restarted. Readiness asks whether it can take requests now, for example whether the database can be reached. If not, it gets no traffic for a while, but it is not restarted.

```quiz
? Which line can you search by ride id?
+ The one with a named field in the message
- The one with a dollar sign in front of the text
- Both equally well
! With the dollar sign, the number dissolves into the text.
? The database is away for a moment. What should happen?
+ Not ready, but still alive
- Restart all servers
- Nothing, health checks ignore the database
! Restarting your app does not repair a database.
? What does a trace id connect?
+ All log lines of one request, across all services
- All requests of one day
- All users with the same role
! One number, and you see the whole journey.
```
