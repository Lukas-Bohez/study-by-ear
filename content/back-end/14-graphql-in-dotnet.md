# GraphQL in .NET
% GraphQL in .NET: queries, mutations and data loaders
> With GraphQL, clients choose their own fields. In .NET you build this with Hot Chocolate. You learn to read the code, keep it fast, and close the holes that such freedom creates.

## From class to schema
```csharp
builder.Services
    .AddGraphQLServer()
    .AddQueryType<Query>()
    .AddMutationType<Mutation>()
    .AddProjections()
    .AddFiltering()
    .AddSorting();

app.MapGraphQL();

public class Query
{
    [UsePaging]
    [UseProjection]
    [UseFiltering]
    [UseSorting]
    public IQueryable<Bike> GetBikes(BikeContext db) => db.Bikes;
}
```

The method is called "get bikes", and in the schema it becomes "bikes". It returns a question for the database that has not been asked yet. The attributes add to that question: a page, only the requested columns, a filter and an order. Only then does it go to the database.

The order of the attributes counts. Paging comes first, then projection, then filtering, then sorting. In another order the schema or the result is not right.

A query from a client then looks like this.

```graphql
query FreeBikes($station: Int!) {
  bikes(first: 20, where: { stationId: { eq: $station }, isFree: { eq: true } }) {
    nodes { id name }
    pageInfo { hasNextPage endCursor }
  }
}
```

The client asks for at most twenty free bikes at one station. From each bike it wants the id and the name. The page info tells whether there is more, and from which point to continue.

## Mutations
A mutation changes something. Give it one input object, and return the changed object. The client can then update its screen straight away.

Expected mistakes belong in the schema as well. "This bike is already in use" is not a crash, but a normal outcome. If you put it in the type of the answer, the client knows which outcomes it has to handle.

## If you see this, it is
**`[UseProjection]`{use projection}?** Then only the requested columns are fetched, instead of the whole row.

**`[Parent]`{parent}?** That is the object to which this field belongs. From the bike you get to its station.

**A `BatchDataLoader`?** That collects ids and fetches them in one query. It prevents one query per row.

**`[Authorize]`{authorize} on a field?** Then only that field is protected. The rest of the object stays available.

**`__schema` or `__type` in a query?** That is introspection. The client asks the API to describe itself. Tools use this for autocomplete.

**The same field twice, with a name and a colon in front?** That is an alias. You can ask for the first and the second station in one query.

**`@include(if: $details)`{include, if details}?** That is a directive. The field is only sent if the variable is true.

## Freedom has a price
A REST client can only ask what you built. A GraphQL client can combine things. A bike has a station, a station has bikes, and each bike has a station again. With ten levels of nesting, one small query can bring down your server.

So set limits. Limit the depth, the size of a page and the cost of a query. For your own app, you can go further and only accept queries that you registered beforehand.

Security works per field, and not per address. There is only one address, so a rule on the address protects nothing in particular.

## Is this true?
**Q.** GraphQL is faster than REST. True?

Not by itself. It can save requests, because one query brings everything. But an unhappy query is slower than a well made endpoint. And caching by address does not work, because all queries go to the same address. Choose GraphQL when many different clients need different fields.

**Q.** The answer has status 200, so I can use the data. True?

Not always. GraphQL can return part of the data together with a list of errors. A field that failed is null, and the error tells which one. Always look at both.

**Q.** I put the authorize attribute on the query for bikes. The maintenance costs are now also protected everywhere. True?

No. A station also has bikes, and through that road the costs are still visible. Put the rule on the field for the costs itself. Then it does not matter how the client got there.

## Where does the change go?
**Q.** A bike must show the number of rides. How do you do that without slowing down the list?

Add a field that is only calculated when a client asks for it. Use a data loader that counts the rides for all requested bikes at once, grouped by bike. Return zero for bikes without any rides, because they do not appear in the groups.

**Q.** The name of a field is wrong, but apps in the wild use it. What do you do?

Add the new field next to the old one, and mark the old one as deprecated, with a reason. Tools then warn developers. Remove it only when you see that nobody uses it any more. GraphQL usually has no version number, because the schema grows this way.

**Q.** The client wants a live list of free bikes. Which part do you add?

A subscription. The service publishes an event when a ride starts or ends. The client first loads the list with a query, then follows the changes. After a lost connection, it loads the list again.

## If the teacher asks
**Q.** What is GraphQL?

A query language for an API. There is one address, and the client says exactly which fields it wants. The schema describes what is possible, with types. That is useful when different clients need different data.

**Q.** What are a query, a mutation and a subscription?

A query reads, a mutation changes something, and a subscription keeps the line open, so the server can send news. In REST terms, they are a get, a post, and a live connection.

**Q.** What does a data loader solve?

The N plus one problem. If twenty bikes each ask for their station, the data loader first collects all the ids, and then fetches the stations in one query. It also remembers them during that request.

```quiz
? What does `[UseProjection]` prevent?
+ That unused columns are fetched from the database
- That a client asks for too many rows
- That a field is null
! Limiting the number of rows is the job of paging.
? Where do you protect a sensitive field in GraphQL?
+ On the field itself
- On the address `/graphql`
- In the client's query
! There can be several roads to the same field. The rule must be at the destination.
? Why limit the depth of a query?
+ Nested relations can make one small query very expensive
- GraphQL supports three levels
- Deep queries are not valid JSON
! A bike has a station, which has bikes, which have a station, and so on.
? How do you rename a field that others use?
+ Add the new one and mark the old one as deprecated
- Rename it and send an email
- Start a second server
! Both work side by side until the old one is no longer used.
```
