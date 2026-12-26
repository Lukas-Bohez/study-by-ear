# The difference between two things
% Full stack interview questions: 16 differences explained
> What is the difference between this and that? With that question a teacher hears at once whether you understand it. Here are sixteen pairs, from the screen down to the server.

## How to answer
First say what the two have in common. Then name the one thing in which they differ. Finish with an example from your own project. Say your answer out loud before you listen to mine.

## On the screen
**Q.** What is the difference between a ref and a computed value in Vue?

Both are reactive, so the screen follows them. A ref holds a value that you set yourself. A computed value is worked out from other values, and you do not set it. The list of robots is a ref. The number of defective robots is computed.

**Q.** What is the difference between computed and watch?

Both react when something changes. Computed gives you a new value. Watch does something, such as fetching data or saving a choice. If you only need a value, take computed.

**Q.** What is the difference between props and events?

Both connect a parent with a child. Props go down: the parent gives data to the child. Events go up: the child reports that something happened. So the child never changes the data of the parent by itself.

**Q.** What is the difference between data in a component and data in a store?

Data in a component belongs to that one place, and disappears together with it. A store is shared by several pages and stays. An open menu belongs in the component. The user who is logged in belongs in the store.

## Between client and server
**Q.** What is the difference between REST and GraphQL?

Both let a client talk to a server. With REST there are many addresses, and the server decides what comes back. With GraphQL there is usually one address, and the client writes down exactly which fields it wants.

**Q.** What is the difference between a query and a mutation?

Both are requests to a GraphQL server. A query only reads, so you may repeat it safely. A mutation changes something. Reading the list of robots is a query, and reporting a defect is a mutation.

**Q.** What is the difference between polling and a subscription?

Both keep the screen up to date. With polling the client asks again and again: is there anything new? With a subscription the line stays open, and the server speaks as soon as something happens. Polling is simpler, and a subscription is faster.

## In the server
**Q.** What is the difference between a resolver and a service?

The resolver is the counter, and the service is the kitchen. The resolver receives the question and passes it on. The service knows the rules and does the work. That way you can test the rules without GraphQL.

**Q.** What is the difference between an entity and an input type?

An entity describes what you store. An input type describes what a client may send. An entity has fields that nobody may fill in from outside, such as the id or the owner. That is why you keep them apart, even when they look alike.

**Q.** In MongoDB, what is the difference between embedding and referring?

When you embed, the data sits inside the document, and you read it in one go. When you refer, you only store an id, and you fetch the rest separately. Embed what belongs to one parent and stays small. Refer to what is shared or keeps growing.

**Q.** What is the difference between authentication and authorisation?

Authentication asks who you are. Authorisation asks what you may do. First you show your passport at the entrance, and only then somebody checks whether your ticket gives access to this room.

**Q.** What is the difference between hiding a button and protecting an action?

Hiding a button is a service to the user, so that nobody sees what they cannot use. It protects nothing, because anybody can send the request without your page. Only the check on the server is a lock.

## Shipping it
**Q.** What is the difference between the manifest and the service worker?

Both belong to a web app that you can install. The manifest is a card with the name, the icon and the colours. The service worker is a program that sits between the app and the network, and it can answer without a connection.

**Q.** What is the difference between an image and a container?

An image is the recipe with all the ingredients packed in, and it does not change. A container is a dish made from it: a running copy. From one image you can start ten containers.

**Q.** What is the difference between an integration test and an end-to-end test?

Both check whether parts work together. An integration test takes a few parts, such as the API with a real database. An end-to-end test clicks through the whole app like a user. It proves the most, but it is slow, so you write only a few.

**Q.** What is the difference between continuous integration and continuous deployment?

Both run by themselves after a change. Continuous integration builds and tests the code, so that you hear quickly when something breaks. Continuous deployment goes on, and puts the tested version live.

```quiz
? You need the number of open defects, and the list already exists. What do you use?
+ A computed value
- A second ref that you update yourself
- A watch that counts
! It follows from the list, so let Vue work it out.
? A button is hidden for guests. Is the action safe?
+ Only if the server checks it too
- Yes, nobody can click it
- Yes, if the address is secret
! Anybody can send the request without your page.
? A robot gets a new position every second, for years. Embed or refer?
+ Refer, because it keeps growing
- Embed, because it belongs to one robot
- It makes no difference
! A document that grows without end becomes slow and reaches a limit.
```
