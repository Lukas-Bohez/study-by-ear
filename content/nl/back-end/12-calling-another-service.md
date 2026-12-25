# Een andere service aanroepen
% HttpClient, timeouts, retries en circuit breakers in .NET
> Je code is perfect, maar de weerservice heeft een slechte dag. Een aanroep over het netwerk kan altijd mislukken. Je leert hoe je blijft staan als een ander valt.

## Vier dingen die kunnen gebeuren
Je belt een vriend. Er kunnen vier dingen gebeuren. Je vriend antwoordt. Je vriend zegt: ik kan nu niet praten. Niemand neemt op. Of, het ergste, iemand neemt op en zegt niets.

Met een andere service is het net zo. Je krijgt een antwoord, een fout, geen verbinding, of eindeloze stilte. De meeste programmeurs denken alleen aan de eerste twee. Het is de stilte die servers neerhaalt.

## Eén fabriek

```csharp
builder.Services.AddHttpClient<WeatherClient>(client =>
{
    client.BaseAddress = new Uri("https://weather.example.com");
    client.Timeout = TimeSpan.FromSeconds(3);
});

public class WeatherClient(HttpClient http)
{
    public Task<Forecast?> TodayAsync(string city, CancellationToken ct) =>
        http.GetFromJsonAsync<Forecast>($"/today?city={Uri.EscapeDataString(city)}", ct);
}
```

Je maakt niet voor elke aanroep zelf een HTTP-client. Een weggegooide client laat zijn verbinding nog een tijd hangen, en bij drukte raken ze op. De factory deelt de verbindingen en vernieuwt ze op tijd.

De klasse eromheen heet een typed client. De rest van je code vraagt het weer, en weet niet dat er HTTP achter zit.

## Wacht niet eeuwig
Standaard wacht een HTTP-client honderd seconden. Niemand kijkt zo lang naar een draaiend rondje. Kies een tijdslimiet die bij je gebruiker past, bijvoorbeeld drie seconden.

En bedenk wat je doet als de tijd om is. Kun je de pagina tonen zonder het weer? Doe dat dan. Een halve pagina is beter dan geen pagina. Dit heet graceful degradation.

## Opnieuw proberen
Sommige fouten zijn zo weer voorbij: een korte hapering in het netwerk, of een server die net herstart. Opnieuw proberen helpt dan. Dat is een retry.

Maar doe het beleefd. Wacht telkens wat langer: één seconde, twee, vier. Dat heet exponential backoff. En voeg wat toeval toe, zodat niet duizend clients in dezelfde seconde terugkomen. Dat beetje toeval heet jitter.

Herhaal niet alles. Een 404 is over een seconde nog altijd een 404. En een betaling mag je alleen herhalen als de andere kant herkent dat het dezelfde is.

## De zekering
In je huis zit een zekering. Is er iets mis, dan haalt die de stroom eraf voor het huis afbrandt. In software is dat een circuit breaker.

- Gesloten: alles is normaal, en aanroepen gaan door.
- Open: te veel aanroepen mislukten. Een tijdje mislukt elke aanroep meteen, zonder de andere service lastig te vallen.
- Halfopen: één aanroep mag proberen. Lukt die, dan sluit de zekering weer.

Zo krijgt een zieke service tijd om te herstellen. En je eigen gebruikers krijgen snel een antwoord, in plaats van te wachten op iets dat niet komt.

```csharp
builder.Services.AddHttpClient<WeatherClient>(client =>
        client.BaseAddress = new Uri("https://weather.example.com"))
    .AddStandardResilienceHandler();
```

Deze ene regel uit het resiliencepakket van Microsoft voegt een tijdslimiet toe, retries met backoff en jitter, en een circuit breaker.

## Zie je dit, dan is het
**`TaskCanceledException` met een `TimeoutException` erin?** Je eigen tijdslimiet is voorbij.

**Status 503?** De andere service is tijdelijk niet beschikbaar. Later opnieuw proberen heeft zin.

**Status 429?** Je vraagt te vaak. Kijk naar de header `Retry-After`.

**`EnsureSuccessStatusCode`?** Dat gooit een exception als het antwoord geen succes is. Zonder die regel is een HTTP-client ook tevreden met een 500.

## Klopt dit?
**Q.** Meer retries maken mijn app betrouwbaarder. Klopt dat?

Tot op zekere hoogte. Is de andere service overbelast, dan maakt elke retry het erger. Drie lagen die elk drie keer proberen, maken van één aanroep er zevenentwintig. Herhaal op één plek, enkele keren, met pauzes.

**Q.** De betaalaanroep liep over tijd, dus de klant heeft niet betaald. Klopt dat?

Dat weet je niet. Misschien ging alleen het antwoord verloren. Daarom stuur je een unieke sleutel mee. Bij een tweede poging ziet de betaalservice dat ze die sleutel al kent, en rekent ze niet twee keer aan.

## Als de leerkracht het vraagt
**Q.** Waarom gebruik je een HTTP client factory?

Maak ik voor elke aanroep een nieuwe client, dan blijven er verbindingen achter, en bij drukte raken ze op. De factory hergebruikt ze en vernieuwt ze op tijd. En ik stel het adres en de tijdslimiet in op één plek.

**Q.** Wat is een circuit breaker?

Hij werkt als een zekering. Na te veel mislukte aanroepen gaat hij open, en mislukken nieuwe aanroepen een tijdje meteen. Dat spaart de service die in de problemen zit, en mijn gebruikers hoeven niet te wachten. Daarna laat hij één aanroep proberen, en sluit weer als die lukt.

**Q.** Wanneer mag je een aanroep veilig herhalen?

Als herhalen geen extra effect heeft, dus als de aanroep idempotent is. Lezen is altijd veilig. Bij een betaling stuur ik een unieke sleutel mee, zodat de andere kant de herhaling herkent. Fouten die toch blijven, zoals een 400 of een 404, herhaal ik niet.

```quiz
? Welke fout vergeten mensen het vaakst?
+ Helemaal geen antwoord, heel lang
- Een duidelijke foutmelding
- Een snel succes
! Daarom heeft elke aanroep een tijdslimiet nodig.
? Wat is exponential backoff?
+ Langer wachten voor elke nieuwe poging
- Telkens meer aanroepen sturen
- Teruggaan naar een oudere versie
! Het geeft de andere kant tijd om te herstellen.
? Wat doet een open circuit breaker?
+ Hij laat aanroepen een tijdje meteen mislukken
- Hij laat alle aanroepen door
- Hij herstart de andere service
! Open is zoals een zekering die gesprongen is: geen stroom.
```
