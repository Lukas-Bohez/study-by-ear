# REST, GraphQL, gRPC, or WebSockets
% REST vs GraphQL vs gRPC vs WebSockets: picking an API style
> Choosing how your client and server talk is like choosing between letters, a phone call, and a radio broadcast. Pick the wrong one and you fight the wire on every feature.

## Boring, dependable REST
REST uses standard HTTP verbs—GET to read, POST to create, PUT or PATCH to update, DELETE to remove—on clean resource URLs.

Its superpower is that the entire internet already understands it. Browsers, CDNs, reverse proxies, and caches know how to cache a GET request automatically, and any developer can inspect it with a single `curl` command.

REST feels clumsy when one screen needs tiny pieces from six different resources, forcing either six round trips or custom combined endpoints.

## Flexible GraphQL
GraphQL exposes one endpoint and a typed schema. The client describes the exact fields it wants, and the server replies with only those fields—no over-fetching giant objects, and no chaining five requests for one mobile screen.

That makes GraphQL a favourite when many different clients—a web app, a mobile app, and a dashboard—need different slices of the same rich graph of data.

The cost is complexity on the server: you lose free HTTP URL caching, you have to guard against deeply nested queries, and you must batch lookups with DataLoader to avoid N+1 database storms.

## Fast internal gRPC
gRPC sends compact binary messages over HTTP/2 using strict contracts defined in Protocol Buffers.

It is blazingly fast and strongly typed across languages—a Go service talking to a Python service or a .NET service with generated clients. Because browsers cannot speak raw gRPC without a proxy, it shines mainly for server-to-server traffic behind the scenes.

## Real-time: Server-Sent Events and WebSockets
Normal HTTP is request-response: the client asks, the server answers. What when the server needs to push live updates?

If data only flows one way—from server to browser, like a live player counter, stock ticker, or AI token stream—Server-Sent Events are remarkably simple. They ride over plain HTTP, reconnect automatically, and need almost no boilerplate.

When both sides talk rapidly at the same time—multiplayer games, collaborative canvases, or live chat—WebSockets keep a full two-way tunnel open with tiny per-message overhead.

## If the teacher asks
**Q.** When should you reach for Server-Sent Events instead of WebSockets?

Use Server-Sent Events when updates only need to flow from the server to the client, such as notifications, live status feeds, or streaming text. They work over standard HTTP and reconnect automatically without managing a bidirectional socket protocol.

**Q.** What problem does GraphQL solve compared to REST, and what new risk does it introduce?

GraphQL lets clients fetch exactly the nested fields they need in one request, avoiding over-fetching and multiple round trips. In return, you lose simple URL-based HTTP caching and must protect against expensive nested queries and N+1 lookups.

**Q.** Where does gRPC shine most?

In internal service-to-service communication where speed, streaming, and strict cross-language contracts matter more than human-readable JSON or direct browser access.

```quiz
? Why is REST so easy to cache across the web?
+ Standard GET URLs are natively understood by browsers, proxies, and CDNs
- REST responses never change after creation
- REST uses binary UDP packets by default
! HTTP caching headers work out of the box on predictable resource URLs.
? You need to stream live build logs from a server to a browser with no messages going back. What is the simplest fit?
+ Server-Sent Events
- Polling a GraphQL mutation every fifty milliseconds
- Raw UDP sockets
! One-way server push is exactly what Server-Sent Events were built for.
? Which API style uses Protocol Buffers and shines for fast internal service-to-service calls?
+ gRPC
- Plain HTML forms
- Static RSS feeds
! gRPC gives compact binary framing and generated typed clients across languages.
```
