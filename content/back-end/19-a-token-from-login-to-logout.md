# A token, from login to logout
% JWT explained: claims, signature, expiry and refresh tokens
> HTTP forgets you after every request. Still, a site knows who you are. The trick is a small signed card that you show every time.

## The wristband
At a festival you show your ticket and your identity card once. You get a wristband. After that, nobody asks for your papers. The guard at each stage only looks at the wristband: is it real, and is it for today?

That wristband is a token. The entrance is the login. The guard is your API.

## Three parts
A JSON Web Token, or JWT, is one long text with two dots in it. So it has three parts.

- The header says how it was signed.
- The payload holds the claims. Those are statements, such as: this is user 42, and this card is valid until ten o'clock.
- The signature proves that nobody changed the first two.

Everybody can read the payload. It is encoded, and not encrypted. But if you change one letter, the signature no longer fits. So you can trust it, but you may not hide anything in it.

## Making and checking

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => options.TokenValidationParameters = new()
    {
        ValidIssuer = "https://bikes.example.com",
        ValidAudience = "bikes-api",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!)),
        ClockSkew = TimeSpan.FromSeconds(30),
    });

app.MapGet("/api/me", (ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.NameIdentifier))
    .RequireAuthorization();
```

Here you tell the API what a real wristband looks like: who issued it, for whom it is meant, and with which key it was signed. The clock skew allows for clocks that differ by a few seconds.

From then on, the middleware does the work. It reads the token, checks it and fills in the user. In your endpoint you ask for the user, and you read the claims.

## Why two tokens?
The guard does not call the entrance for every visitor. That is what makes tokens so fast: no database is needed. But it also has a price. If somebody steals your wristband, it works until it expires.

So an access token lives shortly, for example fifteen minutes. To prevent you from logging in four times an hour, you also get a refresh token. It lives longer, and it can do only one thing: fetch a new access token.

The server does keep the refresh token in the database. So that is the place where you can stop somebody. Each time it is used, the server gives a new one and cancels the old one. If an old one turns up again, you know that it was stolen.

## Logging out
You cannot call back an access token. It is out there, and it is valid until it expires. Logging out therefore means: the browser throws away its tokens, and the server cancels the refresh token. After at most fifteen minutes it is really over.

## If you see this, it is
**`Authorization: Bearer`?** Bearer means carrier. Whoever carries this token gets in. So never write it in a log.

**`sub`{S U B} in a token?** That is the subject: the id of the user.

**A `ClaimsPrincipal`?** That is the user of this request, with all the claims from the token.

**A 401 right after logging in?** Compare the issuer, the audience and the key on both sides. Usually one of the three differs.

## Is this true?
**Q.** The role is in the token. An administrator loses that role, so the rights are gone at once. True?

No. The old token still says administrator until it expires. For sensitive actions, look in the database as well. And keep the access token short lived.

**Q.** Tokens are modern, so a session with a cookie is outdated. True?

No. For a website with one server, a session cookie is simple and safe, and you can end it at any moment. Tokens are useful when several services, or a mobile app, have to recognise the user.

## If the teacher asks
**Q.** What is a JWT?

A JSON Web Token is a signed card with statements about the user, called claims. The client sends it with every request. The API checks the signature, the expiry time, the issuer and the audience, and then knows who it is without a database.

**Q.** Is the content of a JWT secret?

No. It is only encoded, so anyone who has the token can read it. The signature protects against changing, and not against reading. So I never put a password or other secret in it.

**Q.** Why do you use a refresh token?

An access token cannot be called back, so it has to live shortly. With a refresh token the user still stays logged in. The server stores that one, so it can cancel it, for example when logging out or after a theft.

**Q.** What is the difference between authentication and authorization?

Authentication answers who you are, and authorization answers what you may do. First the one, and then the other. If the first fails, the answer is 401. If the second fails, it is 403.

```quiz
? What does the signature of a JWT prove?
+ That nobody changed the content
- That nobody can read the content
- That the user is online
! Reading is possible for everyone, changing is not.
? Why does an access token live shortly?
+ You cannot call it back once it has been given out
- It takes up a lot of memory
- Browsers delete it after an hour
! A thief then has only a few minutes.
? Somebody is logged in, but may not delete this bike. Which status?
+ 403
- 401
- 404
! We know who it is. The answer is still no.
```
