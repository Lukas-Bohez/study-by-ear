# MongoDB, entities and the N+1 problem
% MongoDB and the N+1 problem explained
> The database is the memory of your app. You learn how a document gets its shape, how an index makes a search fast, and how one innocent list can cause forty queries.

## Documents
MongoDB stores documents in collections. A document looks like JSON, and it can contain lists and nested objects. Each document has an `_id`. MongoDB creates an object id for it, unless you give one yourself.

The database does not force every document into the same shape. That is convenient, and also a trap. After a year, half of your documents may lack a field that your code expects. So the shape is guarded by your application.

```ts
@Entity('robots')
export class RobotEntity {
  @ObjectIdColumn()
  _id: ObjectId

  @Index({ unique: true })
  @Column()
  serial: string

  @Column()
  companyId: string

  @Column({ default: 'AVAILABLE' })
  status: RobotStatus
}
```

This entity describes a robot. The serial number has a unique index, so the database itself refuses a duplicate. The company is stored as an id.

## Embed or refer
You can put data inside a document, or point to another document. Ask one question: do you always need it together, and does it belong to this parent alone? The steps of one repair belong inside that repair. A company has a life of its own, and many robots point to it. So you refer to it.

Do not embed a list that keeps growing. A document has a maximum size of 16 megabytes, and it gets slow long before that.

## Searching fast
Without an index, the database reads every document to find the right ones. With an index, it looks up the value in a sorted structure, just like the index at the back of a book.

Put indexes on fields that you often filter or sort on. An index is not free. Every write also has to update the index. With a combined index the order counts. An index on company and then status helps a search on company, or on both. It does not help a search on status alone.

## If you see this, it is
**`$set`{dollar set}?** Then only the fields you name are changed. The rest of the document stays.

**`$in`{dollar in}?** That finds everything whose value is in a list.

**`$lt`{dollar L T} and `$gte`{dollar G T E}?** Those mean less than, and greater than or equal to.

**`$exists: false`{dollar exists, false}?** That finds documents that do not have the field at all. It is often used in a migration.

**An `up` and a `down` in one class?** That is a migration. Up makes the change, down reverses it. The database remembers which migrations have run.

**`upsert: true`{upsert, true}?** That updates the document if it exists, and creates it if it does not.

## The N+1 problem
Imagine a list of forty robots, with the name of the company behind each one. The first query fetches the robots. Then the resolve field for company runs once for each robot. That makes one query plus forty more. The code looks clean, and still the page is slow.

A data loader solves this. It waits a very short moment, collects all the ids that are asked for, and fetches them in one go.

```ts
new DataLoader<string, Company | null>(async (ids) => {
  const companies = await this.companies.findByIds([...ids])
  const byId = new Map(companies.map((c) => [c.id, c]))
  return ids.map((id) => byId.get(id) ?? null)
})
```

The last line matters most. The loader expects the answers in the same order as the questions, and with the same length. The database gives no such promise. So you build a map first, and then walk through the ids in the original order. For an id that was not found, you return null.

Create a new loader for every request. A loader remembers what it has fetched. If you share one between users, somebody may see old data, or data that is not theirs.

## Is this true?
**Q.** I check first whether the serial number exists, and only then save. So I do not need a unique index. True?

No. Two requests can check at the same moment, and both find nothing. Then both save. Only the index in the database closes that gap. Keep your own check if you like, for a friendly message.

**Q.** MongoDB has no fixed schema, so migrations are not needed. True?

No. Old documents do not get your new field by themselves. Either the code can handle the missing value, or a migration fills it in. Often you need both during the change.

**Q.** I wrote a loader that returns the companies as the database gives them. In the list, the names are swapped. Why?

Because the order is different from the order of the ids. The loader connects answers to questions by position. Sort the results by id with a map, and the names are right.

## Where does the change go?
**Q.** Every robot gets a purchase date. What do you do with the thousands that already exist?

Make the field optional first, and let the screen show "unknown" when it is empty. If the date can be found somewhere, write a migration that fills only the documents where the field is missing. Then running it twice does no harm. Only make the field required when every document has a value.

**Q.** The list of defects becomes slow after a year. Where do you look first?

Look at the query plan with `explain()`. If it says that the whole collection is scanned, an index is missing for your filter and sort order. Check whether you load everything at once, and add pages. Then count the queries for one page, to see whether you have an N plus one problem.

**Q.** The client wants to delete a company. What happens to its robots?

Decide that first, together with the client. You can refuse while there are robots, or move them to stock, or archive the company instead of deleting it. MongoDB will not warn you about documents that point to nothing. The rule belongs in the service.

```quiz
? A list of 40 robots shows each company name through a resolve field without a loader. How many queries?
+ Up to 41
- 2
- 1
! One for the list, and one for every robot. A loader brings that down to two.
? What must a DataLoader function return?
+ One result per id, in the order of the ids
- Only the results that were found
- The results sorted by name
! Answers are matched by position. A missing item becomes null.
? Why is a check in code not enough for unique serial numbers?
+ Two requests can check at the same time
- MongoDB ignores checks in code
- A check cannot see the field
! Only a unique index closes the gap between checking and saving.
? An index on `companyId, status` exists. Which search does not benefit from it?
+ Only on status
- Only on company
- On company and status
! A combined index works from the left, like a phone book sorted by last name and then first name.
```
