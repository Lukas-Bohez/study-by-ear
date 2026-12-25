# Passwords, keys and input
% API security: hashing passwords, API keys and validation
> Everything that comes from outside can be wrong, or hostile. You learn how to store passwords, check keys, and put your defences in the right order.

## Storing passwords
You do not store a password. You store a hash: the result of a calculation that cannot be reversed. When someone logs in, you calculate again and compare.

A normal hash is made to be fast, and that is exactly wrong here. A thief with your database can then try billions of passwords per second. A password hash such as BCrypt or Argon2 is slow on purpose. You notice nothing of it with one login. The thief notices it with every attempt.

```csharp
var hash = BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);
var ok = BCrypt.Net.BCrypt.Verify(attempt, hash);
```

The first line makes the hash, and the second checks an attempt. The number twelve is the work factor. One higher makes it twice as slow.

Each password also gets its own random salt. Two people with the same password then have different hashes, and prepared tables are useless. The salt is stored inside the hash itself, so you do not have to keep it separately.

## The order of the pipeline
```csharp
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseCors("web");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
```

A request walks through this list from top to bottom, and the answer walks back up. The exception handler comes first, because it must catch the errors of everything below it. Authentication finds out who you are. Only after that can authorization decide what you may do. Swap those two, and nobody is ever recognised.

## Your own middleware
```csharp
public class ApiKeyMiddleware(RequestDelegate next, IOptions<ApiKeyOptions> options)
{
    private readonly byte[] expected = SHA256.HashData(Encoding.UTF8.GetBytes(options.Value.Key));

    public async Task InvokeAsync(HttpContext context)
    {
        var given = SHA256.HashData(Encoding.UTF8.GetBytes(context.Request.Headers["X-Api-Key"].ToString()));
        if (!CryptographicOperations.FixedTimeEquals(given, expected))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return;
        }
        await next(context);
    }
}
```

This piece checks a key for machines, such as the lock on a bike. If the key is wrong, it sets the status and returns. The request stops there. If the key is right, next passes the request on.

The comparison takes the same time for every key. An ordinary comparison stops at the first difference. By measuring very precisely, somebody could then guess the key piece by piece.

## If you see this, it is
**A text that starts with `$2a$`{dollar 2 A} or `$2b$`{dollar 2 B}?** That is a BCrypt hash. The work factor and the salt are in it.

**`await next(context)`?** That passes the request to the following step. The code after it runs on the way back.

**A class that inherits from `AbstractValidator`?** Those are rules from FluentValidation. They describe what a valid request looks like.

**`dotnet user-secrets`?** That keeps secrets on your computer, outside the project folder. It is meant for development, not for production.

**`Connection__Default` with two underscores?** That is an environment variable for a nested setting. The two underscores stand for one level deeper.

## Checking input
Validate at the border, before your service starts. Check the presence, the length, the range and the format. Say which values you accept, and refuse the rest. A list of forbidden characters always misses one.

Validation and escaping are two different things. Validation refuses wrong data on the way in. Escaping makes data harmless on the way out, in HTML or in SQL. You need both.

## Is this true?
**Q.** A middleware sets status 401, but forgets the return. What happens?

The code continues to next, and the endpoint is still executed. A post then really changes data, while the client sees an error. Stopping after a refusal is part of the protection.

**Q.** Two users have the same password, but there are different hashes in the database. Is something wrong?

No, that is how it should be. The random salt makes each hash unique. So you cannot compare hashes with each other. You always use verify, with the attempt and the stored hash.

**Q.** Our key is in the settings file and the repository is private, so it is safe. True?

No. Everyone with access can read it, now and later, on every laptop with a copy. And if the repository ever becomes public, the whole history does too. Keep secrets outside Git, and replace a key that has been in it.

**Q.** We encrypt passwords, so that we can send them to people who forget them. Good service?

No. If you can read them, a thief with your key can too. Send a link instead, which works once and expires soon, and let people choose a new password.

## Where does the change go?
**Q.** A password must have at least twelve characters. Where do you change that?

In the validator for registering and in the one for changing a password. Not in the login, because otherwise people with an older password can no longer get in. Update the hint in the form. Allow long sentences, and check new passwords against a list of leaked ones.

**Q.** The work factor must go from ten to twelve. What happens to the existing hashes?

They keep working, because each hash contains its own work factor. You cannot recalculate them, because you do not have the passwords. At the next successful login you do have it for a moment. Then make a new hash and store it.

**Q.** The locks on the bikes and the web app use the same API. Only the locks have a key. How do you set that up?

Do not put the check on everything. Make a group of endpoints for devices and put the key check there. The endpoints for people use tokens. Give each lock its own key, so that you can block one stolen lock without stopping the others.

## If the teacher asks
**Q.** How do you store a password?

I never store the password itself, but a hash from a slow algorithm that is made for it, such as BCrypt or Argon2. When somebody logs in, I let the library compare the attempt with that hash.

**Q.** What is a salt?

A random piece that is added to every password before hashing. Two people with the same password then get different hashes. A thief cannot use a list made beforehand, and has to attack each password separately.

**Q.** Where do you keep secrets such as a connection string?

Never in the code or in Git. During development I use user secrets, and on the server environment variables or a vault. If a secret has ever been in Git, I replace it, because the history remembers it.

```quiz
? Why is SHA-256 alone a poor choice for passwords?
+ It is so fast that an attacker can try huge numbers
- It can be reversed
- The result is too long
! A password hash must be slow on purpose, and use a salt per password.
? What goes wrong if authorization runs before authentication?
+ Nobody has been recognised yet, so logged in users are refused
- Everybody gets access
- The app does not compile
! First find out who somebody is, and then what they may do.
? Middleware refuses a request. Which step must not be missing?
+ Returning without calling next
- Writing to the database
- Calling next twice
! Otherwise the endpoint still runs, and the change takes place.
? How do you raise the work factor for existing users?
+ Hash again at their next successful login
- Recalculate all hashes at night
- Ask everyone for their old hash
! Only at login do you have the password for a moment.
```
