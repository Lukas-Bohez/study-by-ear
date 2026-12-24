# One click, every layer
% What is full stack? Follow one click through every layer
> A user clicks "Report defect", and a second later the whole team sees it. This lesson follows that click through the entire application, so that every later lesson has its place.

## The example
All lessons in this course use one product: an app for a company that builds delivery robots. Staff see which robots are at which customer, report defects and replace broken machines. The source code is [open](https://github.com/Lukas-Bohez/robotverkoper-portfolio), so you can look things up.

The front end is a Vue app. The API is built with NestJS and speaks GraphQL. The data lives in MongoDB. In between are guards, services and a message channel. Those are many names, but each one has a single job.

## The way in
1. The user fills in a form and clicks. The Vue component checks whether there is a description, and calls an action in the store.
2. The store sends a GraphQL mutation with variables, and with the access token of the user.
3. The API receives the request. A guard checks the token: who is this? A second guard checks the permission: may this person report defects?
4. A validation pipe checks the shape of the data. Is the description a string, and is it not too long?
5. The resolver receives the clean data and passes it to the service. The service knows the rules. Does this robot exist, and does it have an open defect already?
6. The service saves the defect through a repository, and MongoDB writes the document.

## The way back
The service publishes an event: defect created. Then the resolver returns the new defect. GraphQL picks only the fields that the client asked for. The store puts the result in its list, and Vue updates the screen.

Meanwhile, the event travels to everyone who is subscribed. A colleague on another computer sees the defect appear without refreshing.

## Every layer has one question
It helps to give each layer a question. When something changes, you ask which question it belongs to.

- Component: what does the user see and do?
- Store: which data do several screens share?
- Operation: which data do I ask for?
- Guard: who are you, and may you do this?
- Input class: is this data well formed?
- Resolver: which service answers this field?
- Service: what are the rules of the business?
- Repository: how is it stored?

## If you see this, it is
**A file with a `template` and a `script setup`?** That is a Vue component. It belongs to the screen.

**A class with `@Resolver()`?** That is the entrance for GraphQL. It should be short: take the arguments, call a service, return the answer.

**A class with `@Injectable()`?** That is a provider. Nest creates it once and gives it to every class that asks for it in its constructor. Services are the best known example.

**A class with `@Entity()`?** That is the shape of a stored document. It belongs to the database.

**A class with `@InputType()`?** That is the shape of data coming in. It belongs to the contract with the client.

## Is this true?
**Q.** The form already checks that the description is filled in, so the API does not have to. True?

No. The form helps honest users. Anyone can send a request without your form. The API is the only place where a rule is really enforced. You check twice, for two different reasons: comfort in front, certainty behind.

**Q.** The entity and the input type have the same fields, so one class is enough. True?

They are the same today. The entity also holds things that a client must never decide, such as who created it and when. If you use one class for both, a client could fill in those fields too. Keep them apart.

**Q.** A resolver may ask the database directly. That saves a class. Good idea?

It works, but the rules then end up in the entrance. The same rule is soon needed in a scheduled job, or in a second mutation. In a service you write it once, and you can test it without GraphQL.

## Where does the change go?
**Q.** A defect must get a priority: low, normal or high. Name the places you touch.

Work from the inside out. Add an enum and a field to the entity, with a default for new documents. Decide what old documents get, with a migration if needed. Add the field to the input type with a validation rule. The service sets it. Then the front end: ask for the field in the query, add it to the form, show it in the list, and translate the labels. Finish with a test.

**Q.** Reporting a defect must be blocked for robots that have already been replaced. Where does that rule live?

In the service, because it is a rule of the business and not of the screen. The service looks up the robot, sees its state and throws a clear error. The front end may also hide the button, but only as a courtesy.

**Q.** The list must be sorted with the newest defect first. Front end or back end?

In the query to the database, if the list is long or divided into pages. The front end only knows the page it has loaded, so sorting there would give a wrong order. For a short list that is already complete, sorting in a computed value is fine.

```quiz
? In which layer does the rule "a replaced robot cannot get a new defect" belong?
+ The service
- The component
- The entity's field type
! It is a business rule. The service enforces it for every client and every entrance.
? What does a guard answer?
+ Who are you, and may you do this?
- Is the description long enough?
- Which fields does the client want?
! Shape is the job of validation, and choosing fields is the job of GraphQL.
? Why keep the input type apart from the entity?
+ The client must not be able to set fields such as the creator
- GraphQL cannot read classes with `@Entity()`
- MongoDB requires two classes
! The entity contains more than a client may decide.
? In which order do you add a new field?
+ From the database outwards to the screen
- From the screen inwards to the database
- The order makes no difference for testing
! Each step then builds on something that already works.
```
