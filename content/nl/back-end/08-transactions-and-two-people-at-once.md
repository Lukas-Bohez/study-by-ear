# Transacties, en twee mensen tegelijk
% Databasetransacties, ACID en concurrency uitgelegd
> Op je laptop ben jij de enige gebruiker. In het echt drukken twee mensen in dezelfde seconde op dezelfde knop. Deze les gaat over wat je gegevens dan juist houdt.

## Alles of niets
Je schrijft vijftig euro over naar een vriend. Er moeten twee dingen gebeuren: jouw rekening gaat omlaag, en de andere omhoog. Valt de stroom precies ertussen uit, dan zijn er vijftig euro verdwenen.

Een transactie bindt die twee samen. Of ze gebeuren allebei, of geen van beide. Op het einde zeg je commit: nu telt het. Gaat er daarvoor iets mis, dan volgt een rollback, en is het alsof er nooit iets gebeurd is.

## Vier letters
Je zult het woord ACID horen. Het staat voor vier beloften van een database.

- Atomic, of ondeelbaar: alles of niets.
- Consistent: de regels kloppen achteraf nog altijd, zoals unieke nummers en foreign keys.
- Isolated, of afgeschermd: anderen zien je halve werk niet.
- Durable, of duurzaam: eens het vastligt, blijft het, ook als een seconde later de stroom uitvalt.

## In EF Core
Eén aanroep van save changes is al één transactie. Meestal heb je niet meer nodig.

```csharp
await using var transaction = await db.Database.BeginTransactionAsync(ct);

ride.EndedAt = clock.GetUtcNow();
await db.SaveChangesAsync(ct);
await db.Stations.Where(s => s.Id == stationId)
    .ExecuteUpdateAsync(set => set.SetProperty(s => s.FreeBikes, s => s.FreeBikes + 1), ct);

await transaction.CommitAsync(ct);
```

Hier zijn er twee aparte stappen, dus start je zelf een transactie. Mislukt de tweede stap, dan wordt de commit nooit bereikt. De transactie wordt dan weggegooid, en de eerste stap gaat mee.

Houd een transactie kort. Zolang ze open is, moeten anderen er misschien op wachten. Roep dus nooit een andere service aan en stuur geen e-mail midden in een transactie.

## De verloren wijziging
Twee medewerkers openen dezelfde fiets. An wijzigt de naam. Bob wijzigt de prijs, en zijn scherm toont nog de oude naam. Bob bewaart als laatste en stuurt het hele formulier, dus hij zet de oude naam terug. Niemand krijgt een fout. Dat is de verloren update.

Er zijn twee remedies.

De eerste is optimistisch. Je neemt aan dat het meestal goed gaat, en je controleert op het einde. Elke rij heeft een versienummer. Als Bob bewaart, zegt hij: wijzig dit, maar alleen als het nog versie vier is. Het is intussen versie vijf, dus er wijzigt niets, en Bob krijgt een melding.

De tweede is pessimistisch. Je zet een slot op de rij zodra je ze leest, en alle anderen moeten wachten. Dat is veilig, maar traag als veel mensen hetzelfde willen. In een webapp is de optimistische manier bijna altijd de juiste.

```csharp
public class Bike
{
    public int Id { get; set; }
    public required string Name { get; set; }
    [Timestamp] public byte[] Version { get; set; } = [];
}

try { await db.SaveChangesAsync(ct); }
catch (DbUpdateConcurrencyException) { return Results.Conflict("Somebody changed this bike just now."); }
```

Het attribuut maakt van het veld een versie die de database zelf verhoogt, zoals SQL Server doet. EF voegt de controle toe aan elke update. Vindt het de oude versie niet meer, dan gooit het een concurrency exception, en jij antwoordt met een 409.

## Eerst kijken, dan doen

```csharp
if (await db.Rides.AnyAsync(r => r.BikeId == bikeId && r.EndedAt == null, ct))
    return Results.Conflict();
db.Rides.Add(new Ride(bikeId, customerId, clock.GetUtcNow()));
await db.SaveChangesAsync(ct);
```

Dit ziet er juist uit, en het is niet veilig. Twee verzoeken kunnen allebei kijken, allebei zien dat de fiets vrij is, en allebei een rit toevoegen. Dit heet een race condition: het resultaat hangt af van wie een fractie sneller is.

Laat de database het bewaken, met een unieke index: hoogstens één open rit per fiets. De tweede keer bewaren mislukt dan, altijd. Houd de controle in je code voor een vriendelijke melding, en de index voor de waarheid.

## Zie je dit, dan is het
**Een deadlock?** Twee transacties wachten op elkaar. De ene houdt rij A vast en wil rij B, en de andere omgekeerd. De database beëindigt er een. Vergrendel altijd in dezelfde volgorde, en probeer opnieuw.

**Een isolation level?** Dat zegt hoeveel je merkt van het werk van anderen terwijl jouw transactie open is.

**Een dirty read?** Dan lees je iets dat nog niet vastligt, en dat nog kan verdwijnen.

## Klopt dit?
**Q.** Ik zet de controle en het bewaren in één transactie. Nu kunnen twee mensen niet meer dezelfde fiets nemen. Klopt dat?

Niet met het gewone isolation level. Beide transacties kunnen nog altijd kijken voor de andere vastligt. De unieke index beschermt je wel, wat je code ook doet.

**Q.** Ik roep binnen de transactie ook de betaalservice aan. Mislukt er iets, dan wordt alles teruggedraaid. Klopt dat?

Je database wordt teruggedraaid, maar de betaling niet. Een transactie dekt alleen haar eigen database. Bewaar een bericht in dezelfde transactie, en roep de andere service daarna aan. Dat is de outbox.

## Als de leerkracht het vraagt
**Q.** Wat is een transactie?

Een groep wijzigingen die bij elkaar horen. Of ze lukken allemaal, of geen enkele. Met een commit maak ik ze definitief, en met een rollback worden ze ongedaan gemaakt. In EF Core is één save changes vanzelf één transactie.

**Q.** Wat betekent ACID?

Atomic, consistent, isolated en durable. Dus: alles of niets, de regels blijven kloppen, anderen zien geen half werk, en wat vastligt, overleeft een stroompanne.

**Q.** Wat is optimistic concurrency?

Ik zet geen slot op de rij, maar controleer bij het bewaren of iemand anders ze intussen wijzigde. Daarvoor heeft elke rij een versie. Is de versie anders, dan mislukt het bewaren, en laat ik de gebruiker eerst de nieuwe waarden zien.

**Q.** Wat is een race condition?

Dan hangt het resultaat af van welke van twee acties een fractie sneller is. Bijvoorbeeld twee verzoeken die allebei zien dat een fiets vrij is, en allebei een rit starten. Ik voorkom het met een regel in de database, zoals een unieke index.

```quiz
? Wat doet een rollback?
+ Het maakt alles ongedaan sinds het begin van de transactie
- Het zet de back-up van gisteren terug
- Het maakt alleen de laatste regel ongedaan
! Alles of niets.
? Wat voorkomt een versienummer op een rij?
+ Dat je ongemerkt de wijziging van iemand anders overschrijft
- Dat twee mensen de rij lezen
- Dat de rij verwijderd wordt
! De update lukt alleen als de versie nog dezelfde is.
? Wat houdt twee open ritten voor één fiets echt tegen?
+ Een unieke index in de database
- Een controle met AnyAsync
- Een snellere server
! Tussen kijken en bewaren kan iemand anders ertussen glippen.
```
