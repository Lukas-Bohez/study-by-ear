# Calling another service
% HttpClient, timeouts, retries and circuit breakers in .NET
> Your code is perfect, but the weather service is having a bad day. A call over the network can always fail. You learn how to stay standing when somebody else falls.

## Four things that can happen
You ring a friend. Four things can happen. Your friend answers. Your friend says: I cannot talk now. Nobody answers. Or, the worst, somebody picks up and says nothing.

With another service it is the same. You get an answer, an error, no connection, or endless silence. Most programmers only think of the first two. The silence is the one that brings servers down.

## One factory

```csharp
builder.Services.AddHttpClient<WeatherClient>(client =>
{
    client.BaseAddress = new Uri("https://weather.example.com");
    client.Timeout = TimeSpan.FromSeconds(3);
});

public class WeatherClient(HttpClient http)
{
    public Task<Forecast?> TodayAsync(string city, CancellationToken ct) =>
        http.GetFromJsonAsync<Forecast>($"/today?city={Uri.EscapeDataString(city)}", ct);
}
```

You do not make an HTTP client yourself for every call. A thrown away client leaves its connection hanging for a while, and under load you run out of them. The factory shares the connections and refreshes them in time.

The class around it is called a typed client. The rest of your code asks for the weather, and does not know that there is HTTP behind it.

## Do not wait for ever
By default, an HTTP client waits a hundred seconds. Nobody looks at a loading circle that long. Choose a time limit that suits your user, for example three seconds.

And think about what you do when it is over. Can you show the page without the weather? Then do that. Half a page is better than no page. This is called graceful degradation.

## Trying again
Some errors are over in a moment: a short hiccup in the network, or a server that is just restarting. Trying again then helps. That is a retry.

But do it politely. Wait a little longer each time: one second, two, four. That is called exponential backoff. And add a bit of chance to it, so that a thousand clients do not all come back in the same second. That bit of chance is called jitter.

Do not repeat everything. A 404 will still be a 404 in a second. And a payment may only be repeated if the other side recognises it as the same one.

## The fuse
In your house there is a fuse. If something is wrong, it cuts the power before the house burns down. In software that is a circuit breaker.

- Closed: everything is normal, and calls go through.
- Open: too many calls failed. For a while, each call fails at once, without bothering the other service.
- Half open: one call may try. If it works, the fuse closes again.

This gives a sick service time to recover. And your own users get a quick answer, instead of waiting for something that will not come.

```csharp
builder.Services.AddHttpClient<WeatherClient>(client =>
        client.BaseAddress = new Uri("https://weather.example.com"))
    .AddStandardResilienceHandler();
```

This one line from Microsoft's resilience package adds a time limit, retries with backoff and jitter, and a circuit breaker.

## If you see this, it is
**`TaskCanceledException` with a `TimeoutException` inside?** Your own time limit has passed.

**Status 503?** The other service is temporarily unavailable. Trying again later makes sense.

**Status 429?** You are asking too often. Look at the header `Retry-After`.

**`EnsureSuccessStatusCode`?** That throws an exception when the answer is not a success. Without it, an HTTP client is happy with a 500 as well.

## Is this true?
**Q.** More retries make my app more reliable. True?

Up to a point. If the other service is overloaded, every retry adds to the load. Three layers that each try three times make twenty-seven calls out of one. Retry in one place, a few times, with pauses.

**Q.** The payment call ran out of time, so the customer has not paid. True?

You do not know that. Perhaps only the answer was lost. That is why you send a unique key with it. On a second attempt, the payment service sees that it already knows this key, and does not charge twice.

## If the teacher asks
**Q.** Why do you use an HTTP client factory?

If I make a new client for each call, connections stay behind, and under load they run out. The factory reuses them and refreshes them in time. And I set the address and the time limit in one place.

**Q.** What is a circuit breaker?

It works like a fuse. After too many failed calls it opens, and new calls fail at once for a while. That spares the service that is in trouble, and my users do not have to wait. Then it lets one call try, and closes again if that works.

**Q.** When may you safely repeat a call?

When repeating has no extra effect, so when it is idempotent. Reading is always safe. For a payment I send a unique key along, so the other side can recognise the repetition. I do not repeat errors that will stay, such as a 400 or a 404.

```quiz
? Which failure do people forget most often?
+ No answer at all, for a very long time
- A clear error message
- A quick success
! That is why every call needs a time limit.
? What is exponential backoff?
+ Waiting longer before each new attempt
- Sending more calls each time
- Going back to an older version
! It gives the other side time to recover.
? What does an open circuit breaker do?
+ It lets calls fail at once for a while
- It lets all calls through
- It restarts the other service
! Open is like a fuse that has blown: no current.
```
