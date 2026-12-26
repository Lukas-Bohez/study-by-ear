# Een token, van inloggen tot uitloggen
% JWT uitgelegd: claims, handtekening en refresh tokens
> HTTP vergeet je na elk verzoek. Toch weet een site wie je bent. De truc is een klein ondertekend kaartje dat je telkens toont.

## Het polsbandje
Op een festival toon je één keer je ticket en je identiteitskaart. Je krijgt een polsbandje. Daarna vraagt niemand nog naar je papieren. De bewaker bij elk podium kijkt alleen naar het bandje: is het echt, en is het voor vandaag?

Dat polsbandje is een token. De ingang is de login. De bewaker is je API.

## Drie delen
Een JSON Web Token, of JWT, is één lange tekst met twee punten erin. Hij heeft dus drie delen.

- De header zegt hoe het ondertekend is.
- De payload bevat de claims. Dat zijn beweringen, zoals: dit is gebruiker 42, en dit kaartje is geldig tot tien uur.
- De handtekening bewijst dat niemand de eerste twee veranderd heeft.

Iedereen kan de payload lezen. Ze is gecodeerd, en niet versleuteld. Maar verander je één letter, dan klopt de handtekening niet meer. Je kunt ze dus vertrouwen, maar je mag er niets in verbergen.

## Maken en controleren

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

Hier vertel je de API hoe een echt polsbandje eruitziet: wie het uitgaf, voor wie het bedoeld is, en met welke sleutel het ondertekend is. De clock skew laat toe dat klokken enkele seconden verschillen.

Vanaf dan doet de middleware het werk. Ze leest het token, controleert het en vult de gebruiker in. In je endpoint vraag je de gebruiker op en lees je de claims.

## Waarom twee tokens?
De bewaker belt niet voor elke bezoeker naar de ingang. Dat maakt tokens zo snel: er is geen database nodig. Maar het heeft ook een prijs. Steelt iemand je polsbandje, dan werkt het tot het vervalt.

Daarom leeft een access token kort, bijvoorbeeld een kwartier. Om te vermijden dat je vier keer per uur moet inloggen, krijg je ook een refresh token. Dat leeft langer, en het kan maar één ding: een nieuw access token halen.

Het refresh token bewaart de server wel in de database. Daar kun je iemand dus tegenhouden. Bij elk gebruik geeft de server een nieuw, en trekt hij het oude in. Duikt een oud weer op, dan weet je dat het gestolen is.

## Uitloggen
Een access token kun je niet terugroepen. Het is buiten, en het geldt tot het vervalt. Uitloggen betekent dus: de browser gooit zijn tokens weg, en de server trekt het refresh token in. Na hoogstens een kwartier is het echt voorbij.

## Zie je dit, dan is het
**`Authorization: Bearer`?** Bearer betekent drager. Wie dit token draagt, mag binnen. Schrijf het dus nooit in een logboek.

**`sub`{es uu bee} in een token?** Dat is het subject: het id van de gebruiker.

**Een `ClaimsPrincipal`?** Dat is de gebruiker van dit verzoek, met alle claims uit het token.

**Een 401 vlak na het inloggen?** Vergelijk de issuer, de audience en de sleutel aan beide kanten. Meestal verschilt een van de drie.

## Klopt dit?
**Q.** De rol staat in het token. Een beheerder verliest die rol, dus de rechten zijn meteen weg. Klopt dat?

Nee. Het oude token zegt nog administrator tot het vervalt. Kijk bij gevoelige acties ook in de database. En laat het access token kort leven.

**Q.** Tokens zijn modern, dus een sessie met een cookie is verouderd. Klopt dat?

Nee. Voor een website met één server is een sessiecookie eenvoudig en veilig, en je kunt ze op elk moment beëindigen. Tokens zijn handig als meerdere services, of een mobiele app, de gebruiker moeten herkennen.

## Als de leerkracht het vraagt
**Q.** Wat is een JWT?

Een JSON Web Token is een ondertekend kaartje met beweringen over de gebruiker, claims genoemd. De client stuurt het met elk verzoek mee. De API controleert de handtekening, de vervaltijd, de issuer en de audience, en weet dan wie het is zonder database.

**Q.** Is de inhoud van een JWT geheim?

Nee. Ze is alleen gecodeerd, dus wie het token heeft, kan ze lezen. De handtekening beschermt tegen veranderen, en niet tegen lezen. Ik zet er dus nooit een wachtwoord of ander geheim in.

**Q.** Waarom gebruik je een refresh token?

Een access token kun je niet terugroepen, dus moet het kort leven. Met een refresh token blijft de gebruiker toch ingelogd. Dat token bewaart de server, dus die kan het intrekken, bijvoorbeeld bij uitloggen of na diefstal.

**Q.** Wat is het verschil tussen authenticatie en autorisatie?

Authenticatie antwoordt op wie je bent, en autorisatie op wat je mag. Eerst het ene, en dan het andere. Mislukt het eerste, dan is het antwoord 401. Mislukt het tweede, dan is het 403.

```quiz
? Wat bewijst de handtekening van een JWT?
+ Dat niemand de inhoud veranderde
- Dat niemand de inhoud kan lezen
- Dat de gebruiker online is
! Lezen kan iedereen, veranderen niet.
? Waarom leeft een access token kort?
+ Je kunt het niet terugroepen als het eenmaal uitgegeven is
- Het neemt veel geheugen in
- Browsers wissen het na een uur
! Een dief heeft er dan maar enkele minuten iets aan.
? Iemand is ingelogd, maar mag deze fiets niet verwijderen. Welke status?
+ 403
- 401
- 404
! We weten wie het is. Het antwoord blijft nee.
```
