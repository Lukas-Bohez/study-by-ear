# Wachtwoorden, sleutels en invoer
% API-beveiliging: wachtwoorden hashen, API-sleutels en validatie
> Alles wat van buiten komt, kan fout of vijandig zijn. Je leert hoe je wachtwoorden bewaart, sleutels controleert, en je verdediging in de juiste volgorde zet.

## Wachtwoorden bewaren
Een wachtwoord bewaar je niet. Je bewaart een hash: het resultaat van een berekening die je niet kunt omkeren. Logt iemand in, dan bereken je opnieuw en vergelijk je.

Een gewone hash is gemaakt om snel te zijn, en dat is hier net verkeerd. Een dief met je database kan dan miljarden wachtwoorden per seconde proberen. Een wachtwoordhash zoals BCrypt of Argon2 is bewust traag. Bij één login merk je daar niets van. De dief merkt het bij elke poging.

```csharp
var hash = BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);
var ok = BCrypt.Net.BCrypt.Verify(attempt, hash);
```

De eerste regel maakt de hash, en de tweede controleert een poging. Het getal twaalf is de work factor. Eén hoger maakt het twee keer zo traag.

Elk wachtwoord krijgt ook zijn eigen willekeurige salt. Twee mensen met hetzelfde wachtwoord hebben dan een andere hash, en voorbereide tabellen zijn nutteloos. De salt zit in de hash zelf, dus je hoeft ze niet apart te bewaren.

## De volgorde van de pipeline
```csharp
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseCors("web");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
```

Een verzoek loopt van boven naar beneden door deze lijst, en het antwoord loopt terug naar boven. De exception handler komt eerst, want hij moet de fouten van alles eronder opvangen. Authenticatie zoekt uit wie je bent. Pas daarna kan autorisatie beslissen wat je mag. Verwissel die twee, en niemand wordt ooit herkend.

## Je eigen middleware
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

Dit stuk controleert een sleutel voor machines, zoals het slot op een fiets. Is de sleutel fout, dan zet het de status en keert het terug. Het verzoek stopt daar. Is de sleutel juist, dan geeft next het verzoek door.

De vergelijking duurt voor elke sleutel even lang. Een gewone vergelijking stopt bij het eerste verschil. Door heel precies te meten, zou iemand de sleutel dan stuk voor stuk kunnen raden.

## Zie je dit, dan is het
**Een tekst die begint met `$2a$`{dollar twee a} of `$2b$`{dollar twee b}?** Dat is een BCrypt-hash. De work factor en de salt zitten erin.

**`await next(context)`?** Dat geeft het verzoek door aan de volgende stap. De code erna loopt op de terugweg.

**Een klasse die erft van `AbstractValidator`?** Dat zijn regels van FluentValidation. Ze beschrijven hoe een geldig verzoek eruitziet.

**`dotnet user-secrets`?** Dat bewaart geheimen op je computer, buiten de projectmap. Het is bedoeld voor ontwikkeling, niet voor productie.

**`Connection__Default`{connection default} met twee underscores?** Dat is een omgevingsvariabele voor een geneste instelling. De twee underscores staan voor één niveau dieper.

## Invoer controleren
Valideer aan de grens, voor je service begint. Controleer de aanwezigheid, de lengte, het bereik en het formaat. Zeg welke waarden je aanvaardt, en weiger de rest. Een lijst met verboden tekens mist er altijd een.

Valideren en escapen zijn twee verschillende dingen. Validatie weigert foute gegevens op de weg naar binnen. Escapen maakt gegevens onschadelijk op de weg naar buiten, in HTML of in SQL. Je hebt beide nodig.

## Klopt dit?
**Q.** Een middleware zet status 401, maar vergeet de return. Wat gebeurt er?

De code gaat verder naar next, en het endpoint wordt toch uitgevoerd. Een post verandert dan echt gegevens, terwijl de client een fout ziet. Stoppen na een weigering hoort bij de bescherming.

**Q.** Twee gebruikers hebben hetzelfde wachtwoord, maar in de database staan verschillende hashes. Is er iets mis?

Nee, zo hoort het. De willekeurige salt maakt elke hash uniek. Je kunt hashes dus niet met elkaar vergelijken. Je gebruikt altijd verify, met de poging en de bewaarde hash.

**Q.** Onze sleutel staat in het instellingenbestand en de repository is privé, dus het is veilig. Klopt dat?

Nee. Iedereen met toegang kan hem lezen, nu en later, op elke laptop met een kopie. En wordt de repository ooit openbaar, dan ook de hele geschiedenis. Hou geheimen buiten Git, en vervang een sleutel die erin gestaan heeft.

**Q.** We versleutelen wachtwoorden, zodat we ze kunnen sturen naar wie ze vergeet. Goede service?

Nee. Kun jij ze lezen, dan kan een dief met je sleutel dat ook. Stuur een link die één keer werkt en snel vervalt, en laat mensen een nieuw wachtwoord kiezen.

## Waar hoort de wijziging?
**Q.** Een wachtwoord moet minstens twaalf tekens hebben. Waar verander je dat?

In de validator voor registreren en in die voor een wachtwoord wijzigen. Niet in de login, want anders raken mensen met een ouder wachtwoord niet meer binnen. Pas de hint in het formulier aan. Laat lange zinnen toe, en vergelijk nieuwe wachtwoorden met een lijst van gelekte.

**Q.** De work factor moet van tien naar twaalf. Wat gebeurt er met de bestaande hashes?

Ze blijven werken, want elke hash bevat zijn eigen work factor. Je kunt ze niet opnieuw berekenen, want je hebt de wachtwoorden niet. Bij de volgende geslaagde login heb je het wachtwoord even wel. Maak dan een nieuwe hash en bewaar hem.

**Q.** De sloten op de fietsen en de webapp gebruiken dezelfde API. Alleen de sloten hebben een sleutel. Hoe zet je dat op?

Zet de controle niet op alles. Maak een groep endpoints voor toestellen en zet de sleutelcontrole daar. De endpoints voor mensen gebruiken tokens. Geef elk slot zijn eigen sleutel, zodat je één gestolen slot kunt blokkeren zonder de andere te stoppen.

## Als de leerkracht het vraagt
**Q.** Hoe bewaar je een wachtwoord?

Ik bewaar nooit het wachtwoord zelf, maar een hash van een traag algoritme dat ervoor gemaakt is, zoals BCrypt of Argon2. Logt iemand in, dan laat ik de bibliotheek de poging met die hash vergelijken.

**Q.** Wat is een salt?

Een willekeurig stukje dat voor het hashen aan elk wachtwoord toegevoegd wordt. Twee mensen met hetzelfde wachtwoord krijgen dan een andere hash. Een dief kan geen vooraf gemaakte lijst gebruiken, en moet elk wachtwoord apart aanvallen.

**Q.** Waar bewaar je geheimen zoals een connection string?

Nooit in de code of in Git. Tijdens het ontwikkelen gebruik ik user secrets, en op de server omgevingsvariabelen of een kluis. Heeft een geheim ooit in Git gestaan, dan vervang ik het, want de geschiedenis onthoudt het.

```quiz
? Waarom is SHA-256 alleen een slechte keuze voor wachtwoorden?
+ Het is zo snel dat een aanvaller enorme aantallen kan proberen
- Het kan omgekeerd worden
- Het resultaat is te lang
! Een wachtwoordhash moet bewust traag zijn, en een salt per wachtwoord gebruiken.
? Wat gaat er mis als autorisatie voor authenticatie loopt?
+ Niemand is al herkend, dus ingelogde gebruikers worden geweigerd
- Iedereen krijgt toegang
- De app compileert niet
! Zoek eerst uit wie iemand is, en dan wat die persoon mag.
? Middleware weigert een verzoek. Welke stap mag niet ontbreken?
+ Terugkeren zonder next aan te roepen
- Naar de database schrijven
- Next twee keer aanroepen
! Anders loopt het endpoint toch, en gebeurt de wijziging.
? Hoe verhoog je de work factor voor bestaande gebruikers?
+ Opnieuw hashen bij hun volgende geslaagde login
- Alle hashes 's nachts herberekenen
- Iedereen om de oude hash vragen
! Alleen bij het inloggen heb je het wachtwoord heel even.
```
