# Wat EF Core achter je rug doet
% EF Core: change tracker, IQueryable en N+1 uitgelegd
> Je wijzigt een eigenschap, je roept save aan, en de database klopt. Hoe wist EF wat je gewijzigd had? Drie ideeën verklaren bijna elke verrassing.

## Idee één: het boodschappenbriefje
Je schrijft een boodschappenbriefje. Brood. Dan voeg je toe: en melk. Dan schrap je het brood. Zolang het briefje op tafel ligt, is er niemand naar de winkel geweest. Pas als iemand met het briefje vertrekt, gebeurt er iets.

Dat briefje is een `IQueryable`. Met where, order by en select schrijf je alleen op het briefje. Naar de winkel gaan gebeurt bij `ToListAsync`, `FirstAsync`, `CountAsync` of `AnyAsync`. EF vertaalt dan het hele briefje naar één stuk SQL.

```csharp
IQueryable<Bike> query = db.Bikes.Where(b => b.IsFree);
if (stationId is not null) query = query.Where(b => b.StationId == stationId);

var names = await query.OrderBy(b => b.Name).Select(b => b.Name).Take(20).ToListAsync(ct);
```

De filter op station komt er alleen bij als iemand erom vraagt. Toch gaat er één query naar de database, met beide voorwaarden erin.

Een `IEnumerable` is anders. Dat is de volle boodschappentas op je keukentafel. Filter je daar, dan heb je alles al naar huis gedragen.

## Idee twee: de foto
Als EF een object laadt, neemt het er een foto van. Bij het bewaren vergelijkt het het object met de foto. Wat verschilt, gaat naar de database, en alleen dat. Dit geheugen heet de change tracker.

```csharp
var bike = await db.Bikes.SingleAsync(b => b.Id == 7, ct);  // photo taken
bike.Name = "Blue lightning";                               // nothing sent yet
await db.SaveChangesAsync(ct);                              // UPDATE with only the name
```

Je roept hier geen update aan. Dat klopt: EF heeft de wijziging zelf gezien.

Elk object in het geheugen heeft een toestand. Unchanged betekent dat het gelijk is aan de foto. Modified, added en deleted spreken voor zich. Detached betekent dat EF dit object helemaal niet kent.

Foto's kosten tijd en geheugen. Wil je alleen een lijst tonen, vraag die dan met `AsNoTracking`, of kies met select alleen de velden die je nodig hebt.

## Idee drie: honderd ritten
Je hebt honderd dingen uit de winkel nodig. Je kunt één keer gaan met een briefje, of honderd keer voor telkens één ding. Dat tweede is het N plus één probleem: één query voor de lijst, en dan nog één voor elke rij.

```csharp
// 1 + N queries
foreach (var station in await db.Stations.ToListAsync(ct))
    Print(station.Name, await db.Bikes.CountAsync(b => b.StationId == station.Id, ct));

// 1 query
var rows = await db.Stations.Select(s => new { s.Name, Bikes = s.Bikes.Count }).ToListAsync(ct);
```

Op je laptop, met drie stations, merk je niets. Met vijfhonderd stations en een database op een andere machine duurt het seconden. Kijk dus in het logboek van je queries, en tel ze.

## Zie je dit, dan is het
**`ExecuteUpdateAsync` of `ExecuteDeleteAsync`?** Dat wijzigt veel rijen rechtstreeks in de database, zonder ze te laden. Objecten die je al geladen had, weten er niets van.

**`Include`?** Dat brengt de verwante objecten mee in dezelfde vraag.

**`AsSplitQuery`?** Dat splitst één query met meerdere lijsten in enkele queries, zodat rijen niet eindeloos herhaald worden.

**`ToQueryString`?** Dat toont je de SQL die EF zou sturen.

**"The LINQ expression could not be translated"?** Je gebruikte een eigen methode in de query, en de database kent die niet.

## Klopt dit?
**Q.** Ik laad een fiets met no tracking, wijzig de naam en roep save changes aan. Er komt geen fout, dus het is bewaard. Klopt dat?

Nee. EF nam geen foto, dus het kent dit object niet. Save changes vindt niets om te doen. Laad het gewoon met tracking als je het wilt wijzigen.

**Q.** Ik vraag dezelfde fiets twee keer in één verzoek. Ik krijg twee objecten. Klopt dat?

Nee, met tracking krijg je twee keer hetzelfde object. De context herkent de sleutel. Zo kunnen twee versies van één fiets elkaar niet tegenspreken.

## Als de leerkracht het vraagt
**Q.** Wat doet de change tracker?

Hij onthoudt elk object dat de context geladen heeft, samen met de oorspronkelijke waarden. Bij save changes vergelijkt hij die, en stuurt alleen de verschillen naar de database, in één transactie. Om alleen te lezen zet ik hem uit met as no tracking.

**Q.** Wat is het verschil tussen IQueryable en IEnumerable?

Een IQueryable is een vraag die nog naar de database moet, dus een filter erop wordt SQL. Een IEnumerable zijn gegevens in het geheugen van mijn app, dus een filter erop loopt in mijn eigen code. Schakel ik te vroeg over, dan haal ik eerst de hele tabel op.

**Q.** Wat is het N plus één probleem?

Ik haal een lijst op met één query, en dan nog één query voor elke rij in die lijst. Honderd rijen kosten dan honderd en één queries. Ik los het op door alles in één keer te vragen, met een select of een include.

**Q.** Wanneer wordt een query echt uitgevoerd?

Pas als ik het resultaat vraag, bijvoorbeeld met to list async, first async of count async. Daarvoor bouw ik alleen de vraag op. Dat heet deferred execution, of uitgestelde uitvoering.

```quiz
? Welke aanroep stuurt de query naar de database?
+ `CountAsync()`
- `Where()`
- `OrderBy()`
! De andere twee schrijven alleen op het boodschappenbriefje.
? Hoe weet EF dat je de naam wijzigde?
+ Het vergelijkt het object met de waarden van bij het laden
- Het leest de hele tabel opnieuw
- Je moet het zeggen met een methode
! Dat is de foto van de change tracker.
? Een pagina met 50 stations stuurt 51 queries. Hoe heet dat?
+ Het N+1 probleem
- Een deadlock
- Een migratie
! Eén voor de lijst, en één voor elke rij.
```
