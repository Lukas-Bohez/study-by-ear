# GraphQL with NestJS
% GraphQL with NestJS: resolvers, queries and mutations
> With GraphQL the client describes the answer it wants. In this lesson you read a schema, write a resolver, and learn which class does what.

## One address, exact questions
A REST API has many addresses, and each one returns a fixed answer. GraphQL has one address, and the client writes down which fields it needs.

```graphql
query RobotDetail($id: ID!) {
  robot(id: $id) {
    name
    status
    company { name }
  }
}
```

This query asks for one robot. It wants the name, the status, and from the company only the name. The answer has the same shape as the question. The variable has a dollar sign. The exclamation mark after the type means that it is required.

There are three kinds of operation. A query reads, a mutation changes something, and a subscription keeps listening.

## Code first
In NestJS you can write the schema by hand, or let Nest derive it from your classes. The second way is called code first. The decorators describe the schema.

```ts
@ObjectType()
export class Robot {
  @Field(() => ID)
  id: string

  @Field()
  name: string

  @Field({ nullable: true })
  battery?: number
}

@InputType()
export class CreateRobotInput {
  @Field()
  @IsString()
  @Length(2, 60)
  name: string
}
```

The object type is what goes out. The input type is what comes in. Notice that the input has two kinds of decorators. Field describes the schema. Is string and length come from class validator, and they check the content.

```ts
@Resolver(() => Robot)
export class RobotsResolver {
  constructor(private readonly robots: RobotsService) {}

  @Query(() => [Robot], { name: 'robots' })
  findAll() {
    return this.robots.findAll()
  }

  @Mutation(() => Robot)
  @UseGuards(AuthGuard, PermissionsGuard)
  @RequirePermissions('robots:create')
  createRobot(@Args('input') input: CreateRobotInput) {
    return this.robots.create(input)
  }
}
```

The resolver has a query and a mutation. Both are one line long, because the work happens in the service. The mutation is protected: first the guard that checks who you are, and then the guard that checks what you may do.

## If you see this, it is
**A function with an arrow, as in `() => Robot`?** That is needed because TypeScript types disappear when the code is compiled. The arrow gives Nest the class at runtime.

**`nullable: true`{nullable, true}?** Then the field may be empty in the answer. Without it, a missing value causes an error.

**`@ResolveField()`?** That is a field with its own function, such as the company of a robot. It only runs when the client asks for that field.

**`@Parent()`?** That is the object the field belongs to. From the robot you take the company id, and then you fetch the company.

**`ValidationPipe`?** That is the check that runs the validation rules. Without this pipe, the decorators of class validator do nothing at all.

**`whitelist: true`{whitelist, true}?** Then the pipe removes properties that have no validation rule.

**A fragment, with three dots?** That is a reusable set of fields. Change the fragment, and every query that uses it follows.

## Errors
A GraphQL response often has status 200, even when something failed. The failure is in a list called errors, next to the data. So a client has to look inside the answer, and not only at the status code.

Give errors a code that a program can recognise, such as "not found" or "bad user input". The front end translates that code into a sentence for the user. Never send a stack trace to the client.

## Is this true?
**Q.** The schema says that name is a string, so I do not need validation. True?

Partly. The schema refuses a number. But an empty string is also a string, and so is a text of ten thousand characters. The schema checks the type, and the validator checks the content.

**Q.** Anyone who can reach the API can see the schema, so it is unsafe. True?

Hiding a schema is not protection. Security comes from guards on every sensitive field and mutation. You can switch introspection off in production to reveal less, but the API must be safe even if everyone knows the schema.

**Q.** The client asks for too little, so the server saves work. Always?

Only if the server is built for it. If your service always loads the robot together with its company, nothing is saved. With a resolve field, the company is only fetched when somebody asks for it.

## Where does the change go?
**Q.** A robot name must have at least three characters. Where do you change that?

In the input type, in the length rule. If there is also an input for updating, change it there as well. Then adjust the hint and the check in the form. Test with two and with three characters, also with spaces around them.

**Q.** Add a query that returns all robots of one company. What do you write?

In the service, a method that searches on company id. In the resolver, a query with an argument for that id, and the right guards. Then ask yourself whether this user may see that company at all. In the front end, write the operation, call it from the store and show the result.

**Q.** The client must be able to change only the name of a robot. What does the input look like?

An update input where the fields are optional. Nest can derive it with `PartialType`, which keeps the validation rules. The service changes only what was sent. Be careful with null: that can mean "make it empty", while undefined means "leave it alone".

```quiz
? What does the exclamation mark in `$id: ID!` mean?
+ The value is required
- The value is unique
- The value is secret
! Without a value for this variable, the server refuses the query.
? Which decorator checks that a name has a minimum length?
+ `@Length()` from class-validator
- `@Field()`
- `@ObjectType()`
! `@Field()` describes the schema. The content is checked by the validator, through the pipe.
? When does a resolve field for `company` run?
+ Only if the client asks for the company
- With every query for a robot
- Once when the server starts
! That is how GraphQL avoids work for data nobody needs.
? A response has status 200. Did the mutation succeed?
+ Not necessarily, look at the errors in the response
- Yes, 200 always means success
- No, a mutation returns 201
! GraphQL reports failures in the body, next to the data.
```
