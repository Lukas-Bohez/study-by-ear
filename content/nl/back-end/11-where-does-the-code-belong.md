# Waar hoort de code?
% Lagen in een .NET back-end uitgelegd: van endpoint tot repository
> Endpoint, service, repository, entity, DTO. De namen zijn makkelijk, maar wat hoort waar? Eén vraag helpt je telkens: waardoor zou deze code moeten veranderen?

## Het hotel
In een hotel praat de receptie met de gasten. De keuken kookt. De kelder bewaart de voorraad. De receptionist bakt geen eieren, en de kok controleert geen paspoorten.

Een back-end heeft dezelfde drie plaatsen. Ze heten lagen.

- Het endpoint, of de controller, is de receptie. Die spreekt HTTP: adressen, statuscodes en JSON.
- De service is de keuken. Die kent de regels van het bedrijf.
- De datalaag is de kelder. Die haalt op en bewaart.

## Te veel aan de receptie

```csharp
app.MapPost("/api/rides/{id:int}/end", async (int id, BikeContext db, CancellationToken ct) =>
{
    var ride = await db.Rides.FindAsync([id], ct);
    if (ride is null) return Results.NotFound();
    var minutes = (DateTimeOffset.UtcNow - ride.StartedAt).TotalMinutes;
    ride.Price = Math.Min(1.00m + (decimal)minutes * 0.15m, 20.00m);
    ride.EndedAt = DateTimeOffset.UtcNow;
    await db.SaveChangesAsync(ct);
    return Results.Ok(ride);
});
```

Dit werkt. Maar de prijsregel woont nu in een adres. Om hem te testen heb je een webserver en een database nodig. Moet een nachtelijke taak ook ritten beëindigen, dan kan die deze code niet gebruiken. En de entity gaat rechtstreeks naar de client, met alles erin.

## Elk op zijn plaats

```csharp
app.MapPost("/api/rides/{id:int}/end", async (int id, IRideService rides, CancellationToken ct) =>
    await rides.EndAsync(id, ct) is { } price ? Results.Ok(new RideEnded(id, price)) : Results.NotFound());

public class PriceCalculator(decimal start, decimal perMinute, decimal max)
{
    public decimal For(TimeSpan duration) =>
        Math.Min(start + (decimal)duration.TotalMinutes * perMinute, max);
}
```

Het endpoint vertaalt alleen: de vraag naar de service, en het resultaat naar HTTP. De service zoekt de rit en beslist. De prijsberekening doet niets anders dan rekenen. Je test ze in een milliseconde, zonder server en zonder database.

## De vraag die altijd werkt
Vraag je af: waardoor zou deze regel veranderen?

- Omdat het adres of de JSON verandert? Dan hoort hij in het endpoint.
- Omdat het bedrijf een regel verandert? Dan hoort hij in de service, of in een eigen klasse.
- Omdat de tabel of de database verandert? Dan hoort hij in de datalaag.

Dit idee heeft een officiële naam: separation of concerns. Een klasse met één reden om te veranderen volgt het single responsibility principle.

## Entity en DTO
Een entity is hoe je iets bewaart. Een DTO, een data transfer object, is hoe je iets verstuurt. Ze lijken vaak op elkaar, maar ze veranderen om andere redenen.

Stel dat de klantentabel een veld krijgt met een notitie van het personeel. Met een aparte DTO gebeurt er buiten niets. Zonder DTO kan elke klant die notitie plots lezen.

## Heb je een repository nodig?
Een repository is een klasse die de queries verbergt achter methodes zoals "get by id". De rest van de code weet dan niet welke database er is.

Hier verschillen de meningen, en dat mag je tegen een leerkracht zeggen. De databasecontext van EF is zelf al een soort repository. Een extra laag erbovenop geeft je één plek voor moeilijke queries, en een makkelijke nepversie in een test. De prijs is meer code. In een kleine app volstaat een service met de context.

## Zie je dit, dan is het
**Een map "Domain" zonder verwijzing naar EF of ASP.NET?** Dat is het hart van een clean architecture. De regels weten niets van de buitenwereld.

**Een klasse met de naam `BikeMapper`?** Die vertaalt tussen entity en DTO.

**Een `Manager` of `Helper` met tweeduizend regels?** Dat is een teken dat niemand vroeg waar dingen horen.

## Klopt dit?
**Q.** De service geeft Results.NotFound terug. Dat spaart een stap uit. Goed idee?

Nee. De keuken spreekt nu HTTP. Een nachtelijke taak die dezelfde service gebruikt, kan niets met een 404. Laat de service in eigen woorden zeggen wat er gebeurde, en laat het endpoint vertalen.

**Q.** Elke app heeft vier projecten en tien lagen nodig. Klopt dat?

Nee. Elke laag heeft een prijs. Begin eenvoudig, en splits als een klasse twee taken krijgt. Het belangrijkste is dat je kunt zeggen waarom iets staat waar het staat.

## Als de leerkracht het vraagt
**Q.** Waarom verdeel je een back-end in lagen?

Zodat elk deel één taak heeft en één reden om te veranderen. Het endpoint doet HTTP, de service bevat de regels, en de datalaag praat met de database. Zo kan ik de regels testen zonder server, en ze ergens anders hergebruiken.

**Q.** Wat is een DTO, en waarom gebruik je er een?

Een data transfer object beschrijft precies wat de grens van mijn API oversteekt. Zo kunnen interne velden niet per ongeluk lekken, en kan ik een tabel wijzigen zonder de clients te breken.

**Q.** Wat is een repository?

Een klasse die verbergt hoe gegevens opgehaald en bewaard worden, achter duidelijke methodes. Het voordeel is één plek voor de queries, en makkelijk vervangen in tests. Het nadeel is een extra laag, terwijl de context van EF al een deel van dat werk doet.

```quiz
? De prijsregel voor het weekend verandert. Welke laag verandert?
+ De laag met de regels, zoals de service
- Het endpoint
- De migratie
! Een regel van het bedrijf veranderde, en niet het adres of de tabel.
? Wat is er mis met een service die een 404 teruggeeft?
+ Ze kent HTTP, terwijl dat de taak van het endpoint is
- Een 404 is altijd fout
- Services kunnen niets teruggeven
! Dan kan iets zonder HTTP haar niet gebruiken.
? Waarom is een DTO niet hetzelfde als een entity?
+ De ene is om te versturen en de andere om te bewaren, dus ze veranderen om andere redenen
- Een DTO is altijd groter
- Een entity kan geen eigenschappen hebben
! Houd ze apart, en een nieuwe kolom lekt niet naar buiten.
```
