# Werk op de achtergrond
% Achtergrondservices, wachtrijen en berichten in .NET uitgelegd
> Een klant hoeft niet te wachten tot een e-mail verstuurd is. Je leert hoe je werk later doet, ergens anders, en zonder het te verliezen.

## De balie en de werkplaats
Je brengt je kapotte fiets naar een winkel. De persoon aan de balie schrijft een kaartje en zegt: we bellen je. Je kunt gaan. Het kaartje hangt aan een bord, en in de werkplaats neemt iemand het volgende.

De balie is je endpoint. Het bord is een wachtrij, een queue. De mecanicien is een worker. De klant krijgt meteen een antwoord, status 202: aanvaard, en we zijn ermee bezig.

## Een worker in je app

```csharp
public class ReservationCleaner(IServiceScopeFactory scopes, ILogger<ReservationCleaner> logger)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(5));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<BikeContext>();
                var gone = await db.Reservations.Where(r => r.IsOld).ExecuteDeleteAsync(stoppingToken);
                logger.LogInformation("Removed {Count} old reservations", gone);
            }
            catch (Exception e) when (e is not OperationCanceledException)
            {
                logger.LogError(e, "Cleaning failed, trying again in five minutes");
            }
        }
    }
}
```

Je registreert hem één keer, met add hosted service. Hij start samen met de app. Om de vijf minuten wordt hij wakker en verwijdert hij oude reservaties.

Drie details tonen dat je het begrijpt. De worker is een singleton, dus maakt hij elke ronde een scope voor de database. Hij vangt fouten op, want een fout die ontsnapt, stopt de hele app. En hij luistert naar het stopping token, zodat hij netjes stopt als de app afsluit.

## Werk doorgeven
Wil een endpoint werk doorgeven aan een worker in dezelfde app, dan gebruik je een channel. Dat is een wachtrij in het geheugen: de ene kant schrijft, en de andere leest en wacht als ze leeg is.

```csharp
var channel = Channel.CreateBounded<int>(capacity: 100);

await channel.Writer.WriteAsync(rideId, ct);               // the endpoint

await foreach (var id in channel.Reader.ReadAllAsync(stoppingToken))  // the worker
    await SendInvoiceAsync(id, stoppingToken);
```

Let op het woord bounded, begrensd. Is het bord vol, dan moet de schrijver wachten. Dat is goed. Zonder grens vult een drukke dag het geheugen tot de app omvalt.

## Als de app omvalt
Een wachtrij in het geheugen is weg als de app herstart. Voor een miniatuur is dat jammer. Voor een factuur is het een ramp.

Dan gebruik je een message broker, zoals RabbitMQ of Azure Service Bus. Dat is een apart programma dat de berichten bewaart. De worker neemt er een, doet het werk, en zegt pas dan: klaar. Crasht de worker daarvoor, dan komt het bericht terug.

Dat heeft een prijs. Een bericht kan twee keer komen. De worker heeft het werk misschien gedaan, maar crashte net voor hij het kon zeggen. Zorg dus dat twee keer uitvoeren geen kwaad kan.

## Zie je dit, dan is het
**`AddHostedService`?** Dat registreert een klasse die op de achtergrond met de app meeloopt.

**Een dead letter queue?** Daar gaan berichten heen die blijven mislukken. Iemand moet ernaar kijken.

**Publish en subscribe?** Eén bericht, en iedereen die het wil, krijgt een kopie. Bij een gewone queue krijgt maar één worker het.

**`Task.Run` in een endpoint, zonder await?** Dat is werk zonder ouder. Niemand ziet de fouten, en het sterft als de app stopt.

## Klopt dit?
**Q.** Ik heb drie kopieën van mijn app, elk met deze schoonmaker. Hij loopt één keer om de vijf minuten. Klopt dat?

Nee, hij loopt drie keer, één keer in elke kopie. Bij opruimen kan dat geen kwaad. Bij facturen versturen wel. Laat dan één kopie een slot nemen, of zet het werk op een queue.

**Q.** Ik geef het cancellation token van het verzoek door aan het achtergrondwerk. Goed idee?

Nee. Zodra het verzoek voorbij is of de klant vertrekt, kan dat token geannuleerd worden, en stopt je werk halverwege. Achtergrondwerk luistert naar het stopping token van de app.

## Als de leerkracht het vraagt
**Q.** Wanneer verplaats je werk naar de achtergrond?

Als de gebruiker het resultaat niet meteen nodig heeft, zoals een e-mail, een factuur of een miniatuur. Het endpoint bewaart de taak en antwoordt meteen met 202. Een worker doet de rest, en kan opnieuw proberen als er iets mislukt.

**Q.** Wat is een message queue, en wat levert ze op?

Een plek waar het ene deel van het systeem berichten achterlaat, en een ander deel ze later ophaalt. Ze hoeven niet tegelijk beschikbaar te zijn. Een druk moment wordt een langere rij, en geen crash. Met een broker overleven de berichten ook een herstart.

**Q.** Waarom moet een worker idempotent zijn?

Omdat een bericht twee keer kan aankomen, bijvoorbeeld als de worker crasht net voor hij bevestigt. Idempotent betekent dat de tweede keer geen extra effect heeft. Ik bewaar het id van elk bericht dat ik verwerkt heb, en sla over wat ik al ken.

```quiz
? Wat betekent status 202?
+ Aanvaard, het werk moet nog gebeuren
- Het werk is klaar
- Het verzoek was fout
! De balie heeft je kaartje aangenomen.
? Waarom maakt een achtergrondservice een scope?
+ Hij leeft even lang als de app, en een databasecontext mag dat niet
- De timer wordt er sneller door
- Anders kan hij niet loggen
! Elke ronde krijgt een verse context en ruimt die op.
? Een factuur mag niet verloren gaan als de app herstart. Wat gebruik je?
+ Een message broker, of een tabel met taken
- Een channel in het geheugen
- Task.Run zonder await
! Wat alleen in het geheugen leeft, sterft met de app.
```
