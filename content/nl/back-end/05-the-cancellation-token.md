# Het cancellation token
% Wat is een cancellation token? C# uitgelegd met voorbeelden
> Je typte het al honderd keer: CancellationToken, en dan c t. Deze hele les gaat over die ene parameter. Op het einde leg je hem uit aan een leerkracht, zonder te spieken.

## Eerst het probleem
Een klant opent een rapport dat twintig seconden duurt. Na drie seconden is het genoeg geweest en sluit die het tabblad. Wat doet je server?

Zonder cancellation token gaat hij gewoon door. De database zoekt nog zeventien seconden verder, naar een antwoord dat niemand ooit zal lezen. En een ongeduldige klant drukt vijf keer op vernieuwen. Nu doet hij dat werk vijf keer.

Het werk kan niet raden dat de klant weg is. Iemand moet het vertellen. Daarvoor dient het token.

## In één zin
Een cancellation token is een signaal dat je met werk meegeeft, zodat dat werk te weten kan komen dat het mag stoppen.

Onthoud drie dingen uit die zin: het is een signaal, je geeft het mee, en het werk mag stoppen. Het is maar een signaal. Je moet het zelf doorgeven. En het werk stopt zichzelf. Niemand trekt de stekker uit.

## De schakelaar en de lamp
Denk aan een lamp in een werkplaats, met een schakelaar op kantoor. De baas kan de lamp aandoen. De werkers kunnen ze alleen zien. Gaat de lamp aan, dan weten ze: deze bestelling is geannuleerd, leg je gereedschap neer.

In C# is de schakelaar de `CancellationTokenSource`. De lamp is het `CancellationToken`. Wie de source heeft, kan annuleren. Wie het token heeft, kan alleen kijken.

Dat is een goede afspraak. Een methode die een token krijgt, kan nooit per ongeluk het werk van anderen stoppen.

## Wie bedient de schakelaar in een API?
ASP.NET doet dat. Voor elk verzoek maakt het een source. Sluit de client de verbinding, dan zet ASP.NET de schakelaar om. Jij hoeft het token alleen te vragen, als parameter.

```csharp
app.MapGet("/api/reports/{year:int}", async (int year, IReportService reports, CancellationToken ct) =>
    Results.Ok(await reports.ForYearAsync(year, ct)));

public class ReportService(BikeContext db) : IReportService
{
    public async Task<List<ReportRow>> ForYearAsync(int year, CancellationToken ct) =>
        await db.Rides
            .Where(r => r.StartedAt.Year == year)
            .GroupBy(r => r.StationId)
            .Select(g => new ReportRow(g.Key, g.Count(), g.Sum(r => r.Price)))
            .ToListAsync(ct);
}
```

Volg de letters c t. Het endpoint ontvangt het token. Het geeft het door aan de service. De service geeft het door aan de databaseaanroep. Het is een estafette: laat één loper het stokje vallen, dan komt het signaal nooit aan.

## De klant sluit het tabblad

- De browser sluit de verbinding.
- ASP.NET merkt dat, en zet de schakelaar om voor dit ene verzoek.
- De databaseaanroep hield het token in het oog. Hij vraagt de database om de query te stoppen.
- De await geeft geen resultaat terug, maar gooit een `OperationCanceledException`.
- Die exception reist omhoog door je service en je endpoint, en het verzoek is voorbij.

De exception is dus geen bug. Het is de manier waarop werk zegt: ik ben gestopt, zoals je vroeg. Meestal hoef je ze niet op te vangen.

## Eigen werk
Een databaseaanroep kijkt zelf naar het token. Je eigen lus doet dat niet. Je moet zelf naar de lamp kijken, op een moment dat stoppen veilig is.

```csharp
foreach (var ride in rides)
{
    ct.ThrowIfCancellationRequested();
    total += Recalculate(ride);
}
```

Aan het begin van elke ronde kijkt deze regel naar het token. Is het signaal er? Dan gooit hij een exception, en de lus stopt. Laat je de regel weg, dan loopt de lus tot het einde, ook als iedereen al naar huis is.

## Een tijdslimiet
Je kunt de schakelaar ook zelf in handen hebben. De meest voorkomende reden is een tijdslimiet.

```csharp
using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct);
limit.CancelAfter(TimeSpan.FromSeconds(3));

var price = await prices.GetAsync(bikeId, limit.Token);
```

Dit maakt een tweede schakelaar, gekoppeld aan de eerste. Hij gaat om als de client vertrekt, of als er drie seconden voorbij zijn. Wat het eerst komt.

## Wanneer je het niet doorgeeft
Nu de vraag waarmee een leerkracht ontdekt of je het begrijpt. Geef je het token altijd door? Bijna altijd, met één uitzondering: als halverwege stoppen erger is dan afmaken.

Stel dat de klant betaald heeft, en je bewaart nu de betaling. Sluit de klant op dat moment het tabblad, dan wil je ze toch bewaren. Vanaf het punt zonder terugkeer geef je dus `CancellationToken.None` mee. Dat is een lamp zonder schakelaar. Ze gaat nooit aan.

Lezen mag je altijd annuleren. Bij schrijven denk je eerst na.

## Zie je dit, dan is het
**`HttpContext.RequestAborted`?** Dat is hetzelfde token. De parameter in je endpoint is een kortere weg ernaartoe.

**`CancellationToken ct = default`?** Dan is de parameter optioneel. Wie hem weglaat, geeft een token mee dat nooit geannuleerd wordt.

**`TaskCanceledException`?** Dat is een soort `OperationCanceledException`. Je krijgt ze ook als een HTTP-client te lang gewacht heeft.

**`stoppingToken` in een achtergrondservice?** Dat is hetzelfde idee met een andere schakelaar. Die gaat om als de app afsluit.

**Status 499 in je logboek?** De client vertrok voor het antwoord klaar was. Niemand ontvangt die status. Het is alleen een notitie voor jou.

## Klopt dit?
**Q.** Wordt een token geannuleerd, dan stopt .NET de methode meteen. Klopt dat?

Nee. Niets wordt met geweld gestopt. De methode moet naar het token kijken, of het doorgeven aan iets dat kijkt. Een methode die het token negeert, loopt tot het einde. Dit heet coöperatief annuleren.

**Q.** Mijn endpoint heeft het token als parameter, dus ik ben klaar. Klopt dat?

Nee. Als je het ontvangt maar niet doorgeeft, gebeurt er niets. Het token moet de aanroep bereiken die de tijd kost, meestal de laatste async aanroep naar de database.

**Q.** Ik vang elke exception, log ze als fout en geef null terug. Wat gaat er mis bij annuleren?

Je logboek loopt vol fouten die geen fouten zijn, en de code erna gaat verder alsof er niets gebeurd is. Laat een `OperationCanceledException` gewoon door.

## Waar hoort de wijziging?
**Q.** Een rapport houdt de database bezig, hoewel de klanten al weg zijn. Wat controleer je?

Volg het token van het endpoint tot de query. Ergens viel het stokje. Zoek een async aanroep zonder token, of een methode ertussen die de parameter niet heeft. Voeg hem toe, en test door de verbinding halverwege te sluiten.

**Q.** Hoe test je of een methode naar het token luistert?

Geef een token mee dat al geannuleerd is, en verwacht een `OperationCanceledException`. Geeft de methode gewoon een resultaat terug, dan heeft ze nooit gekeken.

## Als de leerkracht het vraagt
**Q.** Wat is een cancellation token?

Het is een signaal dat ik meegeef met werk dat tijd kost, zodat dat werk weet dat het mag stoppen. In een web-API komt het signaal als de client de verbinding sluit. Ik geef het token door aan de databaseaanroep, zodat de server niet voor niemand blijft werken.

**Q.** Stopt een cancellation token de code met geweld?

Nee, het is coöperatief. Het token zegt alleen dat stoppen gewenst is. De code moet ernaar kijken, en stopt dan zichzelf met een operation canceled exception. Code die nooit kijkt, loopt gewoon door.

**Q.** Wat is het verschil tussen de source en het token?

De source is de schakelaar, en het token is de lamp. Met de source kan ik annuleren, bijvoorbeeld na drie seconden. Met het token kan ik alleen zien of er geannuleerd is. Daarom geef ik het token door, en houd ik de source zelf.

**Q.** Wanneer geef je het token niet door?

Als afmaken veiliger is dan halverwege stoppen. Bijvoorbeeld als er betaald is en ik dat nog moet bewaren. Dan gebruik ik cancellation token none, zodat een gesloten tabblad het niet kan onderbreken.

**Q.** Wat gebeurt er als je het token vergeet door te geven?

Het antwoord klopt nog altijd, dus in een gewone test merk je het niet. Maar als een client vertrekt, gaat het werk door tot het einde. Bij drukte kost dat databasetijd en verbindingen die andere klanten nodig hebben.

```quiz
? Wat doet een cancellation token?
+ Het geeft lopend werk het signaal dat het mag stoppen
- Het beëindigt de thread met geweld
- Het logt de gebruiker uit
! Het is een lamp, en geen stekker. Het werk moet kijken en zichzelf stoppen.
? Wie annuleert het token van een verzoek in ASP.NET?
+ ASP.NET, als de client de verbinding sluit
- De database, als een query traag is
- Je endpoint, als het klaar is
! Jij ontvangt het token alleen en geeft het door.
? Een klant heeft betaald, en je bewaart nu de betaling. Welk token geef je mee?
+ `CancellationToken.None`
- Het token van het verzoek
- Een token dat al geannuleerd is
! Een gesloten tabblad mag dit niet onderbreken. Afmaken is veiliger dan halverwege stoppen.
? Je ontvangt het token in het endpoint, maar roept `ToListAsync()` zonder token aan. Wat gebeurt er als de client vertrekt?
+ De query loopt tot het einde
- De query stopt toch
- De app crasht
! Iemand liet het stokje vallen, dus het signaal bereikte de database nooit.
```
