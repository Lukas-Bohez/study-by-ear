# Async en await, rustig uitgelegd
% C# async en await eenvoudig uitgelegd: threads en tasks
> Bijna iedereen kan await typen. Weinigen kunnen zeggen wat er bij dat woord gebeurt. Volg één ober door een druk restaurant, en jij kunt het wel.

## De ober
Een ober brengt je bestelling naar de keuken. Een slechte ober blijft dan aan de keukendeur staan tot je eten klaar is. Hij doet niets, maar hij is ook niet vrij. Voor tien tafels heb je tien obers nodig.

Een goede ober geeft de bestelling af en helpt een andere tafel. Gaat de bel, dan brengt iemand je bord. Dat kan een andere ober zijn. Je eten was niet sneller klaar. Maar twee obers kunnen nu de hele zaal bedienen.

In dit verhaal is de ober een thread, en de keuken is de database. De slechte ober is blokkerende code. De goede ober is await.

## Drie woorden
Een thread is een werker die je code uitvoert, regel voor regel. Threads kosten geheugen, dus de server heeft er een beperkte groep van: de thread pool.

Een task is een belofte. Hij zegt: dit werk is onderweg, en later vind je hier het resultaat. Een task is geen thread. Terwijl de database nadenkt, is er wel een task, maar er staat geen thread op te wachten.

Await betekent: pauzeer deze methode hier, geef de thread terug, en ga verder als de belofte ingelost is.

## Wat er bij await gebeurt

```csharp
app.MapGet("/api/bikes/{id:int}", async (int id, BikeContext db, CancellationToken ct) =>
{
    var bike = await db.Bikes.FirstOrDefaultAsync(b => b.Id == id, ct);
    return bike is null ? Results.NotFound() : Results.Ok(bike.Name);
});
```

Ga er rustig door. Een thread begint aan het endpoint. Hij stuurt de vraag naar de database en komt bij await. Het antwoord is er nog niet, dus de thread gaat terug naar de pool. Hij helpt iemand anders.

Tien milliseconden later komt het antwoord. Een vrije thread pakt de methode weer op na de await, met al haar variabelen zoals ze waren. De regel met return loopt.

De compiler maakt dit mogelijk. Hij knipt je methode in stukken bij elke await, en onthoudt waar hij verder moet.

## Na elkaar, of samen

```csharp
var weather = await GetWeatherAsync(ct);   // 200 ms
var prices  = await GetPricesAsync(ct);    // 200 ms, after the first

var weatherTask = GetWeatherAsync(ct);     // both have started
var pricesTask  = GetPricesAsync(ct);
await Task.WhenAll(weatherTask, pricesTask); // 200 ms in total
```

De eerste twee regels wachten na elkaar, dus samen duren ze vierhonderd milliseconden. Daaronder starten ze allebei eerst, en dan wacht je op allebei samen. Dat duurt tweehonderd.

Doe dit alleen als ze elkaars resultaat niet nodig hebben. En nooit met één databasecontext, want die kan maar één ding tegelijk.

## De drie klassieke fouten
De eerste is `.Result` of `.Wait()`. Dat is weer de slechte ober. De thread staat stil tot de task klaar is. Gebeurt dat in veel verzoeken, dan is er geen thread meer over, en hangt de hele server terwijl de processor bijna niets doet.

De tweede is await vergeten. De methode loopt door zonder op het resultaat te wachten. Een fout in de task verdwijnt dan, want niemand kijkt ernaar.

De derde is `async void`. Op zo'n methode kan niemand wachten, en een fout erin kan de hele app neerhalen. Geef altijd een task terug.

## Klopt dit?
**Q.** Async maakt mijn query sneller. Klopt dat?

Nee. De database heeft even lang nodig. De winst is dat je thread intussen anderen helpt. Eén gebruiker merkt niets. Duizend gebruikers tegelijk wel.

**Q.** Mijn endpoint rekent drie seconden lang zonder database. Ik zet er async voor. Helpt dat?

Nee. Hier wacht niemand. De thread is al die tijd echt aan het werk. Async helpt bij wachten, niet bij rekenen. Gebruik voor zwaar werk een achtergrondservice.

## Als de leerkracht het vraagt
**Q.** Wat doet await?

Await pauzeert de methode tot de task klaar is, zonder een thread bezig te houden. De thread gaat terug naar de pool en helpt andere verzoeken. Komt het resultaat, dan gaat een vrije thread verder na de await.

**Q.** Wat is het verschil tussen een task en een thread?

Een thread is een werker die code uitvoert. Een task is een belofte dat er een resultaat komt. Terwijl een task op het netwerk of de database wacht, is er helemaal geen thread nodig.

**Q.** Waarom gebruik je async in een web-API?

Een web-API wacht vooral, op een database of een andere service. Met async is een thread in die tijd vrij. Dezelfde server kan dus veel meer verzoeken tegelijk aan. Eén verzoek wordt er niet sneller van.

**Q.** Wat is er mis met Result aanroepen op een task?

Het blokkeert de thread tot de task klaar is. Bij drukte kunnen alle threads zo staan te wachten, en dan antwoordt de server niet meer. Dat heet thread pool starvation. Ik gebruik await tot helemaal bovenaan.

```quiz
? Wat doet de thread tijdens een await op de database?
+ Hij gaat terug naar de pool en helpt een ander verzoek
- Hij staat stil tot het antwoord komt
- Hij voert de query zelf uit
! De goede ober blijft niet aan de keukendeur staan.
? Twee onafhankelijke aanroepen duren elk 200 ms. Hoe kom je aan 200 ms in totaal?
+ Start ze allebei, en wacht dan op allebei samen
- Zet await voor elke aanroep
- Roep Result aan op allebei
! Met een await voor elk start de tweede pas als de eerste klaar is.
? Wanneer helpt async niet?
+ Als de processor de hele tijd rekent
- Als je op een bestand wacht
- Als je op een andere service wacht
! Async gaat over wachten. Hier wacht niemand.
```
