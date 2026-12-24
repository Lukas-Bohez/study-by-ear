# Login, tokens and permissions
% JWT login, tokens and permissions explained
> Two questions come back in every secure app: who are you, and what may you do? Keep them apart, and most of the confusion disappears.

## Two different questions
Authentication answers who you are. You prove it with a password, a passkey or an account at another service. Authorization answers what you may do. It happens afterwards, for each action.

The status codes follow the same line. 401 means: I do not know who you are, log in first. 403 means: I know who you are, and you may not do this.

## The token
After login, the browser gets a token. In many apps that is a JSON Web Token, or JWT. It has three parts: a header, a payload and a signature. The payload holds claims, such as the id of the user and the moment the token expires.

The payload is only encoded, not encrypted. Anyone who has the token can read it. The signature does something else. It proves that nobody changed the content. So never put a secret in a token, and always verify the signature on the server.

The client sends the token with each request, in the authorization header, after the word "Bearer". Keep an access token short lived, for example fifteen minutes. A refresh token lasts longer and can be used to get a new one.

## The guard
```ts
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const needed = this.reflector.getAllAndOverride<string[]>('permissions', [
      context.getHandler(),
      context.getClass(),
    ]) ?? []
    const { user } = GqlExecutionContext.create(context).getContext().req
    return needed.every((permission) => user?.permissions.includes(permission))
  }
}
```

This guard reads which permissions the mutation asks for. It looks at the method first, and then at the class. Then it takes the user from the request, who was put there by the guard before it. If the user has every permission that is needed, the request continues. Otherwise Nest answers with forbidden.

Notice one thing. If a mutation asks for no permission at all, this guard lets everybody through. That is a choice you should make on purpose. A stricter guard refuses everything that has no rule.

## If you see this, it is
**`@UseGuards(AuthGuard)`?** That runs a check before the resolver. If the check fails, the resolver never starts.

**A permission like `defects:create`{defects, create}?** That names an area and an action. A role is a list of such permissions. Code should ask for the permission, not for the role.

**`exp` in a token?** That is the moment the token expires, in seconds since 1970.

**`iss`{I S S} and `aud`{A U D}?** The issuer says who made the token. The audience says for which application it is meant. Check both, or a token for another app might work for yours.

**A `code_challenge` in a login address?** That is PKCE. It protects a login in a browser or a mobile app.

## PKCE in plain words
An app in the browser cannot keep a secret, because everybody can read its code. PKCE solves that with a secret that is made fresh for each login.

The app invents a random text, the verifier. It sends only the hash of that text to the login server, the challenge. The user logs in there, and the browser comes back with a short code. Then the app exchanges the code, and this time it also sends the original verifier. The server calculates the hash and compares. Someone who stole the code does not have the verifier, so the code is worthless.

## Is this true?
**Q.** The button is hidden for users without permission, so the action is safe. True?

No. Hiding is friendly, not safe. Anyone can send the mutation without the button. The guard in the API decides.

**Q.** The user has the permission to edit robots. So they may edit every robot. True?

Not necessarily. A permission says something about the kind of action. You often need a second check: is this robot from your own company? That check belongs in the service, where the robot is known. Forgetting it is one of the most common security problems in web apps.

**Q.** Somebody logs out, so their token stops working at once. True?

Not by itself. A signed token stays valid until it expires, because the server does not look it up. That is why access tokens are short lived. If you need to stop someone immediately, keep a list of blocked sessions or check the user in the database.

## Where does the change go?
**Q.** Add a role "auditor" that can see everything and change nothing. What do you do?

Create the role with only the reading permissions. If your code asks for permissions, you do not touch any guard. If you find a check on the role name somewhere, replace it with a permission. Then test one query that must succeed and one mutation that must fail.

**Q.** A mutation has no guard, and you discover it by accident. How do you prevent the next one?

Protect everything by default, with a global guard. Mark the few public operations with their own decorator. Then a forgotten decorator means that something is closed instead of open. Add a test that goes through all mutations.

**Q.** The API says 401 after an hour of work. The user loses a half filled form. What do you improve?

Refresh the token in the background shortly before it expires, or once after a 401, and then repeat the request. If that fails, ask the user to log in without leaving the page, and keep the form. Never repeat a request endlessly.

```quiz
? A logged in user tries something they are not allowed to do. Which status fits?
+ 403
- 401
- 404
! The server knows who it is. The answer is about permission, not identity.
? Can someone who intercepts a JWT read its payload?
+ Yes, it is encoded but not encrypted
- No, the signature hides it
- Only with the secret key
! The signature protects against changes, not against reading.
? What makes a stolen authorization code useless with PKCE?
+ The thief does not have the original verifier
- The code is encrypted
- The code contains the password
! The server compares the hash of the verifier with the challenge it received earlier.
? A user may edit robots, but only of their own company. Where do you check the company?
+ In the service, when the robot is known
- In the token
- In the component
! A guard sees the action. Only after loading the robot do you know whose it is.
```
