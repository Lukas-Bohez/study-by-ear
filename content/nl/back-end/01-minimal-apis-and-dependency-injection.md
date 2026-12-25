# Minimal API's en dependency injection
% Minimal API's en dependency injection in .NET
> Een back-end krijgt een vraag, past de regels toe en geeft een eerlijk antwoord. Je leert hoe een endpoint in .NET gebouwd is, en hoe de onderdelen elkaar vinden.

## Het voorbeeld
In dit vak bouw je de back-end van een bedrijf dat fietsen verhuurt. De fietsen staan aan stations. Een klant start een rit, brengt de fiets terug en betaalt per minuut. Alles wat je leert, heeft een plaats in dat verhaal.

## Een endpoint
```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<IRideService, RideService>();

var app = builder.Build();
var rides = app.MapGroup("/api/rides").RequireAuthorization();

rides.MapPost("/", async (StartRide request, IRideService service, CancellationToken ct) =>
{
    var ride = await service.StartAsync(request.BikeId, ct);
    return ride is null
        ? Results.Conflict("This bike is already in use.")
        : Results.Created($"/api/rides/{ride.Id}", ride);
});

app.Run();
```

Het eerste deel zet de services klaar. Na build beschrijf je wat de app doet met een verzoek. De groep geeft alle endpoints voor ritten hetzelfde begin van het adres, en vraagt voor elk een login.

Het endpoint zelf is kort. Het ontvangt het verzoek, vraagt de service om een rit te starten, en vertaalt het resultaat naar HTTP. Is de fiets in gebruik, dan is het antwoord een conflict. Lukt het, dan is het antwoord created, met het adres van de nieuwe rit.

## Waar komen de parameters vandaan?
Je haalt ze niet zelf op. Een naam in de route, zoals het id, komt uit het adres. Een eenvoudig type dat niet in de route staat, komt uit de querystring. Een klasse met gegevens komt uit de body, als JSON. Een geregistreerde service komt uit de container. Het cancellation token is een signaal. Het vertelt je code dat de client opgehangen heeft, zodat het werk mag stoppen. Er wordt zo vaak naar gevraagd dat het een eigen les heeft.

## Dependency injection
Een klasse zegt in haar constructor wat ze nodig heeft, en iemand anders levert het. Die iemand is de container. Je registreert één keer welke klasse bij welke interface hoort.

```csharp
public class RideService(BikeContext db, IPriceCalculator prices) : IRideService
{
    // uses db and prices, without knowing how they were made
}
```

Het voordeel zie je bij het testen. Je geeft de service een nepberekening voor de prijs, en je controleert de service apart. Had de klasse haar eigen berekening gemaakt, dan kon je dat niet.

## Zie je dit, dan is het
**`AddSingleton`?** Dat is één object voor het hele leven van de app. Iedereen deelt het, dus het moet veilig zijn om tegelijk te gebruiken.

**`AddScoped`?** Dat is één object per verzoek. Een databasecontext hoort hier.

**`AddTransient`?** Dat is telkens een nieuw object als iemand erom vraagt.

**`Results.NoContent()`?** Dat is status 204. Het lukte, en er is niets om terug te sturen.

**`app.Use...` voor de endpoints?** Dat is middleware. Elk verzoek gaat erdoor, in de volgorde waarin je ze schreef.

**`IOptions` met een type?** Dat is een stuk van de configuratie als object. Je krijgt automatische aanvulling, en je kunt de waarden controleren bij het opstarten.

**Een record met alleen eigenschappen, zoals `StartRide`?** Dat is een data transfer object. Het beschrijft wat de grens van je API oversteekt.

## Eerlijke statuscodes
- 200 betekent dat het lukte, en hier is het resultaat. 201 betekent dat er iets aangemaakt is.
- 400 betekent dat het verzoek zelf fout is. 404 betekent dat het ding niet bestaat.
- 401 betekent dat je niet ingelogd bent. 403 betekent dat je dat wel bent, maar dit niet mag.
- 409 betekent dat het verzoek botst met de huidige toestand, zoals een fiets die al in gebruik is.
- 500 betekent dat de server een fout maakte.

Een code die met vier begint, zegt: client, verander je verzoek. Een code die met vijf begint, zegt: dit is onze fout. Geef dus nooit een 200 terug met een fouttekst erin.

## Klopt dit?
**Q.** Ik injecteer een scoped databasecontext in een singleton service. De app stopt met een melding over de levensduur. Waarom?

De singleton leeft even lang als de app, dus hij zou één databasecontext voor altijd vasthouden. Die context is bedoeld voor één verzoek, en meerdere verzoeken kunnen hem niet tegelijk gebruiken. Maak de service scoped. Moet het echt een singleton zijn, maak dan een scope als je de context nodig hebt.

**Q.** Ik geef de entity uit de database rechtstreeks terug. Dat spaart een klasse uit. Goed idee?

Het is snel, en het heeft een prijs. Alles in de tabel wordt zichtbaar, ook een hash van een wachtwoord die iemand later toevoegt. En een wijziging in je tabel verandert je API. Gebruik een aparte klasse voor het antwoord.

**Q.** Een interface met maar één implementatie is nutteloos. Klopt dat?

Niet altijd. Ze geeft je een plek om in een test iets na te bootsen, en ze verbergt de details. Maar je hoeft niet overal een interface op te zetten. Een klasse met zuivere berekeningen kun je gewoon gebruiken.

## Waar hoort de wijziging?
**Q.** Voeg een endpoint toe dat een rit beëindigt. Wat schrijf je?

Een post op de rit, met het woord "end" achter het id. De service krijgt een methode die de rit zoekt, controleert of hij van deze klant is en nog loopt, de prijs berekent en bewaart. Het endpoint vertaalt de uitkomsten: niet gevonden, conflict, of oké met de prijs. Daarna een test voor elke uitkomst.

**Q.** De prijs per minuut moet aanpasbaar zijn zonder nieuwe release. Waar zet je die?

In de configuratie, gelezen via options. De code gebruikt het optionsobject. Controleer bij het opstarten of de waarde positief is, zodat een tikfout meteen opvalt, en niet pas bij de eerste klant.

**Q.** Alle endpoints hebben hetzelfde foutformaat nodig. Verander je elk endpoint?

Nee. Gebruik één exception handler in de pipeline, en laat die antwoorden in het standaardformaat problem details. De endpoints geven alleen hun eigen verwachte resultaten terug. Log de volledige fout op de server, en stuur ze niet naar de client.

## Als de leerkracht het vraagt
**Q.** Wat is een endpoint?

Een endpoint is één adres van mijn API samen met een HTTP-methode, zoals post op rides. Het ontvangt het verzoek, laat een service het werk doen, en vertaalt het resultaat naar een statuscode en JSON.

**Q.** Wat is een minimal API, en wat is het verschil met controllers?

In een minimal API koppel ik een adres rechtstreeks aan een functie. Bij controllers zijn de endpoints methodes in een klasse, met attributen. Beide gebruiken dezelfde routing, middleware en dependency injection. Minimal is korter, en controllers geven meer vaste structuur.

**Q.** Hoe weet .NET waar een parameter vandaan komt?

Aan de naam en het type. Een naam uit de route wordt uit het adres gelezen, en andere eenvoudige types komen uit de querystring. Een klasse komt uit de body als JSON. Een geregistreerde service komt uit de container, en het cancellation token komt van het verzoek zelf.

```quiz
? Welke levensduur past bij een databasecontext?
+ Scoped
- Singleton
- Static
! Eén context per verzoek. Hij volgt wijzigingen en je mag hem niet delen tussen verzoeken.
? Een klant start een rit met een fiets die al in gebruik is. Welke status past?
+ 409 Conflict
- 200 met een fouttekst
- 500 Internal Server Error
! Het verzoek heeft de juiste vorm, maar het botst met de huidige toestand.
? Waarom vraagt een klasse haar afhankelijkheden in de constructor?
+ Je kunt ze vervangen, bijvoorbeeld in een test
- De klasse wordt er sneller door
- C# eist het voor publieke klassen
! De klasse kent alleen de interface. Wie ze levert, wordt elders beslist.
? Waarom geef je de database-entity niet rechtstreeks terug?
+ Interne velden kunnen lekken, en de tabel bepaalt dan je API
- Entities kunnen geen JSON worden
- Het veroorzaakt altijd een 500
! Een antwoordklasse toont precies wat je wilt delen.
```
