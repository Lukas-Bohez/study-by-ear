# What runs on what
% Is SignalR a WebSocket? How SignalR, gRPC, GraphQL and HTTP connect
> SignalR, WebSocket, gRPC, GraphQL and HTTP are often named in one breath, as if you have to pick one of the five. But they are not five of the same thing. Some of them stand on top of the others. In this lesson you build the stack, from the cable up.

## Three questions that clear the fog
For every name you hear, ask three questions. What carries it? What does it add? And who can speak it?

Compare it with calling a company. There is a telephone line. There is a way of using it, such as a call or a text message. And there is what you say, perhaps with a receptionist who connects you to the right room. Nobody asks whether they should choose the receptionist or the telephone line. The receptionist uses the line.

It is the same here. HTTP and WebSocket are ways of using the line. SignalR is the receptionist. GraphQL is a way of asking. And gRPC is a private line between offices, with fixed forms.

## The bottom: a connection
At the bottom there is a connection between two machines. For most of the web that is TCP. It promises one thing: the bytes arrive, and in the right order. It does not know what a request is, or a message. It only moves bytes.

So every tool above it has to agree on two things. Where does a message begin and end? And who may speak when? A set of agreements like that is called a protocol.

## HTTP: you ask, I answer
HTTP is the protocol of the web. The client sends a request, with a method, an address, headers and sometimes a body. The server sends one response, with a status code. Then that exchange is over.

The important rule is that the client always begins. The server cannot suddenly say something. If a bike is returned, and nobody asks, nobody hears it.

There are versions. In HTTP/1.1 the requests on one connection wait for each other. In HTTP/2 many of them share one connection at the same time, each in its own stream. Remember that word, stream. gRPC needs it later.

## WebSocket: the line stays open
A WebSocket is also a protocol, next to HTTP. It solves that one problem: both sides can speak, at any moment, for as long as the line is open.

It does begin with HTTP. The browser sends a normal request, with a header that asks for an upgrade.

```http
GET /live HTTP/1.1
Host: bikes.example
Upgrade: websocket
Connection: Upgrade
```

The request asks the server to continue as a WebSocket. If the server agrees, it answers with status 101, switching protocols. From then on the same connection no longer speaks HTTP. That is why it passes through most company networks, and why it can use the same port as your website.

Now notice how little you get. A WebSocket carries messages of text or bytes. That is all. It does not know what a method is, or a group, or a user. It does not come back by itself after a tunnel. All of that you have to build, or you take something that has built it already.

## SignalR: a library on top
And that something is SignalR. So, is SignalR a WebSocket? No. SignalR is a library from Microsoft that uses a WebSocket. It comes in two halves: one in your .NET server, and one in the client, for example a package for JavaScript.

What does it add to the bare line? Names for methods, so the server can call "free bikes" on the client, with arguments. Groups, so you can reach everyone who follows one station. A connection id, and the user who belongs to it. Reconnecting, if you switch it on. And a plan B.

That plan B matters. When a client connects, SignalR first asks the server what is possible. That step is called negotiation. If a WebSocket works, it takes that. If not, it uses server-sent events, where the server keeps one HTTP response open and keeps writing to it. And if even that fails, it uses long polling. Then the client asks, the server waits until there is news, and the client asks again.

Your code does not change. You write "send this to the group", and SignalR decides how it travels.

There is one consequence that surprises people. A plain WebSocket client cannot simply talk to a SignalR hub. SignalR puts its own small format in the messages, with the name of the method and the arguments. So on the other side you need a SignalR client too.

## GraphQL: a way of asking
GraphQL is a different kind of thing. It is not a line and not a protocol for a line. It is a language to ask for data, with a schema that says what exists. It hardly cares how the question travels.

A query and a mutation usually go as a normal HTTP request. You ask once, you get one answer.

A subscription is different. There the answer is a series: tell me every time a bike is returned. For that you need a line that stays open. So GraphQL usually puts its subscriptions on a WebSocket, or on server-sent events.

So here is the link you were looking for. "GraphQL over a WebSocket" and "SignalR over a WebSocket" are neighbours. Both use the same kind of line. On that line, each speaks its own language. GraphQL sends results that fit a schema. SignalR sends calls to a method.

## gRPC: built on HTTP/2
And gRPC? It does not use a WebSocket at all. It is a framework to call a method on another machine. The contract stands in a proto file, the messages are binary, and everything travels over HTTP/2.

But gRPC can stream too, in both directions. How, without a WebSocket? Through the streams of HTTP/2. Each call gets its own stream, and a stream may stay open while messages go back and forth. So HTTP/2 gives gRPC what a WebSocket gives SignalR.

Then why can a browser not use it? Because the code in a web page does not get that close to HTTP/2. It can send a request and read a response, but it cannot control the separate frames, or read the last headers that gRPC uses for its status. gRPC-Web translates in between. It can do a single call, and a stream from the server, but not a stream from the client.

## The whole picture
From bottom to top, it goes like this.

- TCP moves the bytes, in order.
- HTTP adds questions and answers.
- A WebSocket begins as HTTP and then stays open for both sides.
- SignalR uses the WebSocket, and adds methods, groups and a plan B.
- GraphQL asks its questions over HTTP, and puts its subscriptions on an open line.
- gRPC uses HTTP/2, and adds contracts and binary messages.

If you can say this list in your own words, the fog is gone.

## If you see this, it is
**`MapHub`, `MapGrpcService` and `MapGraphQL` in one `Program.cs`?** That is one application with three doors. It is allowed, and quite normal. They share the same services and the same database.

**`/negotiate` in the network tab?** That is SignalR, asking which transports are possible. The WebSocket follows right after it.

**Status `101`?** That is an upgrade from HTTP to a WebSocket that succeeded. It is not an error.

**`text/event-stream`?** Those are server-sent events. The server keeps on writing in one response. Many answers of AI assistants arrive that way.

**`application/grpc`?** That is a gRPC call. In the browser you may see the version with "web" at the end, and then there is a translator in between.

**`graphql-transport-ws`{graphql transport W S}?** That is the name of the agreement for GraphQL over a WebSocket. Both sides have to know the same one, or the connection closes at once.

## Is this true?
**Q.** SignalR is the Microsoft version of WebSocket. True?

No. WebSocket is a protocol, an open agreement that every browser knows. SignalR is a library that uses it, together with two other ways as a reserve. Without WebSockets SignalR still works, only less smoothly.

**Q.** GraphQL replaces HTTP. True?

No, it rides on it. A query is usually a post to one address, with the question in the body. It replaces a set of REST addresses, not the protocol under them.

**Q.** gRPC can stream both ways, so it uses WebSockets inside. True?

No. It uses the streams of HTTP/2. The result feels the same, an open conversation in two directions, but the road is another one.

**Q.** With an open connection I no longer need HTTP. True?

You do. The connection itself begins with HTTP. And for a list, a file or a login, a normal request is simpler: it has a status code, it can be cached, and it is easy to test.

## If the teacher asks
**Q.** Is SignalR a WebSocket?

No, SignalR is a library that uses a WebSocket when it can. A WebSocket is only an open line for messages. SignalR adds method names, groups, reconnecting, and a fallback to server-sent events or long polling.

**Q.** What is the relation between GraphQL and WebSockets?

GraphQL is a language to ask for data, and does not prescribe how it travels. Queries and mutations usually go over HTTP. Subscriptions need a line that stays open, so they usually run over a WebSocket or server-sent events.

**Q.** How can gRPC stream without a WebSocket?

It runs on HTTP/2, where one connection carries many streams at the same time. Every call has its own stream, and that stream can stay open while both sides send messages. A browser cannot control those streams, so it needs gRPC-Web.

**Q.** What happens when a WebSocket opens?

The client sends a normal HTTP request with a header that asks for an upgrade. The server answers with status 101. After that the same connection carries messages in both directions, until one side closes it.

```quiz
? What is SignalR?
+ A library that uses a WebSocket when it can
- Another word for WebSocket
- A protocol that replaces HTTP
! It adds methods, groups and a fallback to the bare line.
? What carries a GraphQL subscription in most projects?
+ A WebSocket or server-sent events
- A proto file
- A new HTTP request every second
! It needs a line that stays open. GraphQL itself does not prescribe which one.
? How does gRPC keep a conversation going in both directions?
+ With the streams of HTTP/2
- With a WebSocket inside
- With long polling
! Every call has its own stream on one connection.
? Why can a plain WebSocket client not simply talk to a SignalR hub?
+ SignalR puts its own format in the messages
- A hub refuses every browser
- A WebSocket can only carry bytes
! Both sides have to know how the method and its arguments are written down.
? What does status 101 mean?
+ The connection goes on as another protocol
- The page was not found
- The server is too busy
! That is how a WebSocket begins: as an HTTP request that gets upgraded.
```
