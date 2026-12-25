# Policies, OAuth and common attacks
% OAuth, policies, CSRF and XSS explained
> You know who the user is. Now you decide what they may do, let them log in through another service, and close the doors that attackers try first.

## Policies
A role is a label, such as administrator. A policy is a rule with a name. The rule can look at roles, at claims or at anything else.

```csharp
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("ManageBikes", policy => policy.RequireRole("Admin", "Mechanic"))
    .AddPolicy("Adult", policy => policy.RequireAssertion(context =>
        int.TryParse(context.User.FindFirst("age")?.Value, out var age) && age >= 18));

app.MapDelete("/api/bikes/{id:int}", DeleteBike).RequireAuthorization("ManageBikes");
```

The endpoint asks for "manage bikes". Who that is, is decided in one place. If a new role is added tomorrow, you change one line, and not twenty endpoints.

Some rules need the object itself. May this customer see this ride? You only know that when you have loaded the ride. Then you compare the owner of the ride with the id in the token. That is called resource based authorization.

## OAuth and OpenID Connect
Suppose people may log in with an account they already have. You do not want to see their password. OAuth 2 arranges that an app gets permission to do something. OpenID Connect adds who the user is.

1. Your app sends the browser to the login service, with a list of what it wants to know.
2. The user logs in there, and agrees.
3. The browser returns to your app with a short code.
4. Your app exchanges the code for tokens.
5. Your API checks the token with each request.

There are two tokens, and they are often confused. The ID token is for the app, and tells who logged in. The access token is for the API, and gives access. Never send an ID token to an API as a key.

For a program without a user, such as a nightly job, there is another way: client credentials. The program logs in with its own id and secret.

## If you see this, it is
**`scope=openid profile`{scope, open I D profile}?** That is OpenID Connect. The app asks for the identity and the basic details.

**`grant_type=client_credentials`{grant type, client credentials}?** Then a program logs in on its own behalf, without a user.

**`state` in the login address?** That is a random value that has to come back unchanged. It proves that this answer belongs to a login that you started.

**`ValidateAudience = true`{validate audience, true}?** Then the API only accepts tokens that were made for this API.

**`WithOrigins("https://app.example.com")`{with origins, and an address}?** That is a CORS rule. Pages from that address may read the answers of your API in a browser.

**`SameSite`, `HttpOnly` and `Secure` on a cookie?** Secure: only over HTTPS. HTTP only: JavaScript cannot read it. Same site: other websites do not send it along.

## CORS is not a lock
A browser does not let a page read answers from another origin, unless that server allows it. CORS is how the server gives that permission.

It protects your users, and not your API. A script on a server, or a tool such as curl, ignores CORS completely. So an open CORS rule is careless, but a strict one never replaces a login.

## Attacks you should recognise
Broken access control is number one on the OWASP list. Somebody changes ride 41 into ride 42 in the address and sees the ride of a stranger. The cure: check the owner with every request.

Injection happens when input becomes part of a command. The cure: parameters.

Cross-site scripting, or XSS, happens when input ends up in a page as code. The cure: escape on output, and do not put raw HTML from users in the page. A content security policy limits the damage.

Cross-site request forgery, or CSRF, lets a strange site send a request with the cookie of your user. The cure: same site cookies and an anti-forgery token. If you send the token in a header instead of a cookie, this attack does not work, because the browser does not add that header by itself.

## Is this true?
**Q.** We use random ids that nobody can guess, so we do not have to check the owner. True?

No. An address ends up in a log, a screenshot or a shared link. A random id makes guessing harder, but it is not permission.

**Q.** The token is in local storage, and the site uses HTTPS. Is it safe there?

HTTPS protects it on the way. But every script on your page can read local storage. One leaked package, and the token is gone. A cookie that is HTTP only cannot be read by scripts, although you then have to think about CSRF. Every choice has its own weak side.

**Q.** The API gives a detailed error with the SQL and the file name. That is useful for developers. Good idea?

In development, yes. In production you are helping an attacker. Give the client a short message and a number. Write the details in the log with the same number, so that you can find them.

## Where does the change go?
**Q.** Mechanics may repair bikes in their own city only. How do you build that?

A policy for the role comes first. Then load the bike, and compare its city with the city of the mechanic. Put that check in one authorization handler or service method, so that every endpoint uses the same rule. Test with a mechanic from the wrong city.

**Q.** The front end moves to a new address, and suddenly nothing works. The API log shows normal answers. What is wrong?

The new address is not in the list of allowed origins. The API answers, but the browser refuses to give the answer to the page. Add the exact origin, with the scheme and without a slash at the end. Do not open it to everyone as a quick fix.

**Q.** The client wants to know who deleted a bike. What do you add?

An audit log. Store who did it, what, when and to which bike, in the same transaction as the deletion. Take the user from the token and not from the request. Do not write passwords or tokens in it. And decide how long you keep it, because these are personal data.

## If the teacher asks
**Q.** What is the difference between a role and a policy?

A role is a label on a user, such as mechanic. A policy is a rule with a name, and it can look at roles, claims or anything else. The endpoint asks for the policy, so I can change the rule in one place.

**Q.** What is CORS?

A rule for browsers. By default, a page may not read answers from another origin. With CORS, my server says which pages may. It protects the users of the browser. It is not a lock on my API, because other programs ignore it.

**Q.** What is the difference between XSS and CSRF?

With XSS, strange code runs in my own page, because input was shown without escaping. With CSRF, another site abuses the cookie of my user to send a request. Against the first I escape output. Against the second I use same site cookies and an anti-forgery token.

**Q.** What does OAuth do?

It lets a user give an app permission, without giving that app a password. The user logs in at a service that they trust, and the app gets a token. OpenID Connect adds to that who the user is.

```quiz
? What is the difference between an ID token and an access token?
+ The ID token tells the app who logged in, the access token gives access to an API
- The ID token is encrypted, the access token is not
- They are two names for the same token
! An API must refuse a token that was not made for it. The audience tells for whom it is.
? Somebody changes the id in the address and sees another customer's ride. What is missing?
+ A check on the owner of the ride
- A CORS rule
- A longer id
! This is broken access control. Being logged in is not enough.
? Does a strict CORS rule stop a script that runs on a server?
+ No, only browsers follow CORS
- Yes, for every program
- Only if it uses HTTPS
! CORS lets a browser decide which page may read an answer. Your API still needs authentication.
? Which login fits a nightly job without a user?
+ Client credentials
- Authorization code with PKCE
- An ID token of the administrator
! The program is its own identity, with only the permissions it needs.
```
