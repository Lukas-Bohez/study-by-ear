# A change through every layer
% Full stack exam practice: one change through every layer
> Someone asks for a small extra field. You now know all the layers, so it is time to walk through them in the right order, and to prove that the result works.

## The request
The client says: "When we replace a robot, we want to record why." A small sentence. Before you type anything, ask three questions. Is a reason required? Is it a free text or a choice from a list? Who may see it?

The client answers: it is required, it is a choice of four reasons plus an optional remark, and everyone who can see the robot can see the reason. Now you can start.

## Step by step
1. The enum. Create the four reasons in one place in the API: broken, stolen, upgrade and other. Register it for GraphQL, so that the client gets the same list.
2. The entity. Add the reason and the remark to the replacement. Older replacements have no reason, so the code must accept that it is missing.
3. The input. Add both fields to the input type. The reason must be one of the enum. The remark is optional and has a maximum length.
4. The service. It receives the reason and saves it. If the reason is "other", the remark is required. That is a rule between two fields, so it belongs here.
5. The output. Add the reason to the object type, and make it nullable because of the old data.
6. The operation. In the front end, add the variables to the mutation, and ask for the reason in the query.
7. The store. Pass the values along, and put the result in the list.
8. The form. A select with four options and a text field. Show the message for a missing remark at the field.
9. The texts. Translate the four labels in every language that the app has.
10. The tests. Every reason is accepted, an unknown one is refused, and "other" without a remark is refused.

After step five you can already try the change in a GraphQL client, without any screen. If it works there, a later problem must be in the front end. That is why you work from the inside out.

## Finding a fault
When something does not work, do not guess. Cut the route in half. Open the network panel and look at the request. Did it leave, and does it contain the reason?

If the reason is missing from the request, the problem is in the form, the store or the operation. If it is there, look at the response. An error about the type points to the input. A forbidden points to a guard. If the answer is right, but the screen does not change, the problem is in the store or the component.

## If you see this message, look here
**"Cannot query field on type"?** The field does not exist in the schema, or it has another name. Look at the object type and at the generated schema.

**"Cannot return null for non-nullable field"?** The API promised a value and does not have one. Often it is old data. Make the field nullable, or fill in the old documents.

**"Nest can't resolve dependencies"?** A class asks for a provider that is not available in its module. Import the module that exports it, or add the provider.

**"Variable of required type was not provided"?** The front end did not send a value for a required variable. Look at the name, because one letter is enough.

**The field is undefined on the screen, without any error?** You did not ask for it in the query. GraphQL only sends what you request.

## Is this true?
**Q.** The new field works for new replacements, so the change is finished. True?

Not yet. Open an old replacement as well. That is where a missing reason shows up. Then try the change as a user with fewer permissions, on a phone and in another language.

**Q.** It is faster to start with the form, because the client can then see something. True?

A picture of the form can help you to agree on the details, so a sketch is fine. For the code, a form without an API gives you invented data, and you will have to do part of the work again.

**Q.** I can put the four reasons as plain texts in the front end and in the API. Is that a problem?

They will grow apart. One day someone adds a fifth reason in one place. Let the API own the list. The front end only owns the translations, and a test can check that every reason has a label.

## Where does the change go?
**Q.** A week later, the client wants a fifth reason: rented out. What do you change now?

Only the enum in the API and the labels in each language. If you need to change more, the list was stored in more than one place. That is a good moment to repair it.

**Q.** The client wants to see how often each reason occurs. Where do you calculate that?

In the database, by grouping on the reason and counting. Give it a query of its own that returns a reason and a number. Do not send all replacements to the browser to count them there. Count the old ones without a reason separately, and name them "unknown".

**Q.** How do you explain this change to someone in one minute?

Say what the user can do now, then the route: the form sends a mutation, the guard checks the permission, the input checks the shape, the service checks the rule about "other", and the entity stores it. Then show the proof: one that succeeds, one that is refused, and an old one that still opens. A short route and real proof are more convincing than a long list of files.

```quiz
? "Other requires a remark" is a rule about two fields. Where does it belong?
+ In the service
- In the enum
- In the translation files
! The input checks each field. The service knows the rule that connects them.
? Why is the new field nullable in the output?
+ Older documents do not have a reason
- Enums are always nullable
- The form can be closed
! A required field without a value would make the whole object fail for old data.
? The request contains the reason, the response is correct, but the screen stays the same. Where do you look?
+ In the store and the component
- In the guard
- In the entity
! Everything up to the response works, so the fault is after it.
? Which check do people forget most often after adding a field?
+ Opening data from before the change
- Compiling the code
- Naming the branch
! New data always has the field. Old data shows whether you handled its absence.
```
