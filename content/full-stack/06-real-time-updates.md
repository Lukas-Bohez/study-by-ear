# Real time: the server speaks first
% Real-time updates with WebSockets and subscriptions
> Normally the browser asks and the server answers. With real time, the server sends news on its own. You learn how that works, and what to do when the connection drops.

## Three ways to stay up to date
With polling, the client asks again every few seconds. It is simple and robust, but most answers are "nothing new".

With server-sent events, the client opens one connection, and the server keeps sending messages over it. It works in one direction, over ordinary HTTP.

With a WebSocket, there is one open connection on which both sides can speak at any time. It starts as an HTTP request and is then upgraded. GraphQL subscriptions usually run on top of this.

Choose the simplest one that is good enough. A number that may be a minute old does not need an open connection.

## Publish and subscribe
The part that saves a defect should not know who is watching. So you put a channel in between. One side publishes an event with a name. The other side subscribes to that name.

```ts
@Mutation(() => Defect)
async reportDefect(@Args('input') input: ReportDefectInput) {
  const defect = await this.defects.report(input)
  await this.pubSub.publish('defectReported', { defectReported: defect })
  return defect
}

@Subscription(() => Defect, {
  filter: (payload, variables) =>
    payload.defectReported.companyId === variables.companyId,
})
defectReported(@Args('companyId') companyId: string) {
  return this.pubSub.asyncIterableIterator('defectReported')
}
```

The mutation saves first, and only then publishes. The subscription returns a stream of events. The filter runs for every event and every listener. It only lets a defect through if it belongs to the company that this client asked for.

Note that the filter chooses what is relevant. It does not check whether you are allowed to see that company. For that you need the same guards and checks as anywhere else.

## If you see this, it is
**An address that starts with `ws`{W S} or `wss`{W S S}?** That is a WebSocket. The second one is encrypted, like HTTPS. Use only that one in production.

**`split` in the Apollo client?** That is a fork in the road. Subscriptions go over the WebSocket, and queries and mutations go over HTTP.

**`connectionParams`?** That is where the token goes. A browser cannot add its own headers to a WebSocket, so the token is sent in the first message.

**`onUnmounted` with a stop function?** That closes the subscription when the component disappears. Without it, the old one keeps running, and after a few visits each message arrives five times.

**`RedisPubSub`?** That is a channel outside your process. You need it as soon as more than one copy of the API is running.

## More than one server
The simple channel lives in the memory of one process. Now start a second copy of the API behind a load balancer. The mutation arrives at copy one, and the listener is connected to copy two. The event never gets there.

Redis solves this. Every copy publishes to Redis and listens to Redis. The code of the resolver stays the same. Only the channel that is injected changes.

## Is this true?
**Q.** We have subscriptions, so we no longer need the normal query. True?

No. A subscription only tells you what happens from now on. The query gives you what already exists. Load the list first, then keep it up to date with events.

**Q.** The connection was gone for ten seconds and came back. Now everything is up to date. True?

No. The events of those ten seconds are lost, because this kind of channel does not store anything. After a reconnection, load the list again.

**Q.** The client receives an event for a defect that is already in the list. Is that a bug?

It is normal, so be prepared. The user who reported the defect gets the answer to the mutation and also the event. Look up the id in the list. If it is there, replace it. If not, add it.

## Testing real time
Do not test with a fixed waiting time. A test that waits two seconds is slow on a good day, and fails on a bad one. Wait for the message itself, with a limit of a few seconds.

Open two browser windows for a manual check. Report a defect in the first, and watch the second. Then switch off the network in one window, make a change in the other, and switch it on again. That last test is the one most people forget.

## Where does the change go?
**Q.** Colleagues must also see it live when a defect is solved. What do you add?

Publish an event in the method that solves it. You can create a second subscription, or make one event with a type, such as created or solved. In the store, handle the new type by replacing the defect with the same id. Test it with two windows.

**Q.** Employees of company A can see events of company B by filling in another id. How do you fix that?

Do not trust the argument. Take the company from the user, who was recognised when the connection was opened. If somebody may follow several companies, check whether the requested one is among them. Do this before the stream starts.

**Q.** The robots send their position every second, and the screen starts to stutter. What do you do?

Send less, or draw less. The server can combine positions and publish once every few seconds. The client can store the latest position and update the screen at a fixed pace. Also ask the client whether anyone needs a new position every second.

```quiz
? Why load a query as well as a subscription?
+ A subscription only reports what happens from now on
- A subscription cannot return objects
- A query is needed to open the WebSocket
! The query gives the starting point, the events keep it current.
? The API runs in three copies. What goes wrong with an in-memory channel?
+ Listeners on another copy miss the event
- Every event arrives three times
- The WebSocket is no longer encrypted
! Each process has its own memory. A shared channel such as Redis connects them.
? What do you do after a lost connection comes back?
+ Load the current data again
- Nothing, missed events are sent again
- Ask the user to log in
! A simple publish and subscribe channel does not keep old messages.
? What does the `filter` of a subscription decide?
+ Which events are relevant for this listener
- Whether the user is logged in
- In which order events arrive
! Relevance is not permission. Access needs its own check.
```
