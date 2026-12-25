# Data from outside
% Validate API data in TypeScript: types vanish at runtime
> Your types are promises about your own code. A server, a form or a file never signed that promise. In this lesson you put a guard at the door.

## The lie
```ts
type User = { id: number; name: string }

const response = await fetch('/api/user/7')
const user = (await response.json()) as User
console.log(user.name.toUpperCase())
```

This looks safe. It is not. The word as does not check anything. It says to the checker: trust me. If the server renamed the field yesterday, name is undefined, and the program stops on the third line. Not at the door, where the mistake came in, but somewhere inside.

The types are gone when this runs. So something else has to look.

## A guard by hand
```ts
function isUser(data: unknown): data is User {
  return typeof data === 'object' && data !== null
    && 'id' in data && typeof data.id === 'number'
    && 'name' in data && typeof data.name === 'string'
}

const data: unknown = await response.json()
if (!isUser(data)) throw new Error('The server sent something else than a user')
console.log(data.name)
```

Look at what the function returns: data is User. It is an ordinary yes or no, and at the same time a message to the checker. If the answer is yes, treat it as a user from here on. This is real code, so it still exists when the program runs.

The danger is that you wrote the shape twice, once in the type and once in the function. If you forget one, they no longer agree, and the checker cannot see that.

## Write it once
A schema library solves this. You describe the shape once, as a value, and the type follows from it. Zod is a well-known one.

```ts
import { z } from 'zod'

const User = z.object({ id: z.number(), name: z.string().min(1) })
type User = z.infer<typeof User>

const user = User.parse(await response.json())
```

Parse looks at the real data. If it is right, you get a value with the right type. If it is wrong, you get an error that says which field, and why. You can also ask for more than a type can say: not empty, at least eighteen, a valid address.

## Where do you put guards?
At every door, and nowhere else. The answer of an interface. A form. The settings that come from the environment. Something from the storage of the browser, because an older version of your app may have written that.

Behind the door, you can trust your types. If you check again in every function, you did not trust the door.

## Is this true?
**Q.** With the word as, TypeScript turns the data into a user. True?

No. Nothing changes and nothing is checked. You only tell the checker to stop asking.

**Q.** Your own server sends the data, so a check is not needed. True?

It is still wise. The server and the page are put live at different moments, and a visitor may have an old page open.

```quiz
? What does "as User" check while the program runs?
+ Nothing
- Whether the name is filled in
- Whether the server is safe
! It is only a message to the type checker.
? What is the advantage of a schema?
+ The check and the type come from one description
- It makes the server faster
- You need no server any more
! They cannot drift apart.
? Where do you check data?
+ At the place where it comes in
- In every function
- Only when something went wrong
! Behind the door you can trust your types.
```
