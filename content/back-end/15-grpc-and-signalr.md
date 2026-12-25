# gRPC and SignalR
% gRPC or SignalR? When to use which in .NET
> Not every conversation fits a question and an answer in JSON. Services want something fast and strict. Browsers want news without asking. There is a tool for each.

## gRPC: calling a method on another machine
With gRPC, one service calls a method of another, almost as if it were in the same program. First you write a contract, in a proto file.

```proto
syntax = "proto3";

service Pricing {
  rpc Calculate (PriceRequest) returns (PriceReply);
  rpc FollowBattery (BikeRef) returns (stream BatteryLevel);
}

message PriceRequest {
  int32 minutes = 1;
  string city = 2;
}
message PriceReply { int64 cents = 1; }
message BikeRef { string id = 1; }
message BatteryLevel { int32 percent = 1; }
```

The contract describes a service with two methods. The first gives one answer to one question. The second returns a stream: one request, and then a new message each time the battery changes.

From this file, tools generate code for both sides, also in different languages. If the contract does not match, you notice it while compiling and not in production.

The numbers behind the fields are not values. They are the names of the fields in the binary message. That is why the messages are so small, and why you may never use a number again for something else.

## Four forms
- Unary: one request, one reply.
- Server streaming: one request, many replies.
- Client streaming: many requests, one reply at the end.
- Bidirectional: both sides send whenever they want.

gRPC runs over HTTP/2. A browser cannot use it directly. For a web page you need a translation layer, called gRPC-Web, or simply a normal API.

## SignalR: news for the browser
```csharp
public class StationHub : Hub
{
    public Task Follow(int stationId) =>
        Groups.AddToGroupAsync(Context.ConnectionId, $"station-{stationId}");
}

public class RideEvents(IHubContext<StationHub> hub)
{
    public Task BikeReturned(int stationId, int free) =>
        hub.Clients.Group($"station-{stationId}").SendAsync("freeBikes", stationId, free);
}
```

A hub is the meeting point. The client calls the method "follow", and is added to a group for one station. Somewhere else in the app, a bike is returned. Through the hub context, a message goes to everyone in that group.

In the browser, you make a connection, register a function for "free bikes", and start. SignalR chooses the best transport by itself. Usually that is a WebSocket, and otherwise it falls back to something simpler.

## If you see this, it is
**`Clients.All`, `Clients.Group` or `Clients.Caller`?** That is the audience: everyone, one group, or only the one who called.

**`OnConnectedAsync`?** That runs when somebody connects. After a reconnection the connection id is new, so the client has to join its groups again.

**`withAutomaticReconnect()`?** That makes the client try again after a lost connection. By default it stops after four attempts.

**`RpcException` with a status code?** That is an error in gRPC. It has its own list of codes, such as not found, invalid argument and deadline exceeded.

**A `deadline` on a call?** That is the moment after which the caller no longer waits. Always set one. Otherwise a slow service also makes you slow.

**`reserved 2;`{reserved 2} in a message?** Then number two was used in the past, and nobody may use it again.

## Is this true?
**Q.** I remove a field from the message and give its number to a new field. The code compiles, so it is fine. True?

No. An older client still sends the old meaning under that number, and your new service reads it as something else. Take a new number, and mark the old one as reserved.

**Q.** gRPC is faster, so our public API should also use it. True?

Usually not. Other people want to try your API with a browser or a simple tool, and they expect JSON. gRPC is at its best between your own services, where you control both sides.

**Q.** A message sent through SignalR always arrives. True?

No. Somebody whose connection was gone misses it. SignalR does not keep messages for later. So use a message as a signal, and keep the truth in the database. After a reconnection the client asks for the current state.

## More than one server
A connection lives on one server. With two servers, a message sent on the first does not reach the people on the second. A backplane, such as Redis, passes messages between them. A managed service can do the same.

## Where does the change go?
**Q.** The price calculation must also know whether the customer has a subscription. What do you change in the contract?

Add a new field with the next free number. Older clients do not send it, and then it has its default value, false. So choose a name for which false means the old behaviour. First update the service, and then the clients. Nothing has to stop.

**Q.** Only employees may follow the battery level of a bike. Where do you check that?

On the server, at the hub or at the method, with an authorization policy. A browser cannot send its own header with a WebSocket, so SignalR passes the token in the query string. You have to allow that explicitly in the configuration. And also check whether this employee belongs to that city.

**Q.** The map must show the position of three hundred bikes. Every bike sends its position each second. How do you prevent overload?

Collect the positions and send one message every few seconds. Use groups per area, so that a client only receives what is visible on its map. A position that arrives late can be dropped, because the next one is newer anyway.

## If the teacher asks
**Q.** What is gRPC, and when do you use it?

With gRPC one service calls a method of another, through a strict contract in a proto file. The messages are binary, so they are small and fast. I use it between my own services, and not for a public API or a browser.

**Q.** What is SignalR?

A library with which the server can send messages to the browser, without the browser asking. It usually works over a WebSocket. I use it for live updates, such as the number of free bikes. The truth stays in the database, because missed messages are not sent again.

**Q.** What is the difference between a WebSocket and a normal request?

A normal request is a letter: one question, one answer, and it is over. A WebSocket is a phone call. The line stays open, and both sides can speak whenever they want.

```quiz
? What does the number behind a field in a proto file mean?
+ The identity of the field in the binary message
- The default value
- The maximum length
! The name is not sent. The number is, so it may never get another meaning.
? Which tool sends live updates to a web page?
+ SignalR
- A unary gRPC call
- An EF Core migration
! A browser cannot use gRPC directly, and it wants to receive without asking.
? A client reconnects after a lost connection. What must it do?
+ Join its groups again and fetch the current state
- Nothing, missed messages are delivered
- Ask for a new user account
! The connection id is new and messages are not stored.
? Why set a deadline on a gRPC call?
+ A slow service must not keep you waiting for ever
- It makes the message smaller
- The server refuses calls without one
! After the deadline you can give an answer yourself, instead of getting stuck too.
```
