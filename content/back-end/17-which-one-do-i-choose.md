# Which one do I choose?
% SignalR vs WebSocket vs gRPC vs GraphQL subscriptions: when to use what
> You know now what stands on what. The next question is a practical one. Which of them are real alternatives, which ones work together, and what do you answer when somebody asks why?

## First: who are the rivals?
Two tools are only rivals if they solve the same problem. So sort them by problem, and most of the doubt disappears.

- The client asks something and gets one answer: REST, GraphQL or gRPC.
- The server has news for a browser: SignalR, GraphQL subscriptions, server-sent events or a bare WebSocket.
- One service calls another: gRPC, or simply HTTP with JSON.
- Work that may not get lost, also when nobody is listening: a message queue.

Look where SignalR stands, and where gRPC stands. They are not in the same row. That is why "SignalR or gRPC" is usually not a choice between two answers. They are answers to two different questions.

## SignalR or a bare WebSocket?
Start with SignalR if your server runs on .NET and you can use its client. You get names, groups, reconnecting and a fallback for free.

Take a bare WebSocket if the other side cannot use a SignalR client. Think of a small device, a program in a language without a client, or a public address where everybody connects with their own tools. Also in a game, where you decide about every byte yourself.

Whoever takes the bare line, writes the rest. How do I see which kind of message this is? What if the line drops? How do I find everyone in one room? You end up building your own small SignalR.

## SignalR or GraphQL subscriptions?
These two really are rivals. Both bring news to a browser over an open line. So look at what you have already.

If your front end already speaks GraphQL, take a subscription. The news then has the same types as your queries, the client asks only for the fields it needs, and the cache of the client can take the change in at once.

If your front end speaks REST, take SignalR. Adding a whole schema only for a few live numbers is a lot of furniture for a small room.

SignalR also has something that a subscription does not have. The client can call methods on the hub, over the same line. For a chat, a game or drawing together that is pleasant, because both sides talk all the time. A subscription only listens. To say something, you send a mutation.

## SignalR or server-sent events?
If only the server speaks, server-sent events may be enough. A progress bar, a news ticker, the text of an AI assistant that appears word by word. It is ordinary HTTP, and the browser reconnects by itself.

If both sides speak, or you need groups, take SignalR.

## gRPC streaming or SignalR?
Ask who is on the other side. Is it a service of your own? Then gRPC. The contract is strict, and both sides get generated code. Is it a browser? Then SignalR.

An example. Three hundred bikes send their battery level to your platform. A gateway collects them and streams them to your service with gRPC. Your service stores the values, and sends the map in the browser an update through SignalR. The same news travels over two roads, because the listeners differ.

## SignalR or a queue?
They look alike, because both deliver messages. But think of a radio and a letterbox. SignalR is a radio. Who is listening hears it, who is not has missed it. A queue is a letterbox. The letter waits until somebody takes it out and has dealt with it.

So the invoice after a ride goes in the queue. The number of free bikes goes over the radio.

And what about just asking again every ten seconds? That is polling, and it is no shame. If the number may be ten seconds old, and there are few users, it is the simplest thing that works. Nobody has to manage an open connection.

## They work together
In a real application you often find several of them. This is one program with four doors.

```csharp
builder.Services.AddGrpc();
builder.Services.AddSignalR();
builder.Services.AddGraphQLServer().AddQueryType<Query>();

app.MapGet("/stations", (StationService s) => s.AllAsync());
app.MapGraphQL();
app.MapHub<StationHub>("/live");
app.MapGrpcService<PricingService>();
```

First the three tools are registered. Then the doors are opened: a normal address for the stations, one for GraphQL, one for the hub, and one for the gRPC service. Behind every door stands the same code for the business rules. So the rule for the price exists once, and not four times.

One practical point. gRPC needs HTTP/2, and a WebSocket usually begins with HTTP/1.1. With HTTPS, client and server agree on the version by themselves, and one port is enough. Without encryption, on your own computer, that agreement does not take place. Then give gRPC a port of its own.

## The same bike through every door
Follow one event. A bike is returned at the station.

The app of the customer sends a post. That is REST, because it is one action with one answer. The service asks the pricing service for the amount. That is gRPC, because both are yours and it has to be fast. The ride is saved. The invoice goes into a queue, because it may not get lost. And everyone who looks at the map hears "one more free bike", through SignalR.

Four tools, and nobody had to win. Each has the job that it is good at.

## And outside .NET?
SignalR belongs to .NET, but the idea exists everywhere. In Node, many projects use Socket.IO. That is also a library, also on top of a WebSocket, also with rooms, and also with long polling as a reserve. The two do not understand each other, because each has its own format. In Go or Python you will often see a bare WebSocket with a small library.

gRPC and GraphQL do not belong to one language. That is one of their strengths. A service in Go can call one in C#, from the same proto file.

## Security, for all of them
An open line is no reason to check less. The question who you are is asked once, when the line opens. What you may do has to be checked at every call.

A browser cannot add its own headers to a WebSocket. So SignalR puts the token in the address when it opens the line. GraphQL sends it in the first message. gRPC has headers of its own, with the name metadata, and sends it along with every call.

There is one trap. A line can stay open longer than a token is valid. Somebody who was dismissed at noon may still be listening at one o'clock. So limit how long a line may last, or close it when somebody loses access.

## If you see this, it is
**`invoke` or `send` in the SignalR client?** With `invoke` you wait for an answer of the hub. With `send` you do not.

**`IHubContext`?** That is how code outside the hub sends a message, for example a service that has just saved a ride.

**`[Subscribe]` and `ITopicEventSender` in .NET?** That is a GraphQL subscription. The first listens to a topic, the second publishes on it.

**`AddStackExchangeRedis` after `AddSignalR`?** That is the backplane. It passes messages on between several servers.

**`SkipNegotiation`?** Then the client goes straight to a WebSocket, without asking first. There is no fallback any more.

**`CloseOnAuthenticationExpiration`?** That closes the line of SignalR at the moment the token expires. By default it stays open.

## Is this true?
**Q.** We already have SignalR, so we can drop the REST API. True?

It is possible, but you lose a lot. A normal request has a status code, a cache, a log line and tools that everybody knows. Use the hub for what is live, and the API for the rest.

**Q.** gRPC is the fastest, so I use it everywhere. True?

The time usually goes to the database, not to the messages. The profit is real if you make many small calls between services. For one call per click, nobody notices the difference, and you have lost the simplicity of JSON.

**Q.** I have to choose one technology for the whole project. True?

No. You choose for each conversation. But every tool has to be learned, tested and maintained. So begin with the simplest one, and add another only when you can say which problem it solves.

## If the teacher asks
**Q.** Is SignalR an alternative to GraphQL?

Only for part of it. GraphQL subscriptions and SignalR both send live news to a client, so there you choose. For queries and mutations, SignalR is no replacement. If the front end already uses GraphQL, I take a subscription. Otherwise I take SignalR.

**Q.** Is SignalR an alternative to gRPC?

Usually not. gRPC is for calls between my own services, with a strict contract. SignalR is for live messages to a browser, which cannot use gRPC directly. In one system they often work together: gRPC behind the scenes, SignalR towards the screen.

**Q.** Why SignalR, and not simply a WebSocket?

A WebSocket only gives me an open line. SignalR gives me method names, groups, reconnecting and a fallback, and I do not have to maintain that myself. I would take a bare WebSocket if the other side cannot use a SignalR client.

**Q.** When do you use a queue instead of SignalR?

When the message may not get lost. SignalR only reaches who is connected now, and stores nothing. A queue keeps the message until somebody has handled it. So the invoice goes into a queue, and the number of free bikes goes through SignalR.

**Q.** When is polling good enough?

When the news may be a few seconds old and there are not many clients. Then a request every ten seconds is simple, easy to test, and nobody has to manage open connections. If it has to be instant, or most answers are empty, I take a live connection.

```quiz
? Which two are real alternatives to each other?
+ SignalR and GraphQL subscriptions
- SignalR and TCP
- gRPC and HTTP/2
! Both bring live news to a browser. In the other pairs, one is built on the other or far above it.
? Your front end already uses GraphQL and needs live updates. What fits best?
+ A GraphQL subscription
- A gRPC stream straight to the browser
- A second front end
! The news then has the same types as the queries, and the cache takes it in.
? An invoice has to be sent after every ride, without exception. What do you use?
+ A queue
- A SignalR message
- Server-sent events
! A queue keeps the message until it is handled. SignalR only reaches who is listening now.
? A sensor gateway of your own streams values to your service. What fits?
+ gRPC
- SignalR with a browser in between
- A GraphQL mutation for each byte
! Both sides are yours, so a strict contract and a binary stream are at their best.
? Somebody loses access while their connection is still open. What do you do?
+ Close the line, or limit how long it may last
- Nothing, the token takes care of it
- Restart the database
! The token was checked when the line opened. After that you have to watch it yourself.
```
