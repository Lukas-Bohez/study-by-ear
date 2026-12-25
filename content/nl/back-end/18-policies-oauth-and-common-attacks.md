# Policies, OAuth en bekende aanvallen
% OAuth, policies, CSRF en XSS uitgelegd
> Je weet wie de gebruiker is. Nu beslis je wat die mag, laat je inloggen via een andere dienst, en sluit je de deuren die aanvallers eerst proberen.

## Policies
Een rol is een label, zoals beheerder. Een policy is een regel met een naam. De regel kan kijken naar rollen, naar claims of naar iets anders.

```csharp
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("ManageBikes", policy => policy.RequireRole("Admin", "Mechanic"))
    .AddPolicy("Adult", policy => policy.RequireAssertion(context =>
        int.TryParse(context.User.FindFirst("age")?.Value, out var age) && age >= 18));

app.MapDelete("/api/bikes/{id:int}", DeleteBike).RequireAuthorization("ManageBikes");
```

Het endpoint vraagt "manage bikes". Wie dat is, wordt op één plek beslist. Komt er morgen een nieuwe rol bij, dan verander je één regel, en geen twintig endpoints.

Sommige regels hebben het object zelf nodig. Mag deze klant deze rit zien? Dat weet je pas als je de rit geladen hebt. Dan vergelijk je de eigenaar van de rit met het id in het token. Dat heet resource based authorization.

## OAuth en OpenID Connect
Stel dat mensen mogen inloggen met een account dat ze al hebben. Je wilt hun wachtwoord niet zien. OAuth 2 regelt dat een app toestemming krijgt om iets te doen. OpenID Connect voegt toe wie de gebruiker is.

1. Je app stuurt de browser naar de logindienst, met een lijst van wat ze wil weten.
2. De gebruiker logt daar in, en gaat akkoord.
3. De browser keert terug naar je app met een korte code.
4. Je app wisselt de code in voor tokens.
5. Je API controleert het token bij elk verzoek.

Er zijn twee tokens, en ze worden vaak verward. Het ID-token is voor de app, en vertelt wie inlogde. Het access token is voor de API, en geeft toegang. Stuur een ID-token nooit als sleutel naar een API.

Voor een programma zonder gebruiker, zoals een nachtelijke taak, is er een andere weg: client credentials. Het programma logt in met zijn eigen id en geheim.

## Zie je dit, dan is het
**`scope=openid profile`{scope, open ie dee profile}?** Dat is OpenID Connect. De app vraagt de identiteit en de basisgegevens.

**`grant_type=client_credentials`{grant type, client credentials}?** Dan logt een programma in uit eigen naam, zonder gebruiker.

**`state` in het loginadres?** Dat is een willekeurige waarde die onveranderd moet terugkomen. Ze bewijst dat dit antwoord hoort bij een login die jij startte.

**`ValidateAudience = true`{validate audience, true}?** Dan aanvaardt de API alleen tokens die voor deze API gemaakt zijn.

**`WithOrigins("https://app.example.com")`{with origins, en een adres}?** Dat is een CORS-regel. Pagina's van dat adres mogen in een browser de antwoorden van je API lezen.

**`SameSite`, `HttpOnly` en `Secure` op een cookie?** Secure: alleen over HTTPS. HTTP only: JavaScript kan hem niet lezen. Same site: andere websites sturen hem niet mee.

## CORS is geen slot
Een browser laat een pagina geen antwoorden lezen van een andere herkomst, tenzij die server het toelaat. Met CORS geeft de server die toestemming.

Het beschermt je gebruikers, en niet je API. Een script op een server, of een hulpmiddel zoals curl, trekt zich niets aan van CORS. Een open CORS-regel is dus slordig, maar een strenge vervangt nooit een login.

## Aanvallen die je moet herkennen
Broken access control staat op nummer één in de lijst van OWASP. Iemand verandert in het adres rit 41 in rit 42 en ziet de rit van een vreemde. Het middel: controleer de eigenaar bij elk verzoek.

Injectie gebeurt wanneer invoer deel wordt van een opdracht. Het middel: parameters.

Cross-site scripting, of XSS, gebeurt wanneer invoer als code in een pagina belandt. Het middel: escapen bij de uitvoer, en geen ruwe HTML van gebruikers in de pagina zetten. Een content security policy beperkt de schade.

Cross-site request forgery, of CSRF, laat een vreemde site een verzoek sturen met de cookie van je gebruiker. Het middel: same site cookies en een anti-forgery token. Stuur je het token in een header in plaats van een cookie, dan werkt deze aanval niet, want de browser voegt die header niet zelf toe.

## Klopt dit?
**Q.** We gebruiken willekeurige ids die niemand kan raden, dus we hoeven de eigenaar niet te controleren. Klopt dat?

Nee. Een adres belandt in een log, een schermafbeelding of een gedeelde link. Een willekeurig id maakt raden moeilijker, maar het is geen toestemming.

**Q.** Het token staat in local storage, en de site gebruikt HTTPS. Is het daar veilig?

HTTPS beschermt het onderweg. Maar elk script op je pagina kan local storage lezen. Eén besmette package, en het token is weg. Scripts kunnen een cookie die HTTP only is niet lezen, maar dan moet je wel aan CSRF denken. Elke keuze heeft haar eigen zwakke kant.

**Q.** De API geeft een gedetailleerde fout met de SQL en de bestandsnaam. Dat is handig voor ontwikkelaars. Goed idee?

Tijdens de ontwikkeling wel. In productie help je een aanvaller. Geef de client een korte melding en een nummer. Schrijf de details in de log met hetzelfde nummer, zodat je ze terugvindt.

## Waar hoort de wijziging?
**Q.** Mecaniciens mogen alleen fietsen in hun eigen stad herstellen. Hoe bouw je dat?

Eerst komt een policy voor de rol. Laad daarna de fiets, en vergelijk haar stad met de stad van de mecanicien. Zet die controle in één authorization handler of servicemethode, zodat elk endpoint dezelfde regel gebruikt. Test met een mecanicien uit de verkeerde stad.

**Q.** De front-end verhuist naar een nieuw adres, en plots werkt er niets meer. De log van de API toont normale antwoorden. Wat is er mis?

Het nieuwe adres staat niet in de lijst met toegelaten herkomsten. De API antwoordt, maar de browser weigert het antwoord aan de pagina te geven. Voeg de exacte herkomst toe, met het protocol en zonder slash op het einde. Zet het niet voor iedereen open als snelle oplossing.

**Q.** De klant wil weten wie een fiets verwijderde. Wat voeg je toe?

Een audit log. Bewaar wie het deed, wat, wanneer en met welke fiets, in dezelfde transactie als de verwijdering. Neem de gebruiker uit het token en niet uit het verzoek. Schrijf er geen wachtwoorden of tokens in. En beslis hoelang je hem bewaart, want dit zijn persoonsgegevens.

## Als de leerkracht het vraagt
**Q.** Wat is het verschil tussen een rol en een policy?

Een rol is een etiket op een gebruiker, zoals mecanicien. Een policy is een regel met een naam, en die kan kijken naar rollen, claims of iets anders. Het endpoint vraagt de policy, dus ik kan de regel op één plek wijzigen.

**Q.** Wat is CORS?

Een regel voor browsers. Standaard mag een pagina geen antwoorden lezen van een andere origin. Met CORS zegt mijn server welke pagina's dat wel mogen. Het beschermt de gebruikers van de browser. Het is geen slot op mijn API, want andere programma's negeren het.

**Q.** Wat is het verschil tussen XSS en CSRF?

Bij XSS loopt vreemde code in mijn eigen pagina, omdat invoer zonder escapen getoond werd. Bij CSRF misbruikt een andere site de cookie van mijn gebruiker om een verzoek te sturen. Tegen het eerste escape ik de uitvoer. Tegen het tweede gebruik ik same site cookies en een anti-forgery token.

**Q.** Wat doet OAuth?

Het laat een gebruiker een app toestemming geven, zonder die app een wachtwoord te geven. De gebruiker logt in bij een vertrouwde service, en de app krijgt een token. OpenID Connect voegt daaraan toe wie de gebruiker is.

```quiz
? Wat is het verschil tussen een ID-token en een access token?
+ Het ID-token vertelt de app wie inlogde, het access token geeft toegang tot een API
- Het ID-token is versleuteld, het access token niet
- Het zijn twee namen voor hetzelfde token
! Een API moet een token weigeren dat niet voor haar gemaakt is. De audience vertelt voor wie het is.
? Iemand verandert het id in het adres en ziet de rit van een andere klant. Wat ontbreekt?
+ Een controle op de eigenaar van de rit
- Een CORS-regel
- Een langer id
! Dit is broken access control. Ingelogd zijn is niet genoeg.
? Houdt een strenge CORS-regel een script tegen dat op een server draait?
+ Nee, alleen browsers volgen CORS
- Ja, voor elk programma
- Alleen als het HTTPS gebruikt
! Met CORS beslist een browser welke pagina een antwoord mag lezen. Je API heeft nog altijd authenticatie nodig.
? Welke login past bij een nachtelijke taak zonder gebruiker?
+ Client credentials
- Authorization code met PKCE
- Een ID-token van de beheerder
! Het programma is zijn eigen identiteit, met alleen de rechten die het nodig heeft.
```
