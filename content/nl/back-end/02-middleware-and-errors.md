# Middleware en fouten, stap voor stap
% Middleware en foutafhandeling in ASP.NET Core uitgelegd
> Voor een verzoek je code bereikt, loopt het door een rij kleine poorten. Ken je die rij, dan weet je waar je moet kijken als er iets misgaat.

## Denk aan een luchthaven
Je komt aan op een luchthaven. Iemand controleert je ticket, iemand controleert je paspoort en iemand controleert je tas. Pas dan bereik je het vliegtuig. Weigert één van hen je, dan keer je daar om. Het vliegtuig zie je nooit.

Een webserver werkt op dezelfde manier. Elke controle is een stuk middleware. De hele rij heet de pipeline. Het vliegtuig is je endpoint.

## Heen en terug
Het verzoek gaat door de rij van de eerste naar de laatste. Het antwoord komt terug door dezelfde rij, van de laatste naar de eerste. Elk stuk middleware krijgt dus twee kansen: voor het endpoint, en erna.

```csharp
app.Use(async (context, next) =>
{
    var watch = Stopwatch.StartNew();
    await next(context);
    logger.LogInformation("{Path} took {Ms} ms", context.Request.Path, watch.ElapsedMilliseconds);
});
```

Dit stuk meet de tijd. Het start een stopwatch en roept dan next aan. Next betekent: laat de rest van de rij haar werk doen. Is dat klaar, dan loopt de regel eronder, en die schrijft op hoelang het duurde.

Laat je next weg, dan stopt het verzoek hier. Soms is dat een fout. Soms is het net de bedoeling, bijvoorbeeld als iemand niet binnen mag.

## Waarom de volgorde telt
Je kunt niet controleren of iemand binnen mag voor je weet wie het is. Dus komt authenticatie voor autorisatie. En het stuk dat fouten opvangt, komt eerst, want het vangt alleen wat achter zich gebeurt.

## Verwacht en onverwacht
Er zijn twee soorten problemen. De eerste soort hoort bij het werk. De fiets is al in gebruik, of de rit bestaat niet. Je weet dat dit kan gebeuren, dus je endpoint antwoordt er bewust op, met een 409 of een 404.

De tweede soort is een verrassing. De database is onbereikbaar, of iets is null dat het nooit mag zijn. Dat wil je niet in elk endpoint afhandelen. Eén exception handler aan het begin van de rij vangt ze allemaal.

```csharp
builder.Services.AddProblemDetails();

var app = builder.Build();
app.UseExceptionHandler();

app.MapGet("/api/bikes/{id:int}", async (int id, BikeContext db, CancellationToken ct) =>
    await db.Bikes.FindAsync([id], ct) is { } bike
        ? Results.Ok(new BikeRow(bike.Id, bike.Name))
        : Results.Problem("There is no bike with this number.", statusCode: 404));
```

Problem details is een standaardvorm voor een fout in JSON. Hij heeft een titel, een status en een detail. Omdat elke fout dezelfde vorm heeft, hoeft een client zijn foutafhandeling maar één keer te schrijven.

## Zie je dit, dan is het
**`app.Use`?** Dat voegt een stuk middleware toe dat het volgende kan aanroepen.

**`app.Run` met een functie erin?** Dat is een eindpunt van de rij. Wat erna komt, wordt nooit bereikt.

**`HttpContext`?** Dat is één verzoek met alles eromheen: de vraag, het antwoord, de gebruiker en de services.

**`IExceptionHandler`?** Dat is een klasse waarin je beslist welke exception welk antwoord wordt.

**Een endpoint filter?** Dat lijkt op middleware, maar het hoort bij één endpoint of groep, en het kan de parameters zien.

## Klopt dit?
**Q.** Ik zet een try en catch in elk endpoint. Dat is het veiligst. Klopt dat?

Nee. Je vergeet er een, en de antwoorden gaan langzaam van elkaar verschillen. Vang verrassingen op één plek. Gebruik een try alleen waar je er echt iets aan kunt doen, zoals opnieuw proberen.

**Q.** Ik toon de tekst van de exception aan de gebruiker, zodat die ons kan zeggen wat er misging. Goed idee?

Nee. Die tekst kan de naam van een tabel, een pad of een server bevatten. Stuur een korte melding met een volgnummer. Schrijf het volledige verhaal in het logboek, onder hetzelfde nummer.

## Waar hoort de wijziging?
**Q.** Elk antwoord moet een extra header krijgen. Waar doe je dat?

In één stuk middleware, vroeg in de rij. Zet de header voor je next aanroept. Zodra het eerste deel van het antwoord verstuurd is, kun je headers niet meer veranderen.

## Als de leerkracht het vraagt
**Q.** Wat is middleware?

Middleware is een stuk code waar elk verzoek door gaat op weg naar het endpoint, en waar elk antwoord door gaat op de terugweg. Ik gebruik het voor dingen die alle endpoints nodig hebben, zoals fouten, logging en login.

**Q.** Waarom is de volgorde van middleware belangrijk?

Omdat elk stuk kan gebruiken wat de stukken ervoor gedaan hebben. Autorisatie moet weten wie de gebruiker is, dus moet authenticatie eerst komen. De exception handler staat helemaal vooraan, omdat hij alleen fouten vangt van wat erna komt.

**Q.** Wat doet next?

Next roept de rest van de pipeline aan. De code ervoor loopt op de heenweg, en de code erna op de terugweg. Roep ik het niet aan, dan stopt het verzoek daar en bereikt het nooit het endpoint.

**Q.** Hoe handel je fouten af in een API?

Ik maak een verschil tussen verwachte en onverwachte fouten. Verwachte fouten krijgen van het endpoint een eigen status, zoals 404 of 409. Onverwachte gaan naar één exception handler. Die logt alles, en geeft de client een kort antwoord zonder details.

```quiz
? In welke volgorde gaat het antwoord door de middleware?
+ Van de laatste terug naar de eerste
- Van de eerste naar de laatste
- Het slaat de middleware over
! Het verzoek gaat naar binnen, en het antwoord komt langs dezelfde weg terug.
? Waar hoort de exception handler?
+ Aan het begin van de pipeline
- Vlak voor het endpoint
- In elk endpoint
! Hij vangt alleen fouten van wat achter hem komt.
? Een fiets is al in gebruik. Hoe antwoord je?
+ Bewust, met een 409 vanuit het endpoint
- Door de app te laten crashen
- Met een 500 vanuit de exception handler
! Dit is een normale uitkomst van het werk, en geen verrassing.
```
